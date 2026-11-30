// Gente articulada con esqueleto sencillo. Cada parte del cuerpo es un InstancedMesh
// (unas 20 llamadas de dibujo para toda la multitud). Cada persona tiene un sitio,
// una pose (esperar, móvil, brazos cruzados, reloj, correr, sentadilla, curl) y una ruta
// para llegar o irse andando cuando cambia el aforo.
import * as THREE from 'three';
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js';

const clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v));
const lerp = (a, b, t) => a + (b - a) * t;

function azar(semilla) { let s = semilla; return () => { s = (s * 16807) % 2147483647; return (s - 1) / 2147483646; }; }

const PIELES = ['#f1c7a5', '#e0a982', '#c68863', '#9c6644', '#6f4a33', '#f6d3b8'];
const PELOS = ['#1d1612', '#3b2a1e', '#6b4a2c', '#a87f4f', '#d8b276', '#111111', '#7a7a7a'];
const CAMISETAS = ['#2b2f3a', '#e9e7e1', '#38507a', '#7d2c35', '#2f6b4f', '#c9a227', '#5a4a7a', '#d9653b', '#1e1e22', '#8fa6b8'];
const PANTALONES = ['#1a1b1f', '#2a2d35', '#3a3f4a', '#23262d', '#4a4f5c', '#2c3a52'];
const ZAPAS = ['#d8d8d6', '#1b1b1b', '#c9452f', '#3a6fc0', '#bfc2c8', '#2a2a2e'];

// Partes: [nombre, geometría, hueso, desplazamiento y, color]
function geometrias() {
  const cap = (r, l, s = [1, 1, 1]) => { const g = new THREE.CapsuleGeometry(r, l, 5, 12); g.scale(...s); return g; };
  return {
    cabeza: (() => { const g = new THREE.SphereGeometry(0.105, 22, 16); g.scale(0.92, 1.1, 1); return g; })(),
    pelo: (() => { const g = new THREE.SphereGeometry(0.113, 22, 12, 0, Math.PI * 2, 0, Math.PI * 0.55); g.scale(0.95, 1.12, 1.05); g.translate(0, 0.012, -0.008); return g; })(),
    coleta: (() => { const g = cap(0.04, 0.14); g.rotateX(0.5); g.translate(0, -0.05, -0.12); return g; })(),
    cuello: new THREE.CylinderGeometry(0.045, 0.05, 0.1, 12),
    torso: cap(0.15, 0.24, [1.2, 1, 0.68]),
    pelvis: cap(0.13, 0.08, [1.22, 1, 0.75]),
    brazo: cap(0.048, 0.22),
    antebrazo: cap(0.04, 0.21),
    mano: (() => { const g = new THREE.SphereGeometry(0.045, 12, 10); g.scale(0.85, 1.25, 0.55); return g; })(),
    muslo: cap(0.072, 0.33),
    pierna: cap(0.054, 0.34),
    zapa: (() => { const g = new RoundedBoxGeometry(0.11, 0.08, 0.27, 3, 0.035); g.translate(0, 0, 0.05); return g; })(),
    movil: new RoundedBoxGeometry(0.075, 0.15, 0.012, 2, 0.006),
    bolsa: (() => { const g = cap(0.11, 0.3); g.rotateZ(Math.PI / 2); return g; })(),
    pesa: (() => { const g = new THREE.CylinderGeometry(0.02, 0.02, 0.32, 8); g.rotateZ(Math.PI / 2); const a = new THREE.CylinderGeometry(0.07, 0.07, 0.05, 16); a.rotateZ(Math.PI / 2); a.translate(0.12, 0, 0); const b = a.clone(); b.translate(-0.24, 0, 0); return mezclar([g, a, b]); })(),
  };
}
function mezclar(geos) {
  // Mezcla geometrías no indexadas/indexadas simples en una sola
  const pos = [], nor = [];
  for (const g0 of geos) {
    const g = g0.index ? g0.toNonIndexed() : g0;
    pos.push(...g.attributes.position.array); nor.push(...g.attributes.normal.array);
  }
  const r = new THREE.BufferGeometry();
  r.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
  r.setAttribute('normal', new THREE.Float32BufferAttribute(nor, 3));
  return r;
}

/** Esqueleto de una persona (Object3D sin dibujar). */
function esqueleto() {
  const h = {};
  const o = (nombre, padre, x, y, z) => { const b = new THREE.Object3D(); b.position.set(x, y, z); if (padre) h[padre].add(b); h[nombre] = b; return b; };
  o('raiz', null, 0, 0, 0);
  o('cadera', 'raiz', 0, 0.95, 0);
  o('espalda', 'cadera', 0, 0.06, 0);
  o('pecho', 'espalda', 0, 0.24, 0);
  o('cuello', 'pecho', 0, 0.2, 0);
  o('cabeza', 'cuello', 0, 0.1, 0.01);
  for (const [s, l] of [[1, 'I'], [-1, 'D']]) {
    o('hombro' + l, 'pecho', 0.2 * s, 0.13, 0);
    o('codo' + l, 'hombro' + l, 0, -0.29, 0);
    o('muneca' + l, 'codo' + l, 0, -0.27, 0);
    o('muslo' + l, 'cadera', 0.095 * s, -0.04, 0);
    o('rodilla' + l, 'muslo' + l, 0, -0.44, 0);
    o('tobillo' + l, 'rodilla' + l, 0, -0.44, 0);
  }
  return h;
}

// Cada parte: hueso al que va pegada, desplazamiento local y color
const PARTES = [
  ['cabeza', 'cabeza', [0, 0.04, 0], 'piel'],
  ['pelo', 'cabeza', [0, 0.04, 0], 'pelo'],
  ['coleta', 'cabeza', [0, 0.04, 0], 'pelo', 'coleta'],
  ['cuello', 'cuello', [0, 0, 0], 'piel'],
  ['torso', 'pecho', [0, 0.02, 0], 'camiseta'],
  ['pelvis', 'cadera', [0, 0.0, 0], 'pantalon'],
  ['brazo', 'hombroI', [0, -0.14, 0], 'camiseta'], ['brazo', 'hombroD', [0, -0.14, 0], 'camiseta'],
  ['antebrazo', 'codoI', [0, -0.13, 0], 'antebrazo'], ['antebrazo', 'codoD', [0, -0.13, 0], 'antebrazo'],
  ['mano', 'munecaI', [0, -0.045, 0], 'piel'], ['mano', 'munecaD', [0, -0.045, 0], 'piel'],
  ['muslo', 'musloI', [0, -0.22, 0], 'pantalon'], ['muslo', 'musloD', [0, -0.22, 0], 'pantalon'],
  ['pierna', 'rodillaI', [0, -0.22, 0], 'pierna'], ['pierna', 'rodillaD', [0, -0.22, 0], 'pierna'],
  ['zapa', 'tobilloI', [0, -0.02, 0], 'zapa'], ['zapa', 'tobilloD', [0, -0.02, 0], 'zapa'],
  ['movil', 'munecaD', [0, -0.08, 0.03], 'negro', 'movil'],
  ['bolsa', 'pecho', [-0.26, -0.42, 0.02], 'bolsa', 'bolsa'],
  ['pesa', 'munecaD', [0, -0.07, 0], 'negro', 'pesa'],
  ['pesa', 'munecaI', [0, -0.07, 0], 'negro', 'pesaI'],
];

/**
 * personas: [{ sitio:Vector3, mira:Vector3 (dirección), pose, ruta:[Vector3...] (desde el sitio hasta la salida), fija:bool }]
 */
export function crearGente(personas, semilla = 3) {
  const rnd = azar(semilla);
  const N = personas.length;
  const geos = geometrias();
  const mat = new THREE.MeshStandardMaterial({ roughness: 0.7, metalness: 0 });
  const matPiel = new THREE.MeshStandardMaterial({ roughness: 0.55 });
  const mallas = {};
  const grupo = new THREE.Group();
  const usados = [...new Set(PARTES.map((p) => p[0]))];
  for (const n of usados) {
    const cuenta = PARTES.filter((p) => p[0] === n).length * N;
    const m = new THREE.InstancedMesh(geos[n], n === 'cabeza' || n === 'mano' ? matPiel : mat, cuenta);
    m.castShadow = true; m.receiveShadow = n !== 'pelo';
    m.frustumCulled = false;
    m.instanceMatrix.setUsage(THREE.DynamicDrawUsage);
    grupo.add(m);
    mallas[n] = { m, i: 0 };
  }

  const gente = personas.map((p, k) => {
    const mujer = rnd() < 0.5;
    const piel = PIELES[Math.floor(rnd() * PIELES.length)];
    const sudadera = rnd() < 0.3;
    const corto = rnd() < 0.45;
    const cam = CAMISETAS[Math.floor(rnd() * CAMISETAS.length)];
    const c = {
      piel, pelo: PELOS[Math.floor(rnd() * PELOS.length)], camiseta: cam,
      antebrazo: sudadera ? cam : piel, pantalon: PANTALONES[Math.floor(rnd() * PANTALONES.length)],
      pierna: corto ? piel : PANTALONES[Math.floor(rnd() * PANTALONES.length)], zapa: ZAPAS[Math.floor(rnd() * ZAPAS.length)],
      negro: '#151515', bolsa: ['#1d1d1f', '#2e3a4f', '#5b1e22'][Math.floor(rnd() * 3)],
    };
    const ruta = [p.sitio.clone(), ...(p.ruta || [])];
    let largo = 0; const tramos = [];
    for (let i = 1; i < ruta.length; i++) { const d = ruta[i].distanceTo(ruta[i - 1]); tramos.push(d); largo += d; }
    const h = esqueleto();
    return {
      ...p, h, c, ruta, tramos, largo, d: largo, dObj: largo, visible: false,
      altura: (mujer ? 0.92 : 1.0) * (0.95 + rnd() * 0.1), ancho: mujer ? 0.92 : 1.05,
      coleta: mujer && rnd() < 0.6, bolsa: p.pose !== 'correr' && p.pose !== 'sentadilla' && p.pose !== 'curl' && rnd() < 0.45,
      fase: rnd() * 6.28, ritmo: 0.8 + rnd() * 0.4, rumbo: 0, paso: 0,
      quiere: !!p.fija,
    };
  });

  // Colores (fijos)
  const col = new THREE.Color();
  for (const n in mallas) mallas[n].i = 0;
  gente.forEach((g) => {
    for (const pt of PARTES) {
      const m = mallas[pt[0]];
      m.m.setColorAt(m.i++, col.set(g.c[pt[3]]));
    }
  });
  for (const n in mallas) mallas[n].m.instanceColor.needsUpdate = true;

  const dummy = new THREE.Object3D();
  const cero = new THREE.Matrix4().makeScale(0, 0, 0);
  const pos = new THREE.Vector3(), dir = new THREE.Vector3();

  function puntoRuta(g, d, out, outDir) {
    let resto = d;
    for (let i = 0; i < g.tramos.length; i++) {
      if (resto <= g.tramos[i] || i === g.tramos.length - 1) {
        const t = g.tramos[i] ? clamp(resto / g.tramos[i]) : 0;
        out.copy(g.ruta[i]).lerp(g.ruta[i + 1], t);
        outDir.copy(g.ruta[i + 1]).sub(g.ruta[i]).normalize();
        return;
      }
      resto -= g.tramos[i];
    }
    out.copy(g.ruta[0]); outDir.set(0, 0, 1);
  }

  /** Pose de los huesos. a = animación de andar (0..1 de peso), t tiempo */
  function posar(g, t, andando, reducido) {
    const h = g.h, f = g.fase, r = reducido ? 0 : 1;
    // reset
    for (const k in h) h[k].rotation.set(0, 0, 0);
    h.cadera.position.y = 0.95;
    const resp = Math.sin(t * 1.6 + f) * 0.012 * r;
    h.pecho.rotation.x = resp;
    const pose = andando > 0.5 ? 'andar' : g.pose;
    const s = t * g.ritmo + f;
    switch (pose) {
      case 'andar': {
        const c = g.paso;
        h.musloI.rotation.x = Math.sin(c) * 0.55; h.musloD.rotation.x = -Math.sin(c) * 0.55;
        h.rodillaI.rotation.x = Math.max(0, -Math.sin(c + 1.3)) * 0.9; h.rodillaD.rotation.x = Math.max(0, Math.sin(c + 1.3)) * 0.9;
        h.hombroI.rotation.x = -Math.sin(c) * 0.45; h.hombroD.rotation.x = Math.sin(c) * 0.45;
        h.codoI.rotation.x = -0.35; h.codoD.rotation.x = -0.35;
        h.hombroI.rotation.z = 0.08; h.hombroD.rotation.z = -0.08;
        h.cadera.position.y = 0.95 + Math.abs(Math.cos(c)) * 0.03;
        h.espalda.rotation.y = Math.sin(c) * 0.08;
        break;
      }
      case 'correr': {
        const c = s * 9;
        h.musloI.rotation.x = Math.sin(c) * 0.75; h.musloD.rotation.x = -Math.sin(c) * 0.75;
        h.rodillaI.rotation.x = 0.4 + Math.max(0, -Math.sin(c + 1.2)) * 1.3; h.rodillaD.rotation.x = 0.4 + Math.max(0, Math.sin(c + 1.2)) * 1.3;
        h.hombroI.rotation.x = -Math.sin(c) * 0.7; h.hombroD.rotation.x = Math.sin(c) * 0.7;
        h.codoI.rotation.x = -1.5; h.codoD.rotation.x = -1.5;
        h.espalda.rotation.x = 0.12;
        h.cadera.position.y = 0.95 + Math.abs(Math.sin(c)) * 0.06;
        break;
      }
      case 'sentadilla': {
        const k = (1 - Math.cos(s * 2.2)) / 2;        // 0 de pie, 1 abajo
        h.cadera.position.y = 0.95 - k * 0.42;
        h.musloI.rotation.x = -k * 1.35; h.musloD.rotation.x = -k * 1.35;
        h.rodillaI.rotation.x = k * 1.9; h.rodillaD.rotation.x = k * 1.9;
        h.tobilloI.rotation.x = -k * 0.55; h.tobilloD.rotation.x = -k * 0.55;
        h.espalda.rotation.x = k * 0.55;
        h.hombroI.rotation.set(0, 0, 1.55); h.hombroD.rotation.set(0, 0, -1.55);
        h.codoI.rotation.set(0, 0, 1.8); h.codoD.rotation.set(0, 0, -1.8);
        break;
      }
      case 'curl': {
        const k = (1 - Math.cos(s * 2.6)) / 2;
        h.codoI.rotation.x = -0.2 - k * 2.0; h.codoD.rotation.x = -0.2 - (1 - k) * 2.0;
        h.hombroI.rotation.z = 0.12; h.hombroD.rotation.z = -0.12;
        h.musloI.rotation.z = 0.08; h.musloD.rotation.z = -0.08;
        break;
      }
      case 'movil': {
        h.hombroD.rotation.set(-0.55, 0, 0.12); h.codoD.rotation.x = -1.75; h.munecaD.rotation.set(0.3, 0, 0);
        h.hombroI.rotation.set(-0.15, 0, 0.1); h.codoI.rotation.x = -0.25;
        h.cabeza.rotation.x = 0.45; h.cuello.rotation.x = 0.15;
        h.musloD.rotation.z = -0.06;
        break;
      }
      case 'cruzado': {
        h.hombroI.rotation.set(-0.5, 0, -0.35); h.hombroD.rotation.set(-0.5, 0, 0.35);
        h.codoI.rotation.set(-1.9, 0.4, 0); h.codoD.rotation.set(-1.9, -0.4, 0);
        h.cabeza.rotation.y = Math.sin(s * 0.4) * 0.35 * r;
        h.musloI.rotation.z = 0.07;
        h.rodillaI.rotation.x = 0.12;
        break;
      }
      case 'reloj': {
        const mira = (Math.sin(s * 0.5) + 1) / 2 > 0.55 ? 1 : 0;
        h.hombroI.rotation.set(-0.9 * mira - 0.1, 0, -0.4 * mira); h.codoI.rotation.x = -1.6 * mira - 0.2;
        h.hombroD.rotation.z = -0.08; h.codoD.rotation.x = -0.2;
        h.cabeza.rotation.set(0.35 * mira, 0.25 * mira, 0);
        break;
      }
      default: { // esperar: peso en una pierna, mira alrededor, pie que golpea el suelo
        h.hombroI.rotation.z = 0.1; h.hombroD.rotation.z = -0.1;
        h.codoI.rotation.x = -0.2; h.codoD.rotation.x = -0.25;
        h.cadera.rotation.z = 0.04; h.musloI.rotation.z = -0.04; h.rodillaD.rotation.x = 0.15;
        h.cabeza.rotation.y = Math.sin(s * 0.5) * 0.45 * r;
        h.tobilloD.rotation.x = Math.max(0, Math.sin(s * 6)) * -0.25 * r;
      }
    }
  }

  let primero = true;
  /** Actualiza a todos. quiereVer(g) -> bool. */
  function actualizar(t, dt, quiereVer, reducido) {
    for (const n in mallas) mallas[n].i = 0;
    const saltar = primero || reducido || dt > 0.25;
    primero = false;
    for (const g of gente) {
      g.dObj = quiereVer(g) ? 0 : g.largo;
      const antes = g.d;
      const vel = 2.6;
      if (saltar) g.d = g.dObj; else g.d += clamp(g.dObj - g.d, -vel * dt, vel * dt);
      const andando = Math.abs(g.d - antes) > 1e-4 ? 1 : 0;
      g.paso += andando * dt * 7.5;
      const fuera = g.d >= g.largo - 1e-3 && g.largo > 0;
      puntoRuta(g, g.d, pos, dir);
      if (andando) {
        const sentido = g.d > antes ? 1 : -1;
        g.rumbo = Math.atan2(dir.x * sentido, dir.z * sentido);
      } else g.rumbo = Math.atan2(g.mira.x, g.mira.z);
      const h = g.h;
      h.raiz.position.copy(pos);
      h.raiz.rotation.set(0, g.rumbo, 0);
      h.raiz.scale.set(g.ancho * g.altura, g.altura, g.altura);
      posar(g, t, andando, reducido);
      h.raiz.updateMatrixWorld(true);
      for (const pt of PARTES) {
        const m = mallas[pt[0]];
        const opc = pt[4];
        const oculto = fuera || (opc === 'coleta' && !g.coleta) || (opc === 'movil' && g.pose !== 'movil') || (opc === 'bolsa' && !g.bolsa)
          || ((opc === 'pesa' || opc === 'pesaI') && g.pose !== 'curl');
        if (oculto) { m.m.setMatrixAt(m.i++, cero); continue; }
        dummy.position.set(...pt[2]); dummy.rotation.set(0, 0, 0); dummy.scale.set(1, 1, 1);
        dummy.updateMatrix();
        dummy.matrix.premultiply(h[pt[1]].matrixWorld);
        m.m.setMatrixAt(m.i++, dummy.matrix);
      }
    }
    for (const n in mallas) mallas[n].m.instanceMatrix.needsUpdate = true;
  }

  return { grupo, actualizar, gente };
}
