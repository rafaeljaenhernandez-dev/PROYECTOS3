// Calle de noche: acera con bordillo, asfalto con marcas, árboles, farolas, bancos,
// edificios vecinos con ventanas encendidas y el barrio (un solo mesh con todas las fachadas).
import * as THREE from 'three';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';
import { acera, asfalto, ventanas, brillo } from './texturas.js';

function azar(semilla) { let s = semilla; return () => { s = (s * 16807) % 2147483647; return (s - 1) / 2147483646; }; }

/** Caja con UV escaladas a su tamaño (la textura de ventanas se repite cada 6 m). Tejado y suelo a UV 0. */
function cajaEdificio(w, h, d, x, z) {
  const g = new THREE.BoxGeometry(w, h, d);
  const uv = g.attributes.uv, n = g.attributes.normal;
  for (let i = 0; i < uv.count; i++) {
    const ny = Math.abs(n.getY(i));
    if (ny > 0.5) { uv.setXY(i, 0.002, 0.002); continue; }
    const ancho = Math.abs(n.getX(i)) > 0.5 ? d : w;
    uv.setXY(i, uv.getX(i) * ancho / 6, uv.getY(i) * h / 6);
  }
  g.translate(x, h / 2, z);
  return g;
}

export function crearCalle() {
  const grupo = new THREE.Group();
  const rnd = azar(11);

  // Suelo: asfalto, acera y bordillo
  const suelo = new THREE.Mesh(new THREE.PlaneGeometry(400, 400), new THREE.MeshStandardMaterial({ map: asfalto, roughness: 0.9, color: '#9a9aa0' }));
  suelo.rotation.x = -Math.PI / 2; suelo.receiveShadow = true; grupo.add(suelo);
  const aceraM = new THREE.Mesh(new THREE.BoxGeometry(44, 0.14, 9), new THREE.MeshStandardMaterial({ map: acera, roughness: 0.85 }));
  aceraM.position.set(0, 0.07, 4.5); aceraM.receiveShadow = true; grupo.add(aceraM);
  const bordillo = new THREE.Mesh(new THREE.BoxGeometry(44, 0.16, 0.25), new THREE.MeshStandardMaterial({ color: '#8d8d92', roughness: 0.8 }));
  bordillo.position.set(0, 0.08, 9.05); grupo.add(bordillo);
  const blanco = new THREE.MeshStandardMaterial({ color: '#a9a9a3', roughness: 0.85 });
  for (let i = 0; i < 8; i++) { const r = new THREE.Mesh(new THREE.BoxGeometry(0.6, 0.015, 3.6), blanco); r.position.set(-3.6 + i * 1.05, 0.008, 11.6); r.receiveShadow = true; grupo.add(r); }
  for (let i = -10; i < 10; i++) { const r = new THREE.Mesh(new THREE.BoxGeometry(2.4, 0.012, 0.14), blanco); r.position.set(i * 5, 0.007, 15.5); grupo.add(r); }
  const aceraEnfrente = new THREE.Mesh(new THREE.BoxGeometry(44, 0.14, 6), new THREE.MeshStandardMaterial({ map: acera, roughness: 0.85 }));
  aceraEnfrente.position.set(0, 0.07, 25); grupo.add(aceraEnfrente);

  // Árboles en alcorque
  const tronco = new THREE.MeshStandardMaterial({ color: '#3b2c22', roughness: 0.9 });
  const hojas = new THREE.MeshStandardMaterial({ color: '#2c4a2d', roughness: 0.85, flatShading: true });
  const alcorque = new THREE.MeshStandardMaterial({ color: '#2a241f', roughness: 1 });
  for (const x of [-14, -9, 9, 14, 19, -19]) {
    const g = new THREE.Group(); g.position.set(x, 0.14, 7.6); grupo.add(g);
    const a = new THREE.Mesh(new THREE.BoxGeometry(1.1, 0.02, 1.1), alcorque); g.add(a);
    const t = new THREE.Mesh(new THREE.CylinderGeometry(0.09, 0.14, 2.6, 8), tronco); t.position.y = 1.3; t.castShadow = true; g.add(t);
    for (let k = 0; k < 6; k++) {
      const c = new THREE.Mesh(new THREE.IcosahedronGeometry(0.75 + rnd() * 0.45, 1), hojas);
      c.position.set((rnd() - 0.5) * 1.3, 2.8 + rnd() * 1.1, (rnd() - 0.5) * 1.3); c.castShadow = true; g.add(c);
    }
  }

  // Farolas (las de cerca dan luz de verdad)
  const metal = new THREE.MeshStandardMaterial({ color: '#25262b', roughness: 0.5, metalness: 0.6 });
  const bombilla = new THREE.MeshBasicMaterial({ color: new THREE.Color('#ffd9a0').multiplyScalar(1.6), toneMapped: false });
  const farolas = [[-6, 8.6], [6, 8.6], [-17, 8.6], [17, 8.6], [-6, 22.6], [6, 22.6], [18, 22.6], [-18, 22.6]];
  farolas.forEach(([x, z], i) => {
    const g = new THREE.Group(); g.position.set(x, 0.14, z); grupo.add(g);
    const p = new THREE.Mesh(new THREE.CylinderGeometry(0.06, 0.1, 5.4, 12), metal); p.position.y = 2.7; p.castShadow = true; g.add(p);
    const b = new THREE.Mesh(new THREE.CylinderGeometry(0.035, 0.035, 1.1, 8), metal); b.rotation.z = Math.PI / 2; b.position.set(0, 5.3, 0); g.add(b);
    const cabeza = new THREE.Mesh(new THREE.BoxGeometry(0.55, 0.12, 0.28), metal); cabeza.position.set(0.5, 5.28, 0); g.add(cabeza);
    const luz = new THREE.Mesh(new THREE.PlaneGeometry(0.48, 0.22), bombilla); luz.rotation.x = Math.PI / 2; luz.position.set(0.5, 5.21, 0); g.add(luz);
    const halo = new THREE.Sprite(new THREE.SpriteMaterial({ map: brillo, color: '#ffc985', transparent: true, opacity: 0.7, blending: THREE.AdditiveBlending, depthWrite: false }));
    halo.position.set(0.5, 5.05, 0); halo.scale.setScalar(2.2); g.add(halo);
    if (i < 2) { const l = new THREE.SpotLight('#ffcf94', 30, 18, 0.9, 0.7, 1.4); l.position.set(0.5, 5.1, 0); l.target.position.set(0.5, 0, 0); g.add(l, l.target); }
  });

  // Banco y papelera
  const madera = new THREE.MeshStandardMaterial({ color: '#6b4b31', roughness: 0.8 });
  const banco = new THREE.Group(); banco.position.set(-10.5, 0.14, 6.4); grupo.add(banco);
  for (let k = 0; k < 3; k++) { const l = new THREE.Mesh(new THREE.BoxGeometry(1.8, 0.05, 0.12), madera); l.position.set(0, 0.45, -0.15 + k * 0.15); l.castShadow = true; banco.add(l); }
  for (const x of [-0.75, 0.75]) { const p = new THREE.Mesh(new THREE.BoxGeometry(0.06, 0.45, 0.45), metal); p.position.set(x, 0.22, 0); banco.add(p); }

  // Edificios vecinos pegados al gimnasio (frente de calle) + barrio
  const geos = [];
  const lotes = [];
  // Frente de calle a los dos lados del gimnasio
  for (const lado of [-1, 1]) {
    let x = lado * 7.6;
    for (let k = 0; k < 4; k++) {
      const w = 6 + rnd() * 3, h = 9 + rnd() * 10;
      geos.push(cajaEdificio(w, h, 12, x + lado * w / 2, -6));
      x += lado * (w + 0.3);
    }
  }
  // Frente de enfrente
  for (let x = -26; x < 26;) { const w = 6 + rnd() * 3, h = 10 + rnd() * 12; geos.push(cajaEdificio(w, h, 10, x + w / 2, 33)); x += w + 0.3; }
  // Manzanas del barrio
  for (let gx = -6; gx <= 6; gx++) for (let gz = -6; gz <= 4; gz++) {
    const x = gx * 9, z = gz * 9 - 20;
    if (z > -17) continue;
    if (Math.abs(x) < 4) continue;
    const w = 6 + rnd() * 2, h = 4 + rnd() * 9;
    lotes.push({ x, z, w, h });
  }
  // Algunos lotes son gimnasios (se encienden de color en el último capítulo)
  const gyms = [];
  const candidatos = lotes.filter((l) => Math.hypot(l.x, l.z + 10) < 46);
  for (let k = 0; k < 16 && candidatos.length; k++) {
    const l = candidatos.splice(Math.floor(rnd() * candidatos.length), 1)[0];
    l.gym = true;
    gyms.push({ x: l.x, z: l.z, w: l.w, h: 6 + rnd() * 4, p: 0.2 + rnd() * 0.75, vis: 0.5 });
  }
  for (const l of lotes) if (!l.gym) geos.push(cajaEdificio(l.w, l.h, l.w, l.x, l.z));
  const matEdificio = new THREE.MeshStandardMaterial({ map: ventanas, emissiveMap: ventanas, emissive: '#ffffff', emissiveIntensity: 0.6, roughness: 0.85, color: '#7d7e84' });
  const ciudad = new THREE.Mesh(mergeGeometries(geos), matEdificio);
  ciudad.receiveShadow = true;
  grupo.add(ciudad);

  // Gimnasios del barrio: bloque + tejado de color + haz de luz
  const gymMat = new THREE.MeshStandardMaterial({ color: '#2b2d33', roughness: 0.6 });
  const hazGeo = new THREE.CylinderGeometry(0.5, 1.8, 18, 24, 1, true); hazGeo.translate(0, 9, 0);
  gyms.forEach((g) => {
    const b = new THREE.Mesh(new THREE.BoxGeometry(g.w, g.h, g.w), gymMat); b.position.set(g.x, g.h / 2, g.z); grupo.add(b);
    g.tejado = new THREE.Mesh(new THREE.BoxGeometry(g.w * 0.98, 0.25, g.w * 0.98), new THREE.MeshBasicMaterial({ color: '#2fd27a', transparent: true, opacity: 0 }));
    g.tejado.position.set(g.x, g.h + 0.13, g.z); grupo.add(g.tejado);
    g.haz = new THREE.Mesh(hazGeo, new THREE.MeshBasicMaterial({ color: '#2fd27a', transparent: true, opacity: 0, blending: THREE.AdditiveBlending, depthWrite: false, side: THREE.DoubleSide }));
    g.haz.position.set(g.x, g.h, g.z); grupo.add(g.haz);
  });

  return { grupo, gyms, ciudadMat: matEdificio };
}
