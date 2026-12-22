# Enosfera · landing por perfil

Versión de la landing en la que el contenido se ordena según cómo quiere participar cada persona. Parte de [enosfera-ecosistema](https://github.com/lucasfloreslucero-agil/enosfera-ecosistema), que queda sin cambios, y suma la sección "Qué ganás" de [enosfera-fundadores](https://github.com/lucasfloreslucero-agil/enosfera-fundadores).

- **Sitio publicado:** https://enosfera.com.ar/ (versión oficial). La dirección de GitHub Pages redirige al dominio.
- **Dominio:** DNS en Cloudflare (cuenta de Lucho), con cuatro registros A a GitHub Pages y `www` como CNAME a `lucasfloreslucero-agil.github.io`, todos sin proxy. El archivo `CNAME` del repo conecta el dominio; HTTPS es obligatorio. La página anterior "Muy pronto" sigue en el Worker `enosfera` de Cloudflare, sin dominio.
- **Publicación:** GitHub Pages desde la rama `main` (raíz). Cada push a `main` actualiza el sitio.
- **Estado:** publicada y abierta a buscadores (`robots.txt` y `sitemap.xml` en la raíz). Términos y Privacidad siguen con `noindex` mientras sean preliminares.
- **Vista previa al compartir:** `assets/img/og-enosfera-2.jpg` (1200 × 630), con etiquetas Open Graph en `index.html`.
- **Links de difusión:** links cortos por canal y perfil, como `enosfera.com.ar/wa/productores` (canales `wa`, `ig`, `fb`, `in`, `mail`, `qr`; perfiles `productores`, `sommeliers`, `creadores`, `miembros`). Cada uno es una página que redirige a la landing con `?perfil=` y UTM de la campaña `lanzamiento`, con la misma vista previa. Se generan con `python3 scripts/links-cortos.py`. La lista está en la pestaña "Links de difusión" de la planilla, junto con los links completos con UTM para casos más detallados.

## Cómo se arma (desde el 22/12/2026)

| Página | Para quién |
| --- | --- |
| `index.html` | Quienes disfrutan el vino: qué es Enosfera y formulario para sumarse |
| `anfitriones.html` | Bodegas, vinotecas, sommeliers y creadores de contenido: negocio y postulación |
| `ingresar.html` | Quien busca entrar, mientras la app no está abierta (con `noindex`) |

Se generan en el repo [enosfera-landing-ds](https://github.com/lucasfloreslucero-agil/enosfera-landing-ds) (rama `propuesta-publico-general`, `python3 fuente/build.py --produccion`) y se copian acá con `creadores.html`, `estilos.css`, `comun.js`, `img/` y `video/`. No se editan a mano en este repo. `assets/css` y `assets/js` siguen sirviendo a términos, privacidad y la página 404.

Los links con `?perfil=productor`, `vinoteca`, `sommelier` o `creador` llevan a la página de anfitriones con ese perfil elegido, y conservan los UTM.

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

- **Planilla:** "Enosfera · Postulaciones", compartida como editores con Lucas y Lucho. Una hoja por formulario:
  - **Miembros:** Fecha, Nombre y apellido, Email, Cómo prefiere conectar, Provincia, Origen.
  - **Anfitriones:** Fecha, Perfil, Nombre y apellido, Email, WhatsApp, Provincia, Sitio o red social, Proyecto, Origen.
  - **Postulaciones:** lo recibido con la versión anterior del script. Mientras no se publique la versión nueva del script, todo sigue entrando acá.
- **Script:** proyecto de Apps Script "Enosfera · Formulario de postulaciones" (código en `scripts/google-sheets/Code.gs`), publicado como aplicación web. Su URL está en `ENDPOINT`, en `fuente/build.py` del repo de la landing.
- **Aviso al equipo:** cada postulación manda un email a hola.enosfera@gmail.com con los datos; responderlo le escribe a quien se postuló.
- **Confirmación:** quien se postula recibe un email de "Enosfera" (respuestas a hola@enosfera.com.ar), como máximo uno cada 6 horas por dirección.

Para medir de dónde llegan las postulaciones, compartir links con UTM, por ejemplo `https://enosfera.com.ar/?perfil=productor&utm_source=whatsapp&utm_campaign=bodegas`.

Si se cambia `Code.gs`, hay que pegarlo en el proyecto de Apps Script y publicar una versión nueva de la misma implementación (Implementar → Administrar implementaciones → editar → Versión nueva), así la URL no cambia.

Para revisar los estados del formulario sin enviar nada: `?demo=ok` o `?demo=error`.

## Analítica

Google Analytics 4 en la cuenta **hola.enosfera@gmail.com**: cuenta "Enosfera", propiedad "enosfera.com.ar" (Argentina, pesos), flujo web "Landing enosfera.com.ar". La etiqueta de Google (`GTM-N69BQD7W`) está en el `<head>` de las tres páginas. La medición mejorada registra vistas, desplazamiento, clics de salida y otras interacciones sin código extra.

El ID de medición de GA4 es `G-HYF91GGXC4`.

Los botones de interés mandan `prefiere_aprender`, `prefiere_apoyar` y `quiere_ser_anfitrion`, sin datos personales.

Cada postulación enviada manda el evento `generate_lead` con `tipo`, `perfil` y `recorrido`, sin datos personales. Los tres parámetros están registrados como dimensiones personalizadas ("Tipo de postulación", "Perfil postulado" y "Perfil del recorrido"). Cuando llegue la primera postulación real, hay que marcar `generate_lead` como evento clave (Administrar → Eventos → Eventos recientes → estrella); Analytics no deja hacerlo antes de recibirlo. La política de privacidad (punto 10) informa el uso de Analytics.

## Pendientes

- Validar con asesoría legal las afirmaciones sobre preventas, devoluciones, transferencias y cargos.
- Agregar el Botón de arrepentimiento cuando la plataforma venda.
