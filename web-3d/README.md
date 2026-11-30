# AforoYa · versión web3d

Versión cinematográfica de la web del Sprint 2. Sin vídeo: es una sola escena 3D (three.js) en tiempo real y el scroll mueve la cámara, como si fuera una toma continua.

## La historia (6 capítulos)
1. **Llegas** (18:15 → 19:00): de noche cruzas la calle hasta Forma Lavapiés (el gimnasio del MVP). La gente llega andando, se forma cola en el escaparate y el semáforo mascota se enfada: "¡LLENO!".
2. **Dentro**: la cámara cruza el torno; hay una cola en cada máquina. Las cifras de la encuesta (85 %, 80 %, 65 %).
3. **El giro**: la cámara sale por arriba, la gente se reparte y el semáforo se pone verde. Aparece AforoYa.
4. **Tres colores**: órbita alrededor del semáforo, que enseña verde, ámbar y rojo.
5. **Del torno al móvil**: el torno gira, un pulso de datos viaja hasta el móvil y el aforo sube un punto.
6. **El barrio**: vista aérea con los gimnasios de la zona en su color (datos simulados).

Después vienen las secciones normales: el widget de la hora, las dos líneas de negocio y el formulario.

## Cómo abrirla
Doble clic en `index.html` (todo va empaquetado en `app.bundle.js` y la letra en `fonts/`).
Para publicarla, sube la carpeta tal cual (sin `node_modules`) a GitHub Pages.

## Modelos 3D (todos hechos en código, sin descargar nada)
- `src/modelos/semaforo.js`: semáforo mascota con cara en la luz encendida, brazos y guantes que gesticulan y bocadillo.
- `src/modelos/gente.js`: personas articuladas (esqueleto sencillo) con ropa variada y poses: móvil, brazos cruzados, reloj, correr, sentadilla, curl y andar.
- `src/modelos/gym.js`: fachada con escaparate y letrero, tornos, cintas, racks con barra, mancuernas, espejo y techo con LED.
- `src/modelos/calle.js`: acera, paso de cebra, árboles, farolas, edificios con ventanas y gimnasios del barrio.
- `src/modelos/movil.js`: móvil con la pantalla de detalle del MVP.
- Para revisar un fotograma concreto sin transiciones: abrir con `?fijo` al final de la URL.

## Cómo cambiarla
- Textos y tiempos de cada caption: `index.html` (`data-in` / `data-out` = de 0 a 1 dentro del capítulo).
- Escena, cámara y colores: `src/escena.js` (la lista `toma` es el recorrido de la cámara).
- Motor de scroll: `src/web3d.js`. Estilos: `web3d.css`.
- Después de tocar `src/`: `npm install` (solo la primera vez) y `npm run build`.

## Datos
Las cifras del problema son de la encuesta del Sprint 1 a 20 personas. Los aforos de la escena, el widget y el barrio son simulados, y la página lo dice. El formulario no envía nada: guarda la solicitud solo en el navegador.
