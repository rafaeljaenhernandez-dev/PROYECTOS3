# AforoYa · web one page (v2, Sprint 3)

Web nueva para el Sprint 2 de Proyectos III (U-tad, 2026-27). Cuenta la misma historia que el anuncio: la hora punta en rojo, el giro a verde cuando aparece AforoYa, el semáforo, el torno, el barrio de gimnasios y las dos líneas de negocio.

## Cómo abrirla
Doble clic en `index.html`. Funciona sin servidor: el JavaScript va empaquetado en `app.bundle.js` y la letra va incrustada en `fonts/fuentes.css`.
Para publicarla basta con subir esta carpeta tal cual a GitHub Pages.

## Qué hay
- `index.html`: contenido (9 secciones).
- `styles.css`: diseño con los colores de nuestra app (los de `clase-gimnasio/pantalla.html` y `torno.html`). Letra Archivo (fuente libre, en `fonts/`).
- `app.js`: código fuente. Portada fija en la que, al deslizar, pasa la tarde de 17:30 a 19:00, sube el aforo y el semáforo pasa de verde a rojo; escena 3D con three.js (incluida en `vendor/`, licencia MIT) que cambia al deslizar, widget con la hora del día, simulador "eres el torno", barrio de gimnasios con etiquetas al pasar el ratón, vídeo y formulario.
- `app.bundle.js`: `app.js` y three.js juntos en un solo fichero (generado con esbuild) para que funcione con doble clic. Si se cambia `app.js` hay que regenerarlo: `npx esbuild app.js --bundle --format=iife --outfile=app.bundle.js`.
- `media/`: el anuncio entero (`aforoya-anuncio.mp4`, 56 s, es `AforoYa_Lucia_y_Andres_v3.mp4`) y su portada. Se reproduce en silencio al llegar; el botón lo pone desde el principio con sonido.

## Datos
- Las cifras del problema (85 %, 80 %, 65 %) son de nuestra encuesta del Sprint 1 a 20 personas.
- Los aforos del widget, del torno y del barrio son simulados, y la página lo dice.
- El formulario no envía nada: guarda la solicitud solo en el navegador (back-end simulado, como permite el enunciado).
- El enlace "Abre la demo en directo" va a la demo de clase ya publicada: https://rafaeljaenhernandez-dev.github.io/PROYECTOS3/clase-gimnasio/pantalla.html

## Uso de IA
Web hecha con Claude (proyecto ClaudeBrain) a partir del vídeo, las notas del Sprint 2 y el feedback del Sprint 1. Hay que revisar los textos antes de presentarla.

## Cambios de la v2 (respecto a la web del Sprint 2)
La web original sigue intacta en `../web-aforoya/web-aforoya`; esta carpeta es la versión nueva para comparar.

- **Torno 3D**: nueva sección «Pruébalo: eres el torno». Cada pulsación gira el rotor del torno 120° (con muelle), cruza un muñeco y el semáforo cambia a la vez. «Simula la hora punta» mete a una persona cada medio segundo hasta llenar el gimnasio. La gente de la escena es la que hay dentro.
- **La app de los socios**: nueva sección con la demo completa del Sprint 3 funcionando dentro de un móvil. Es una copia local en `app-demo/` (sacada del artifact de la demo), así que funciona sin internet. Si la demo cambia, hay que volver a copiar sus ficheros en `app-demo/`.
- **Por dentro**: fotos de Forma Lavapiés (las de la demo, en `app-demo/fotos/`), máquinas libres según el grupo que eliges («1 de 2 libres») y clases de hoy con plazas y botón de reservar. Todo usa la hora del widget del semáforo y los mismos cálculos que la app, incluido el horario (7:00–23:30, cerrado fuera de hora).
- **Widget del semáforo con los datos de la app**: Forma Lavapiés, 60 plazas, mismo perfil horario, aforo por zonas, «mejor hora» y botón «Avísame», que lanza la notificación cuando el gimnasio pasa a verde.
- **Mismo lenguaje que la app**: colores (#3ddc84, #f5b82e, #f0544f), textos («Hay sitio», «Se está llenando», «Lleno») y nombres de gimnasios.
- **Favicon vivo**: el semáforo de la pestaña se enciende del mismo color que el de la escena.
- **Equipo**: sección con la foto real del equipo. La foto está en `media/equipo.jpg` (1600 × 1205, sin metadatos). Si se cambia por otra, el marco se adapta; si falta, se ve un hueco que lo indica.
- **Arreglos**: más contraste del texto sobre el barrio 3D, la leyenda ya no se monta, el vídeo (19 MB) solo se carga al acercarse, las animaciones de entrada usan solo opacity/transform, la barra superior ya no anima el blur, la escena se pinta a medio ritmo cuando nadie toca nada, enlace «Saltar al contenido», etiquetas Open Graph y el enlace a la demo apunta al MVP.
