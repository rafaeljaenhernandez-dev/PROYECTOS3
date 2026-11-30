// Semáforo mascota: tres módulos con visera, cara en la luz encendida,
// brazos de "fideo" con guantes blancos que gesticulan y un bocadillo.
//  rojo  = enfadado, mano abierta arriba: "¡LLENO!"
//  ámbar = dudando, dedo índice arriba: "ESPERA"
//  verde = contento, brazos invitando a pasar: "¡ADELANTE!"
import * as THREE from 'three';
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js';
import { lenteApagada, lenteCara, bocadillo, brillo } from './texturas.js';

const clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v));
const lerp = (a, b, t) => a + (b - a) * t;
const V = (x, y, z) => new THREE.Vector3(x, y, z);

const COLORES = [
  { base: '#ff3b3b', claro: '#ffb3a8', tinta: '#5a0b0d', cara: 'enfado', luz: '#ff4141', texto: '¡LLENO!' },
  { base: '#ffc21a', claro: '#fff0a6', tinta: '#5c3b00', cara: 'duda', luz: '#ffbf1f', texto: 'ESPERA' },
  { base: '#2fd27a', claro: '#c9ffd8', tinta: '#063d1f', cara: 'feliz', luz: '#2fe07f', texto: '¡ADELANTE!' },
];

// Poses (coordenadas locales; el semáforo mira hacia +z). i = brazo izquierdo de pantalla, d = derecho.
// codo, muñeca, normal de la palma y cierre de dedos [índice, corazón, anular, meñique, pulgar]
const POSES = [
  { // rojo: ¡alto!
    i: { codo: V(-1.35, 4.75, 0.35), mun: V(-1.15, 5.85, 0.55), palma: V(0, 0, 1), dedos: [0, 0, 0, 0, 0.1] },
    d: { codo: V(1.25, 3.55, 0.25), mun: V(0.95, 2.75, 0.45), palma: V(-1, 0, 0.3), dedos: [0.2, 0.25, 0.3, 0.35, 0.2] },
  },
  { // ámbar: un momento
    i: { codo: V(-1.35, 3.6, 0.45), mun: V(-1.3, 4.75, 0.65), palma: V(0.2, 0, 1), dedos: [0, 1.5, 1.5, 1.5, 1.1] },
    d: { codo: V(1.2, 3.4, 0.2), mun: V(1.05, 2.55, 0.35), palma: V(-1, 0, 0.2), dedos: [0.2, 0.25, 0.3, 0.35, 0.2] },
  },
  { // verde: adelante
    i: { codo: V(-1.05, 2.75, 0.8), mun: V(0.35, 2.25, 1.15), palma: V(0, 1, 0.2), dedos: [0.05, 0.1, 0.15, 0.2, 0] },
    d: { codo: V(1.5, 3.5, 0.6), mun: V(2.35, 3.75, 0.95), palma: V(0, 1, 0.3), dedos: [0.05, 0.1, 0.15, 0.2, 0] },
  },
];
const HOMBRO = { i: V(-0.68, 4.15, 0.05), d: V(0.68, 4.15, 0.05) };

function crearMano(mat) {
  const mano = new THREE.Group();
  const palma = new THREE.Mesh(new THREE.SphereGeometry(0.2, 24, 16), mat);
  palma.scale.set(1, 1.05, 0.55); palma.position.y = 0.14; mano.add(palma);
  const puno = new THREE.Mesh(new THREE.CylinderGeometry(0.15, 0.17, 0.12, 20), mat);
  puno.position.y = -0.04; mano.add(puno);
  const ribete = new THREE.Mesh(new THREE.TorusGeometry(0.165, 0.03, 10, 24), mat);
  ribete.rotation.x = Math.PI / 2; ribete.position.y = -0.1; mano.add(ribete);
  const dedos = [];
  const geo = new THREE.CapsuleGeometry(0.055, 0.17, 6, 12); geo.translate(0, 0.11, 0);
  [-0.12, -0.04, 0.04, 0.12].forEach((x, k) => {
    const piv = new THREE.Group(); piv.position.set(x, 0.3, 0); mano.add(piv);
    const d = new THREE.Mesh(geo, mat); d.scale.setScalar(k === 3 ? 0.82 : k === 0 ? 0.95 : 1); piv.add(d);
    dedos.push(piv);
  });
  const pivP = new THREE.Group(); pivP.position.set(0.19, 0.12, 0.04); pivP.rotation.z = -0.9; mano.add(pivP);
  const pulgar = new THREE.Mesh(geo, mat); pulgar.scale.setScalar(0.9); pivP.add(pulgar);
  dedos.push(pivP);
  mano.traverse((o) => { o.castShadow = true; });
  return { mano, dedos };
}

export function crearSemaforo() {
  const grupo = new THREE.Group();
  const plastico = new THREE.MeshPhysicalMaterial({ color: '#1b1c20', roughness: 0.4, metalness: 0.1, clearcoat: 0.6, clearcoatRoughness: 0.32 });
  const metal = new THREE.MeshStandardMaterial({ color: '#2a2b30', roughness: 0.45, metalness: 0.7 });
  const guante = new THREE.MeshStandardMaterial({ color: '#cfccc5', roughness: 0.75 });
  const brazoMat = new THREE.MeshStandardMaterial({ color: '#141518', roughness: 0.4 });

  // Peana, poste y módulos
  const peana = new THREE.Mesh(new THREE.CylinderGeometry(0.55, 0.75, 0.16, 40), metal); peana.position.y = 0.08;
  const peana2 = new THREE.Mesh(new THREE.CylinderGeometry(0.3, 0.45, 0.14, 32), metal); peana2.position.y = 0.22;
  const poste = new THREE.Mesh(new THREE.CylinderGeometry(0.11, 0.13, 2.4, 24), metal); poste.position.y = 1.4;
  grupo.add(peana, peana2, poste);
  const modGeo = new RoundedBoxGeometry(1.3, 1.18, 0.92, 6, 0.2);
  const viseraGeo = new THREE.CylinderGeometry(0.52, 0.52, 0.5, 40, 1, true, -Math.PI / 2, Math.PI);
  const aroGeo = new THREE.TorusGeometry(0.45, 0.045, 12, 48);
  const lenteGeo = new THREE.CircleGeometry(0.43, 48);
  const apagada = lenteApagada();
  const lamparas = [];
  [5.35, 4.15, 2.95].forEach((y, i) => {
    const m = new THREE.Mesh(modGeo, plastico); m.position.y = y; grupo.add(m);
    const v = new THREE.Mesh(viseraGeo, plastico); v.material = plastico.clone(); v.material.side = THREE.DoubleSide;
    v.rotation.set(Math.PI / 2, Math.PI, 0); v.position.set(0, y + 0.04, 0.68); v.scale.set(1, 1, 1); grupo.add(v);
    const aro = new THREE.Mesh(aroGeo, metal); aro.position.set(0, y, 0.465); grupo.add(aro);
    const off = new THREE.Mesh(lenteGeo, new THREE.MeshStandardMaterial({ map: apagada, roughness: 0.3, metalness: 0.2 }));
    off.position.set(0, y, 0.462); grupo.add(off);
    const c = COLORES[i];
    const on = new THREE.Mesh(lenteGeo, new THREE.MeshBasicMaterial({ map: lenteCara(c.base, c.claro, c.tinta, c.cara), color: new THREE.Color(1.35, 1.35, 1.35), transparent: true, opacity: 0, toneMapped: false }));
    on.position.set(0, y, 0.468); grupo.add(on);
    const halo = new THREE.Sprite(new THREE.SpriteMaterial({ map: brillo, color: c.luz, transparent: true, opacity: 0, blending: THREE.AdditiveBlending, depthWrite: false }));
    halo.position.set(0, y, 0.9); halo.scale.setScalar(2.4); grupo.add(halo);
    const tornillos = [[-0.5, 0.45], [0.5, 0.45], [-0.5, -0.45], [0.5, -0.45]];
    tornillos.forEach(([x, yy]) => { const t = new THREE.Mesh(new THREE.SphereGeometry(0.035, 10, 8), metal); t.position.set(x, y + yy, 0.46); grupo.add(t); });
    lamparas.push({ on, halo, color: new THREE.Color(c.luz) });
  });
  const tapa = new THREE.Mesh(new RoundedBoxGeometry(1.42, 0.12, 1.0, 4, 0.05), plastico); tapa.position.y = 5.98; grupo.add(tapa);
  grupo.traverse((o) => { if (o.isMesh) { o.castShadow = true; o.receiveShadow = true; } });

  const luz = new THREE.PointLight('#ff4141', 0, 14, 1.6);
  luz.position.set(0, 4.2, 3.4); grupo.add(luz);

  // Brazos (tubo que se rehace cada fotograma) y manos
  const brazos = {};
  for (const lado of ['i', 'd']) {
    const malla = new THREE.Mesh(new THREE.BufferGeometry(), brazoMat); malla.castShadow = true; grupo.add(malla);
    const hombro = new THREE.Mesh(new THREE.SphereGeometry(0.11, 16, 12), brazoMat); hombro.position.copy(HOMBRO[lado]); grupo.add(hombro);
    const { mano, dedos } = crearMano(guante);
    mano.scale.setScalar(1.05);
    grupo.add(mano);
    brazos[lado] = { malla, mano, dedos, codo: new THREE.Vector3(), mun: new THREE.Vector3(), palma: new THREE.Vector3(), curl: [0, 0, 0, 0, 0] };
  }

  // Bocadillos
  const bocas = COLORES.map((c) => {
    const s = new THREE.Sprite(new THREE.SpriteMaterial({ map: bocadillo(c.texto, c.tinta === '#5c3b00' ? '#b07800' : c.base === '#2fd27a' ? '#14914c' : '#d62c2c'), color: '#d3d0c8', transparent: true, opacity: 0, depthWrite: false }));
    s.center.set(0, 0); s.position.set(0.85, 5.75, 0.7); s.scale.set(2.0, 1.17, 1);
    grupo.add(s);
    return s;
  });

  const tmpA = new THREE.Vector3(), tmpB = new THREE.Vector3(), tmpC = new THREE.Vector3();
  const base = new THREE.Matrix4();

  /** luz: 0 rojo · 1 ámbar · 2 verde (continuo). t: tiempo. bocadillo: 0..1 */
  function actualizar(luzV, t, verBocadillo = 1, reducido = false) {
    const pesos = [0, 1, 2].map((i) => clamp(1 - Math.abs(luzV - i)));
    const suma = pesos.reduce((a, b) => a + b, 0) || 1;
    let maxOn = 0;
    lamparas.forEach((l, i) => {
      const on = clamp(1 - Math.abs(luzV - i) * 1.6);
      l.on.material.opacity = on;
      l.halo.material.opacity = on * 0.35;
      l.halo.scale.setScalar(1.8 + on * 0.4 + Math.sin(t * 2.4) * 0.05 * on);
      maxOn = Math.max(maxOn, on);
      bocas[i].material.opacity = clamp((on - 0.5) * 2) * verBocadillo;
      bocas[i].position.y = 5.75 + Math.sin(t * 1.8 + i) * 0.05;
    });
    const li = clamp(luzV, 0, 2);
    if (li <= 1) luz.color.copy(lamparas[0].color).lerp(lamparas[1].color, li); else luz.color.copy(lamparas[1].color).lerp(lamparas[2].color, li - 1);
    luz.intensity = 8 * maxOn;

    for (const lado of ['i', 'd']) {
      const b = brazos[lado];
      b.codo.set(0, 0, 0); b.mun.set(0, 0, 0); b.palma.set(0, 0, 0); b.curl.fill(0);
      POSES.forEach((p, k) => {
        const w = pesos[k] / suma, q = p[lado];
        b.codo.addScaledVector(q.codo, w); b.mun.addScaledVector(q.mun, w); b.palma.addScaledVector(q.palma, w);
        q.dedos.forEach((d, j) => { b.curl[j] += d * w; });
      });
      // Gestos vivos: el rojo saluda "¡alto!", el ámbar mueve el dedo, el verde invita
      if (!reducido) {
        const wR = pesos[0] / suma, wA = pesos[1] / suma, wV = pesos[2] / suma;
        if (lado === 'i') {
          b.mun.x += Math.sin(t * 5) * 0.12 * wR;
          b.mun.x += Math.sin(t * 7) * 0.08 * wA;
        }
        const inv = Math.sin(t * 2.6) * 0.12 * wV;
        b.mun.y += inv; b.codo.y += inv * 0.4;
        b.codo.y += Math.sin(t * 1.3 + (lado === 'i' ? 0 : 1)) * 0.03;
      }
      // Tubo hombro → codo → muñeca
      const curva = new THREE.CatmullRomCurve3([HOMBRO[lado].clone(), tmpA.copy(HOMBRO[lado]).lerp(b.codo, 0.5).add(tmpB.set(lado === 'i' ? -0.12 : 0.12, 0.05, 0)), b.codo.clone(), b.mun.clone()]);
      b.malla.geometry.dispose();
      b.malla.geometry = new THREE.TubeGeometry(curva, 28, 0.075, 10, false);
      // Mano: dedos en la dirección del antebrazo, palma según la pose
      const f = tmpA.copy(b.mun).sub(b.codo).normalize();
      const n = tmpB.copy(b.palma).normalize();
      n.addScaledVector(f, -f.dot(n)).normalize();
      const x = tmpC.crossVectors(f, n).normalize();
      base.makeBasis(x, f, n);
      b.mano.position.copy(b.mun);
      b.mano.quaternion.setFromRotationMatrix(base);
      b.dedos.forEach((d, j) => { d.rotation.x = j < 4 ? b.curl[j] * 1.1 : 0; if (j === 4) d.rotation.x = b.curl[j] * 0.9; });
    }
  }
  actualizar(1, 0);
  return { grupo, actualizar };
}
