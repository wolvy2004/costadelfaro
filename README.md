# Costa del Faro — sitio web

Propuesta de actualización del sitio Joomla, preparada para Netlify. HTML, CSS y JavaScript sin frameworks ni pasos de compilación.

## Estructura
- `dist/index.html`: página sábana y formularios HTML.
- `dist/styles.css`: diseño responsive y transiciones.
- `dist/data.js`: catálogo, servicios, galerías y precios por noche (ARS).
- `dist/app.js`: filtros, modal, navegación, fechas, formularios.
- `dist/assets/`: fotografías y logo optimizados.
- `netlify.toml`: directorio publicable y cabeceras HTTP.

## Ejecutar en local
```sh
python -m http.server 8000 --directory dist
```
Abrir http://localhost:8000. En local se puede recorrer y completar formularios, pero no se registran ni se envían datos personales.

## Desplegar en Netlify
1. Crear un repositorio Git y subir el contenido de este proyecto. En Netlify importar el repositorio. No hace falta build command; el publish directory es `dist`, ya indicado por netlify.toml. Para Netlify Drop, subir la carpeta `dist` descomprimida.
2. Habilitar **Forms / Form detection** en el panel de Netlify; desplegar nuevamente después de habilitarla.
3. Verificar que Netlify detecte los formularios `contacto`, `reservas` y `reserva-apart`. Probar con datos ficticios, comprobar que aparecen en Forms y luego borrar esas pruebas. Configurar notificaciones por correo si se necesitan.
4. No apuntar el dominio real hasta comprobar contenido, teléfono, mapa, formularios y tarifas.

El mecanismo HTML estático usa `data-netlify="true"`, un campo `form-name` y un honeypot. El cliente hace un POST codificado como formulario. En la vista previa ajena a Netlify (que conserva data-netlify), no se envía nada. Netlify elimina ese atributo al detectar los formularios. La respuesta satisfactoria de Netlify significa recepción de una solicitud, no confirmación de disponibilidad.

Documentación: https://docs.netlify.com/manage/forms/setup/

## Tarifas
Editar cada propiedad `price` de `dist/data.js` con un número entero en pesos argentinos (ejemplo: 85000; no es una tarifa real). Si es `null`, la web muestra “Consultar”. Al elegir fechas se calcula el número de noches y, cuando exista una tarifa, una estimación. No hay verificación de inventario ni calendario real.

## Crecimiento futuro
Para una primera etapa, Netlify Forms permite guardar los mensajes y consultas en el panel sin base de datos propia. Para reservas reales y administración recomiendo Netlify Database (PostgreSQL, en planes basados en créditos) o PostgreSQL externo (p. ej. Neon o Supabase). Alternativa: SQLite remoto compatible con libSQL, no un archivo SQLite dentro de una función serverless; ese almacenamiento local no es durable ni compartido entre instancias.

Una arquitectura posible:
- frontend público: este sitio, o migrarlo a Vue/Vite si lo preferís;
- API privada mediante Netlify Functions;
- PostgreSQL (tablas `apart_types`, `apart_units`, `rates`, `reservation_requests`, `reservations`, `messages`);
- autenticación para administradores y autorización en servidor;
- control de solapamientos de fechas por unidad en una transacción; validación en servidor y estados pendiente, confirmada, cancelada;
- políticas de retención y privacidad; nunca exponer credenciales en el frontend.

Documentación: https://docs.netlify.com/build/data-and-storage/netlify-database/

## Confirmaciones antes de publicar
- Tarifas, disponibilidad e inventario reales.
- Revisar los datos de contacto, en especial si el teléfono publicado en Joomla (02920 15 445938) admite WhatsApp. El enlace internacional se construyó con el prefijo argentino para móviles.
- Confirmar los detalles de accesibilidad de la unidad adaptada.
- Agregar el aviso de privacidad definitivo para el tratamiento de nombres, teléfonos, correos y solicitudes.
- Las fotos de aparts y el logotipo provienen del Joomla facilitado. Las dos fotos de paisaje del faro son externas; se acredita su procedencia en `dist/creditos.html`. Comprobar el derecho de uso o reemplazarlas por fotografías autorizadas antes de publicar comercialmente.

## Notas
Este proyecto no contiene un backend operativo, persistencia propia ni un panel de administración. No está conectado a un sistema de pagos. Las solicitudes deben confirmarse por el alojamiento.

## Actualización de identidad visual
- El encabezado superpuesto en Home aumenta el logotipo y lo muestra en blanco para mejorar la legibilidad. Al desplazarse vuelve a la presentación compacta con el logo original y fondo blanco.
- Color secundario turquesa (`#55c1bd`), aproximado a la referencia visual suministrada.
- Iconos iOS en PNG de [Icons8](https://icons8.com/), usados con atribución visible en el pie de página. Consultar [sus condiciones de licencia](https://icons8.com/license).

## Slideshow de Home
- Cinco fotografías reales, con transición por fundido cada seis segundos, navegación por indicadores y reproducción/pausa.
- Se detiene automáticamente si la portada sale de pantalla o la pestaña queda oculta. Respeta la preferencia de movimiento reducido.
- Para editar el contenido, cambiar los elementos `.hero-slide` y `.hero-dot` en `dist/index.html`. El intervalo se configura en `setupHeroSlideshow()` de `dist/app.js`.
- Se añadieron créditos en `dist/creditos.html`. Playa y atardecer: Wikimedia Commons (CC BY-SA 4.0). La foto de los acantilados y la fachada se obtuvieron de las fichas de Tripadvisor y Booking.com respectivamente; confirmar autorización de uso comercial o reemplazarlas por fotografías propias antes de publicar bajo el dominio definitivo.

## Estética costera (actualización)
La portada comienza con la fachada del apart, conserva el slideshow y muestra el logo original sobre un degradado claro. El diseño usa títulos manuscritos (Caveat), fondos claros y turquesa, detalles en bordó, separadores ondulados y aparts con fotos alternadas. Los ajustes están en `dist/coastal.css`, cargado después de `styles.css`. Las fuentes Caveat y DM Sans se incluyen localmente con sus licencias SIL OFL en `dist/assets/fonts/`.

## SVG y menú del diseño original
- Se incorporaron los cuatro archivos SVG publicados por el diseñador en https://costaldefaro.netlify.app/ y el logo vectorial de la cabecera, en `dist/assets/svg/`. Pueden abrirse con Inkscape y reemplazarse sin modificar la lógica de la aplicación. Los separadores usan los archivos originales, no polígonos CSS.
- El menú adopta el fondo degradado inicial, fondo blanco translúcido al bajar, desenfoque de 20 px, sombra y transición de medio segundo; a 1280 px o menos se transforma en un menú lateral deslizante. Escape, botón de cierre, fondo y selección de una sección lo cierran.
- La referencia usa un logo horizontal cuyo recurso `src/assets/logo_h.png` devuelve HTTP 404. Se conserva el logo vectorial original en formato compacto tras el scroll, evitando dejar un espacio vacío o una imagen rota. Si se dispone del logo horizontal, se puede sustituir en el encabezado.
- No se importó Astro ni Tailwind: el proyecto continúa siendo HTML, CSS y JavaScript puro.

## Navegación entre secciones
Las secciones conservan sus identificadores originales. Los contenedores con `data-scroll-content` indican dónde comienza la información; `app.js` calcula automáticamente su distancia al inicio de la sección (ondas y relleno), y `coastal.css` aplica `scroll-margin-block-start` y la altura del menú fijo. Se mantienen los enlaces nativos, el historial del navegador, los SVG y el scroll suave. El margen visual se ajusta mediante `--anchor-gap`.
