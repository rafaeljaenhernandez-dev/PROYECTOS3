// Entorno de reflejos nocturno. Sustituye al RoomEnvironment (un estudio blanco) que hacía que
// todo lo brillante reflejara rectángulos blancos. Aquí solo hay cielo oscuro, el resplandor
// cálido de la calle y unas pocas fuentes pequeñas (farolas y escaparates), como de noche.
import * as THREE from 'three';

export function entornoNoche(renderer) {
  const escena = new THREE.Scene();
  // Cúpula con degradado: suelo casi negro, horizonte cálido apagado y cielo azul noche
  const geo = new THREE.SphereGeometry(50, 48, 24);
  const col = [], pos = geo.attributes.position;
  const suelo = new THREE.Color('#050506'), horizonte = new THREE.Color('#3a2a22'), cielo = new THREE.Color('#0b1020');
  const c = new THREE.Color();
  for (let i = 0; i < pos.count; i++) {
    const y = pos.getY(i) / 50;
    if (y < 0) c.copy(horizonte).lerp(suelo, Math.min(1, -y * 3));
    else c.copy(horizonte).lerp(cielo, Math.min(1, y * 2.2));
    col.push(c.r, c.g, c.b);
  }
  geo.setAttribute('color', new THREE.Float32BufferAttribute(col, 3));
  escena.add(new THREE.Mesh(geo, new THREE.MeshBasicMaterial({ vertexColors: true, side: THREE.BackSide })));
  // Fuentes de luz pequeñas: dan brillos puntuales en vez de reflejos blancos grandes
  const panel = (w, h, color, fuerza, x, y, z) => {
    const m = new THREE.Mesh(new THREE.PlaneGeometry(w, h), new THREE.MeshBasicMaterial({ color: new THREE.Color(color).multiplyScalar(fuerza), side: THREE.DoubleSide }));
    m.position.set(x, y, z); m.lookAt(0, 0, 0); escena.add(m);
  };
  panel(3, 1.2, '#ffcf94', 2.2, -18, 14, 30);      // farolas
  panel(3, 1.2, '#ffcf94', 2.2, 20, 14, 26);
  panel(14, 3, '#ffe2bd', 0.9, 0, 6, 40);          // escaparates de enfrente
  panel(10, 4, '#8fa3d6', 0.35, 0, 40, -10);       // cielo con algo de luz de ciudad
  const pmrem = new THREE.PMREMGenerator(renderer);
  const tex = pmrem.fromScene(escena, 0.03).texture;
  pmrem.dispose();
  return tex;
}
