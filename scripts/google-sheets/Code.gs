/**
 * Recibe los dos formularios de enosfera.com.ar y guarda cada uno en su hoja: "Miembros" (quienes
 * se suman desde la landing principal) y "Anfitriones" (postulaciones). Avisa al equipo por email y
 * le confirma la recepción a cada persona. Las hojas se crean solas con el primer registro.
 * La hoja "Postulaciones" conserva lo recibido hasta diciembre de 2026 y este script no la toca.
 *
 * Instalación (en la cuenta de Enosfera, hola.enosfera@gmail.com):
 *   1. En script.google.com crear un proyecto, pegar este archivo y guardar
 *      (ID_PLANILLA apunta a la planilla de postulaciones).
 *   2. Implementar → Nueva implementación → Aplicación web
 *      (Ejecutar como: yo · Quién tiene acceso: cualquier persona).
 *   3. Autorizar los permisos (planillas y envío de email).
 *   4. La URL que termina en /exec va en ENDPOINT, en fuente/build.py del repo enosfera-landing-ds.
 * Cada cambio en este archivo necesita una versión nueva de la implementación
 * (Implementar → Administrar implementaciones → editar → Versión nueva).
 */
// Planilla "Enosfera · Postulaciones" de hola.enosfera@gmail.com. Si el script está pegado
// dentro de la planilla (Extensiones → Apps Script), puede quedar vacío.
const ID_PLANILLA = '1f0PkpULpubIqrNMYfsnEpZxhFf_W08r29yHL-BkGtaQ';

function planilla() {
  return ID_PLANILLA ? SpreadsheetApp.openById(ID_PLANILLA) : SpreadsheetApp.getActiveSpreadsheet();
}

// Una hoja por formulario. Cada columna: [título, campo]. "Fecha" se completa sola.
const HOJAS = {
  'Miembro': { nombre: 'Miembros', columnas: [['Nombre y apellido', 'nombre'], ['Email', 'email'],
    ['Cómo prefiere conectar', 'preferencia'], ['Provincia', 'provincia'], ['Origen', 'origen']] },
  'Anfitrión': { nombre: 'Anfitriones', columnas: [['Perfil', 'perfil'], ['Nombre y apellido', 'nombre'], ['Email', 'email'],
    ['WhatsApp', 'whatsapp'], ['Provincia', 'provincia'], ['Sitio o red social', 'red'], ['Proyecto', 'proyecto'],
    ['Origen', 'origen']] }
};

// A quién avisar de cada postulación nueva. Vacío = la cuenta dueña del script.
const AVISAR_A = [];
const REMITENTE = 'Enosfera';
const RESPONDER_A = 'hola@enosfera.com.ar';

function doPost(e) {
  try {
    const d = JSON.parse(e.postData.contents);
    // Campo trampa: las personas no lo ven; si viene con algo, es un bot. Se responde ok y no se guarda.
    if (d.sitio) return responder({ ok: true });
    const email = String(d.email || '').trim();
    if (!texto(d.nombre) || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email) || d.acepta !== true) {
      return responder({ ok: false, error: 'datos incompletos' });
    }

    const fila = {
      tipo: d.modo === 'Miembro' ? 'Miembro' : 'Anfitrión',
      perfil: texto(d.perfil),
      nombre: texto(d.nombre),
      email: texto(email),
      whatsapp: texto(d.whatsapp),
      provincia: texto(d.provincia),
      red: texto(d.red),
      preferencia: texto((d.intereses || []).join(', ')).replace(/^Prefiere a/, 'A'),
      proyecto: texto(d.proyecto || d.comercializa, 2000),
      origen: texto(d.origen)
    };

    const candado = LockService.getScriptLock();
    candado.waitLock(10000);
    try {
      const libro = planilla(), destino = HOJAS[fila.tipo];
      const hoja = libro.getSheetByName(destino.nombre) || libro.insertSheet(destino.nombre);
      if (hoja.getLastRow() === 0) {
        const titulos = ['Fecha'].concat(destino.columnas.map(function (c) { return c[0]; }));
        hoja.appendRow(titulos);
        hoja.setFrozenRows(1);
        hoja.getRange(1, 1, 1, titulos.length).setFontWeight('bold');
      }
      hoja.appendRow([new Date()].concat(destino.columnas.map(function (c) { return fila[c[1]]; })));
    } finally {
      candado.releaseLock();
    }

    // Los emails no deben impedir que la postulación quede guardada.
    try { avisarAlEquipo(fila); } catch (err) { console.error('aviso', err); }
    try { confirmar(fila); } catch (err) { console.error('confirmacion', err); }
    return responder({ ok: true });
  } catch (err) {
    console.error(err);
    return responder({ ok: false, error: 'no se pudo guardar' });
  }
}

/** Aviso al equipo con los datos de la postulación. Responder el email le escribe a quien se postuló. */
function avisarAlEquipo(f) {
  const destino = AVISAR_A.length ? AVISAR_A.join(',') : Session.getEffectiveUser().getEmail();
  const filas = HOJAS[f.tipo].columnas.map(function (c) { return [c[0], f[c[1]]]; }).filter(function (x) { return x[1]; });
  const html = '<p><b>Nueva ' + (f.tipo === 'Miembro' ? 'inscripción de miembro' : 'postulación de anfitrión') + ' en enosfera.com.ar</b></p>' +
    '<table cellpadding="6" style="border-collapse:collapse;font-family:Arial,sans-serif;font-size:14px">' +
    filas.map(function (x) { return '<tr><td style="color:#6F553C">' + esc(x[0]) + '</td><td><b>' + esc(x[1]) + '</b></td></tr>'; }).join('') +
    '</table><p style="font-size:13px;color:#6F553C">Respondé este email para escribirle directamente. Está guardado en la hoja "' +
    HOJAS[f.tipo].nombre + '" de la planilla "' + esc(planilla().getName()) + '".</p>';
  MailApp.sendEmail({
    to: destino,
    subject: f.tipo === 'Miembro' ? 'Nuevo miembro: ' + f.nombre : 'Nuevo anfitrión: ' + f.nombre + (f.perfil ? ' (' + f.perfil + ')' : ''),
    htmlBody: html,
    replyTo: f.email,
    name: 'Formulario de Enosfera'
  });
}

/** Confirmación a quien se postula. Se envía como máximo una vez cada 6 horas por dirección. */
function confirmar(f) {
  const cache = CacheService.getScriptCache();
  const clave = 'conf_' + f.email.toLowerCase();
  if (cache.get(clave)) return;
  cache.put(clave, '1', 21600);

  const nombre = f.nombre.split(' ')[0];
  const miembro = f.tipo === 'Miembro';
  const asunto = miembro ? '¡Gracias por sumarte a Enosfera!' : 'Recibimos tu postulación como anfitrión de Enosfera';
  const cuerpo = miembro
    ? 'Gracias por sumarte a Enosfera. Vamos a ir habilitando nuevos ingresos y te escribimos cuando puedas entrar.'
    : 'Recibimos tu postulación. La vamos a leer con atención y te vamos a responder por este medio o por WhatsApp.';
  const html =
    '<div style="font-family:Arial,sans-serif;font-size:15px;line-height:1.6;color:#1C2738;max-width:560px">' +
    '<p>Hola, ' + esc(nombre) + ':</p><p>' + cuerpo + '</p>' +
    '<p>Si querés sumar algo, respondé este email.</p>' +
    '<p>Saludos,<br><b>Equipo de Enosfera</b><br>El mundo del vino en tus manos.<br>' +
    '<a href="https://enosfera.com.ar" style="color:#143568">enosfera.com.ar</a></p>' +
    '<p style="font-size:12px;color:#6F553C">Recibís este email porque completaste el formulario de enosfera.com.ar. ' +
    'Si no fuiste vos, ignoralo o escribinos para que eliminemos tus datos. ' +
    'Beber con moderación. Prohibida su venta a menores de 18 años.</p></div>';
  MailApp.sendEmail({ to: f.email, subject: asunto, htmlBody: html, name: REMITENTE, replyTo: RESPONDER_A });
}

/** Recorta el texto y evita que la planilla lo interprete como fórmula (por ejemplo "+54..."). */
function texto(v, largo) {
  const s = String(v == null ? '' : v).trim().slice(0, largo || 500);
  return /^[=+\-@]/.test(s) ? "'" + s : s;
}

function esc(s) {
  return String(s).replace(/^'/, '').replace(/[&<>"]/g, function (c) {
    return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c];
  });
}

function responder(obj) {
  return ContentService.createTextOutput(JSON.stringify(obj)).setMimeType(ContentService.MimeType.JSON);
}

/** Para autorizar los permisos desde el editor (Ejecutar → autorizarPermisos) antes de implementar. */
function autorizarPermisos() {
  planilla().getName();
  MailApp.getRemainingDailyQuota();
  CacheService.getScriptCache();
  Session.getEffectiveUser().getEmail();
}
