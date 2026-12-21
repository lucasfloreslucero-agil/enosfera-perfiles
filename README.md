# Enosfera · landing por perfil

Versión de la landing en la que el contenido se ordena según cómo quiere participar cada persona. Parte de [enosfera-ecosistema](https://github.com/lucasfloreslucero-agil/enosfera-ecosistema), que queda sin cambios, y suma la sección "Qué ganás" de [enosfera-fundadores](https://github.com/lucasfloreslucero-agil/enosfera-fundadores).

- **Sitio publicado:** https://enosfera.com.ar/ (versión oficial). La dirección de GitHub Pages redirige al dominio.
- **Dominio:** DNS en Cloudflare (cuenta de Lucho), con cuatro registros A a GitHub Pages y `www` como CNAME a `lucasfloreslucero-agil.github.io`, todos sin proxy. El archivo `CNAME` del repo conecta el dominio; HTTPS es obligatorio. La página anterior "Muy pronto" sigue en el Worker `enosfera` de Cloudflare, sin dominio.
- **Publicación:** GitHub Pages desde la rama `main` (raíz). Cada push a `main` actualiza el sitio.
- **Estado:** publicada y abierta a buscadores (`robots.txt` y `sitemap.xml` en la raíz). Términos y Privacidad siguen con `noindex` mientras sean preliminares.
- **Vista previa al compartir:** `assets/img/og-enosfera-2.jpg` (1200 × 630), con etiquetas Open Graph en `index.html`.
- **Links de difusión:** links cortos por canal y perfil, como `enosfera.com.ar/wa/productores` (canales `wa`, `ig`, `fb`, `in`, `mail`, `qr`; perfiles `productores`, `sommeliers`, `creadores`, `miembros`). Cada uno es una página que redirige a la landing con `?perfil=` y UTM de la campaña `lanzamiento`, con la misma vista previa. Se generan con `python3 scripts/links-cortos.py`. La lista está en la pestaña "Links de difusión" de la planilla, junto con los links completos con UTM para casos más detallados.

## Diseño (diciembre de 2026)

Desde el 21/12 la portada usa el sistema de diseño nuevo. `index.html` se genera en el repo [enosfera-landing-ds](https://github.com/lucasfloreslucero-agil/enosfera-landing-ds) (rama `produccion`, `python3 fuente/build.py`) y se copia acá junto con `img/`. Los textos, el formulario y el recorrido por perfil se editan en `fuente/index.src.html` de ese repo. `assets/css` y `assets/js` siguen sirviendo a términos, privacidad y la página 404.

## Cómo funciona

1. La primera pantalla de la landing pregunta **"¿Cómo te gustaría conocer Enosfera?"**, con Productor, Sommelier, Creador de contenido y "Disfruto el vino", más "Prefiero ver todo". Al elegir, la landing se actualiza y baja a la pantalla siguiente, que cuenta qué es Enosfera y muestra el teléfono del perfil elegido. Debajo de los botones se lee el perfil y "Cambiar perfil", que vuelve a la primera pantalla. Con `?perfil=` en el link, la landing se abre ya personalizada y directo en esa segunda pantalla. "Disfruto el vino" y "Prefiero ver todo" muestran la versión general.
2. Al elegir, aparece una introducción para ese perfil y se reordena el recorrido:

| Perfil | Orden de las secciones | Ejemplo de cobro |
|---|---|---|
| Sin elegir | Qué podés hacer · Preventas · Cómo se cobra | Una cata a $ 50.000 |
| Productor | Preventas · Qué podés hacer · Cómo se cobra | Una visita a la bodega a $ 50.000 |
| Sommelier | Qué podés hacer · Cómo se cobra · Preventas | Una cata a $ 50.000 |
| Creador de contenido | Qué podés hacer · Cómo se cobra · Preventas | Un curso a $ 50.000 |

   También cambia el teléfono de la primera pantalla (una sommelier con su cata, una finca con su preventa o un divulgador con su curso), el orden de las tarjetas de "Qué podés hacer" y el perfil preseleccionado en el formulario. Sin perfil elegido, el teléfono muestra el ejemplo de la sommelier. En el celular, el teléfono se muestra sin la foto de fondo y recortado abajo.
3. Después siguen las secciones comunes: para quienes disfrutan el vino (con el gráfico de comunidades), cómo participar, preguntas frecuentes y cierre.

Cada perfil tiene su link para compartir o usar en campañas: `?perfil=productor`, `?perfil=sommelier` o `?perfil=creador`.

Los textos de cada perfil y el orden están en `PERSONAS`, dentro de `assets/js/landing.js`.

## Segunda pasada (diciembre de 2026)

Para simplificar y evitar repeticiones: el encabezado usa "El mundo del vino en tus manos" como título; "Qué ganás" se fusionó con "Qué podés hacer" (espacio propio, catas y experiencias, cursos y contenidos, preventas); "Un ecosistema conectado" se fusionó con "Para quienes disfrutan el vino"; preventas se explica en cuatro pasos.

## Qué se sacó respecto de Ecosistema

Para que la página no se alargue: "Para quién es" (lo reemplaza el selector), "El propósito", "Cómo funciona" y "Herramientas" (lo reemplaza "Qué ganás").

## Estructura

- `index.html` — la landing completa (sitio estático, sin build).
- `assets/css/tokens.css` — tokens del sistema de diseño (no editar a mano).
- `assets/css/landing.css` — estilos de la landing.
- `assets/js/landing.js` — selector de perfil, recorrido, formulario y gráfico de comunidades.
- `scripts/google-sheets/Code.gs` — script de la planilla de postulaciones.
- `scripts/dev-server.js` — servidor local: `node scripts/dev-server.js` → http://localhost:4328

## Contenido

- **Preventas:** el nombre es "preventa"; para explicarla se habla de "compras anticipadas", nunca de inversión. Se explica una sola vez, en la sección Preventas, en cuatro pasos; lo demás (devolución si no se llega al objetivo, comprobante) va en preguntas frecuentes.
- **Preguntas frecuentes:** trece preguntas, sin temas repetidos. Guardan lo que no entra en las secciones: costo cero, devolución de preventas, comprobante, valoraciones y estadísticas del panel.
- **Sin "Botón de arrepentimiento"** en el pie. Va a ser obligatorio cuando la plataforma venda.

## Fotos de personas

Los avatares de los perfiles ficticios usan retratos de Unsplash con licencia gratuita (permite uso comercial sin atribución obligatoria), guardados en `assets/img/personas/` a 240 × 240 px y sin metadatos:

| Archivo | Perfil ficticio | Foto original |
|---|---|---|
| `lucia.jpg` | Lucía Barrera, sommelier | [photo-1592621385645](https://images.unsplash.com/photo-1592621385645-e41659e8aabe) |
| `tomas.jpg` | Tomás Ibarra, divulgador | [photo-1677543167033](https://images.unsplash.com/photo-1677543167033-af3c688aa4df) |
| `finca-vina.jpg` | Finca Dos Acequias | Foto propia del proyecto (carpeta "Imágenes" de Drive), viñedo |
| `pedemonte-vina.jpg` | Vinos del Pedemonte | Foto propia del proyecto (carpeta "Imágenes" de Drive), viñedo |

## Formulario

Todo vive en la cuenta del proyecto, **hola.enosfera@gmail.com**:

- **Planilla:** "Enosfera · Postulaciones", hoja "Postulaciones", compartida como editores con Lucas y Lucho. Columnas: Fecha, Tipo (Proyecto o Miembro), Perfil, Nombre, Email, WhatsApp, Provincia, Sitio o redes, Comunidad, Intereses, Proyecto en mente, Cómo comercializa, Perfil del recorrido (el elegido en la primera pantalla), Origen (UTM del link o sitio de referencia) y Landing.
- **Script:** proyecto de Apps Script "Enosfera · Formulario de postulaciones" (código en `scripts/google-sheets/Code.gs`), publicado como aplicación web. Su URL está en `ENDPOINT`, en `assets/js/landing.js`.
- **Aviso al equipo:** cada postulación manda un email a hola.enosfera@gmail.com con los datos; responderlo le escribe a quien se postuló.
- **Confirmación:** quien se postula recibe un email de "Enosfera" (respuestas a hola@enosfera.com.ar), como máximo uno cada 6 horas por dirección.

Para medir de dónde llegan las postulaciones, compartir links con UTM, por ejemplo `https://enosfera.com.ar/?perfil=productor&utm_source=whatsapp&utm_campaign=bodegas`.

Si se cambia `Code.gs`, hay que pegarlo en el proyecto de Apps Script y publicar una versión nueva de la misma implementación (Implementar → Administrar implementaciones → editar → Versión nueva), así la URL no cambia.

Para revisar los estados del formulario sin enviar nada: `?demo=ok` o `?demo=error`.

## Analítica

Google Analytics 4 en la cuenta **hola.enosfera@gmail.com**: cuenta "Enosfera", propiedad "enosfera.com.ar" (Argentina, pesos), flujo web "Landing enosfera.com.ar". La etiqueta de Google (`GTM-N69BQD7W`) está en el `<head>` de las tres páginas. La medición mejorada registra vistas, desplazamiento, clics de salida y otras interacciones sin código extra.

El ID de medición de GA4 es `G-HYF91GGXC4`.

Cada postulación enviada manda el evento `generate_lead` con `tipo`, `perfil` y `recorrido`, sin datos personales. Los tres parámetros están registrados como dimensiones personalizadas ("Tipo de postulación", "Perfil postulado" y "Perfil del recorrido"). Cuando llegue la primera postulación real, hay que marcar `generate_lead` como evento clave (Administrar → Eventos → Eventos recientes → estrella); Analytics no deja hacerlo antes de recibirlo. La política de privacidad (punto 10) informa el uso de Analytics.

## Pendientes

- Validar con asesoría legal las afirmaciones sobre preventas, devoluciones, transferencias y cargos.
- Agregar el Botón de arrepentimiento cuando la plataforma venda.
