// Gimnasio "Forma Lavapiés" (el del MVP): fachada con escaparate, tornos, cintas mirando a la calle,
// racks de sentadilla, zona de mancuernas con espejo y techo técnico con tiras LED.
// La fachada está en z = 0 y la sala va de z = 0 a z = -12 (x de -7 a 7). Puerta en x ∈ [-1.1, 1.1].
import * as THREE from 'three';
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js';
import { sueloCaucho, tarima, letrero, rotuloPared, consolaCinta } from './texturas.js';

export const ANCHO = 14, FONDO = 12, ALTO = 4.6;

export function crearGym() {
  const grupo = new THREE.Group();
  const M = {
    panel: new THREE.MeshStandardMaterial({ color: '#2a2c31', roughness: 0.55, metalness: 0.35 }),
    alu: new THREE.MeshStandardMaterial({ color: '#9aa0a8', roughness: 0.3, metalness: 0.9 }),
    vidrio: new THREE.MeshPhysicalMaterial({ color: '#cfe3ea', roughness: 0.04, metalness: 0, transparent: true, opacity: 0.14, envMapIntensity: 1.6, depthWrite: false }),
    pared: new THREE.MeshStandardMaterial({ color: '#d9d7d1', roughness: 0.9 }),
    paredOscura: new THREE.MeshStandardMaterial({ color: '#25282d', roughness: 0.85 }),
    negro: new THREE.MeshStandardMaterial({ color: '#141518', roughness: 0.5, metalness: 0.4 }),
    acero: new THREE.MeshStandardMaterial({ color: '#c7ccd3', roughness: 0.25, metalness: 0.95 }),
    goma: new THREE.MeshStandardMaterial({ color: '#0e0f11', roughness: 0.8 }),
    verde: new THREE.MeshStandardMaterial({ color: '#2fd27a', roughness: 0.4, emissive: '#2fd27a', emissiveIntensity: 0.25 }),
    led: new THREE.MeshBasicMaterial({ color: '#fff7ea' }),
    espejo: new THREE.MeshStandardMaterial({ color: '#cfd6dc', roughness: 0.02, metalness: 1 }),
    tapizado: new THREE.MeshStandardMaterial({ color: '#1c1d20', roughness: 0.6 }),
  };
  const caja = (w, h, d, x, y, z, mat, padre = grupo, r = 0) => {
    const g = r ? new RoundedBoxGeometry(w, h, d, 3, r) : new THREE.BoxGeometry(w, h, d);
    const m = new THREE.Mesh(g, mat); m.position.set(x, y, z); m.castShadow = true; m.receiveShadow = true; padre.add(m); return m;
  };
  const cil = (r, h, x, y, z, mat, padre = grupo, rot = null, seg = 20) => {
    const m = new THREE.Mesh(new THREE.CylinderGeometry(r, r, h, seg), mat); m.position.set(x, y, z);
    if (rot) m.rotation.set(...rot); m.castShadow = true; padre.add(m); return m;
  };

  // ---------- Fachada ----------
  const zocalo = 0.5;
  caja(ANCHO + 0.6, zocalo, 0.5, 0, zocalo / 2, 0.05, M.panel);
  caja(ANCHO + 0.6, 1.25, 0.6, 0, ALTO - 0.62 + 0.3, 0.1, M.panel);                  // banda superior (letrero)
  caja(0.5, ALTO + 0.3, 0.6, -ANCHO / 2 - 0.05, (ALTO + 0.3) / 2, 0.05, M.panel);
  caja(0.5, ALTO + 0.3, 0.6, ANCHO / 2 + 0.05, (ALTO + 0.3) / 2, 0.05, M.panel);
  // Escaparates con montantes de aluminio
  for (const lado of [-1, 1]) {
    const x0 = lado * 1.25, x1 = lado * 6.75;
    const v = new THREE.Mesh(new THREE.PlaneGeometry(Math.abs(x1 - x0), ALTO - 1.25 - zocalo), M.vidrio);
    v.position.set((x0 + x1) / 2, zocalo + (ALTO - 1.25 - zocalo) / 2, 0.06); grupo.add(v);
    for (let k = 0; k <= 3; k++) caja(0.07, ALTO - 1.25 - zocalo, 0.12, lerp(x0, x1, k / 3), zocalo + (ALTO - 1.25 - zocalo) / 2, 0.06, M.alu);
    caja(Math.abs(x1 - x0), 0.07, 0.12, (x0 + x1) / 2, zocalo + 0.02, 0.06, M.alu);
  }
  // Puerta automática abierta (hojas desplazadas)
  caja(2.5, 0.1, 0.16, 0, 2.75, 0.06, M.alu);
  for (const lado of [-1, 1]) {
    const hoja = new THREE.Mesh(new THREE.PlaneGeometry(1.1, 2.6), M.vidrio); hoja.position.set(lado * 1.75, 1.4, -0.12); grupo.add(hoja);
    caja(0.05, 2.6, 0.06, lado * 1.2, 1.4, -0.12, M.alu); caja(0.05, 2.6, 0.06, lado * 2.3, 1.4, -0.12, M.alu);
  }
  caja(2.4, 0.04, 1.2, 0, 0.02, 0.3, M.goma);                                              // felpudo
  // Letrero retroiluminado y tira de luz
  const rot = new THREE.Mesh(new THREE.PlaneGeometry(7.2, 1.03), new THREE.MeshBasicMaterial({ map: letrero('FORMA LAVAPIÉS'), toneMapped: false }));
  rot.position.set(0, ALTO - 0.32 + 0.3, 0.41); grupo.add(rot);
  const tira = new THREE.Mesh(new THREE.BoxGeometry(ANCHO, 0.04, 0.04), M.led); tira.position.set(0, ALTO - 1.25 + 0.02, 0.42); grupo.add(tira);
  // Toldillo con focos
  for (let i = -3; i <= 3; i++) {
    const f = new THREE.Mesh(new THREE.CylinderGeometry(0.06, 0.08, 0.08, 12), M.led); f.position.set(i * 1.9, ALTO - 1.27, 0.36); grupo.add(f);
  }

  // ---------- Paredes, suelo y techo ----------
  caja(0.3, ALTO + 0.3, FONDO, -ANCHO / 2 - 0.05, (ALTO + 0.3) / 2, -FONDO / 2, M.pared);
  caja(0.3, ALTO + 0.3, FONDO, ANCHO / 2 + 0.05, (ALTO + 0.3) / 2, -FONDO / 2, M.pared);
  caja(ANCHO, ALTO + 0.3, 0.3, 0, (ALTO + 0.3) / 2, -FONDO, M.paredOscura);
  const suelo = new THREE.Mesh(new THREE.PlaneGeometry(ANCHO, FONDO), new THREE.MeshStandardMaterial({ map: sueloCaucho, roughness: 0.85 }));
  suelo.rotation.x = -Math.PI / 2; suelo.position.set(0, 0.012, -FONDO / 2); suelo.receiveShadow = true; grupo.add(suelo);
  // Espejo en el fondo y rótulo de marca en la pared izquierda
  const espejo = new THREE.Mesh(new THREE.PlaneGeometry(10, 2.2), M.espejo); espejo.position.set(0, 1.5, -FONDO + 0.17); grupo.add(espejo);
  caja(10.1, 0.06, 0.06, 0, 2.62, -FONDO + 0.18, M.negro);
  const marca = new THREE.Mesh(new THREE.PlaneGeometry(6, 1.5), new THREE.MeshStandardMaterial({ map: rotuloPared, roughness: 0.6 }));
  marca.position.set(-ANCHO / 2 + 0.11, 3.2, -6.5); marca.rotation.y = Math.PI / 2; grupo.add(marca);
  const franja = new THREE.Mesh(new THREE.PlaneGeometry(FONDO - 0.4, 0.12), M.verde); franja.position.set(ANCHO / 2 - 0.11, 2.4, -FONDO / 2); franja.rotation.y = -Math.PI / 2; grupo.add(franja);
  // Techo técnico: se oculta cuando la cámara pasa por encima
  const techo = new THREE.Group(); grupo.add(techo);
  const losa = new THREE.Mesh(new THREE.BoxGeometry(ANCHO + 0.6, 0.2, FONDO), M.paredOscura); losa.position.set(0, ALTO + 0.4, -FONDO / 2); techo.add(losa);
  for (let i = 0; i < 4; i++) for (const x of [-3.5, 0, 3.5]) {
    const l = new THREE.Mesh(new THREE.BoxGeometry(2.6, 0.05, 0.12), M.led); l.position.set(x, ALTO + 0.25, -1.8 - i * 2.9); techo.add(l);
  }
  for (const x of [-5, 5]) cil(0.22, FONDO, x, ALTO + 0.05, -FONDO / 2, M.alu, techo, [Math.PI / 2, 0, 0]);   // conducto de ventilación

  // ---------- Tornos de acceso ----------
  const tornos = [];
  for (const x of [-0.85, 0.85]) {
    const g = new THREE.Group(); g.position.set(x, 0, -1.3); grupo.add(g);
    caja(0.34, 1.0, 0.95, 0, 0.5, 0, M.acero, g, 0.05);
    caja(0.36, 0.05, 0.97, 0, 1.02, 0, M.negro, g);
    const led = new THREE.Mesh(new THREE.PlaneGeometry(0.16, 0.08), new THREE.MeshBasicMaterial({ color: '#2fd27a', toneMapped: false }));
    led.position.set(0, 0.9, 0.48); g.add(led);
    tornos.push({ g, led });
  }
  // Brazos trípode del torno derecho (hacia el pasillo)
  const brazos = new THREE.Group(); brazos.position.set(0.66, 0.9, -1.3); brazos.rotation.z = Math.PI / 2; grupo.add(brazos);
  for (let i = 0; i < 3; i++) {
    const piv = new THREE.Group(); piv.rotation.x = (i / 3) * Math.PI * 2 + 0.3; brazos.add(piv);
    const a = new THREE.Mesh(new THREE.CylinderGeometry(0.025, 0.025, 0.55, 10), M.acero); a.position.y = 0.28; piv.add(a);
  }
  // Mostrador de recepción con pantalla
  caja(2.6, 1.05, 0.7, -4.2, 0.53, -3.4, M.panel, grupo, 0.05);
  caja(2.7, 0.06, 0.8, -4.2, 1.08, -3.4, M.pared);
  const pant = new THREE.Mesh(new THREE.PlaneGeometry(0.55, 0.34), new THREE.MeshBasicMaterial({ color: '#2fd27a', toneMapped: false }));
  pant.position.set(-4.2, 1.35, -3.15); grupo.add(pant);
  caja(0.6, 0.38, 0.03, -4.2, 1.35, -3.18, M.negro);

  // ---------- Cintas de correr (mirando a la calle) ----------
  const cintas = [];
  const consola = new THREE.MeshBasicMaterial({ map: consolaCinta, toneMapped: false });
  for (const x of [-5.6, -4.1, -2.6, 2.6, 4.1, 5.6]) {
    const g = new THREE.Group(); g.position.set(x, 0, -1.9); grupo.add(g);
    caja(0.85, 0.22, 1.95, 0, 0.13, 0, M.negro, g, 0.06);                               // bancada
    caja(0.6, 0.02, 1.7, 0, 0.25, 0.02, M.goma, g);                                       // banda
    caja(0.7, 0.2, 0.3, 0, 0.14, 0.95, M.panel, g, 0.05);                                 // capó del motor
    for (const s of [-1, 1]) {
      const p = caja(0.06, 1.25, 0.08, s * 0.38, 0.85, 0.82, M.negro, g); p.rotation.x = -0.18;
      caja(0.05, 0.05, 0.6, s * 0.38, 1.15, 0.5, M.acero, g);                             // pasamanos
    }
    const c = caja(0.8, 0.42, 0.14, 0, 1.5, 0.95, M.negro, g, 0.04); c.rotation.x = -0.35;
    const sc = new THREE.Mesh(new THREE.PlaneGeometry(0.5, 0.25), consola); sc.position.set(0, 1.51, 0.88); sc.rotation.set(-0.35 + Math.PI, 0, 0); g.add(sc);
    cintas.push({ x, z: -1.9 });
  }

  // ---------- Racks de sentadilla sobre tarima ----------
  const racks = [];
  const madera = new THREE.MeshStandardMaterial({ map: tarima, roughness: 0.7 });
  for (const x of [-4.4, 4.4]) {
    const z = -6.6;
    const t = caja(3, 0.06, 2.6, x, 0.03, z, madera); t.material = madera;
    const g = new THREE.Group(); g.position.set(x, 0, z); grupo.add(g);
    for (const [sx, sz] of [[-0.62, -0.5], [0.62, -0.5], [-0.62, 0.5], [0.62, 0.5]]) caja(0.08, 2.4, 0.08, sx, 1.2, sz, M.negro, g);
    for (const sz of [-0.5, 0.5]) caja(1.32, 0.08, 0.08, 0, 2.36, sz, M.negro, g);
    for (const sx of [-0.62, 0.62]) caja(0.08, 0.08, 1.08, sx, 2.36, 0, M.negro, g);
    // Barra con discos en los soportes (parte de atrás) y discos apilados
    cil(0.016, 2.1, 0, 1.45, -0.38, M.acero, g, [0, 0, Math.PI / 2], 10);
    for (const s of [-1, 1]) {
      cil(0.225, 0.05, s * 0.82, 1.45, -0.38, M.goma, g, [0, 0, Math.PI / 2], 32);
      cil(0.18, 0.04, s * 0.88, 1.45, -0.38, M.goma, g, [0, 0, Math.PI / 2], 28);
      cil(0.06, 0.08, s * 0.95, 1.45, -0.38, M.acero, g, [0, 0, Math.PI / 2], 12);
    }
    for (let k = 0; k < 4; k++) cil(0.22 - k * 0.025, 0.05, x > 0 ? 1.1 : -1.1, 0.05 + k * 0.055, 0.9, M.goma, g);
    racks.push({ x, z });
  }
  // Barra del que está haciendo sentadilla (se mueve con él; la pinta la escena)
  const barraActiva = new THREE.Group();
  cil(0.016, 2.0, 0, 0, 0, M.acero, barraActiva, [0, 0, Math.PI / 2], 10);
  for (const s of [-1, 1]) { cil(0.2, 0.05, s * 0.8, 0, 0, M.goma, barraActiva, [0, 0, Math.PI / 2], 28); cil(0.055, 0.08, s * 0.9, 0, 0, M.acero, barraActiva, [0, 0, Math.PI / 2], 12); }
  const barras = racks.map(() => { const b = barraActiva.clone(); grupo.add(b); return b; });

  // ---------- Zona de mancuernas frente al espejo ----------
  for (const x of [-3.2, 3.2]) {
    const g = new THREE.Group(); g.position.set(x, 0, -11.3); grupo.add(g);
    caja(2.4, 0.06, 0.5, 0, 0.45, 0, M.negro, g); caja(2.4, 0.06, 0.5, 0, 0.85, -0.05, M.negro, g);
    for (const sx of [-1.15, 1.15]) caja(0.06, 0.9, 0.5, sx, 0.45, 0, M.negro, g);
    for (let k = 0; k < 6; k++) for (const [y, zz] of [[0.55, 0.05], [0.95, 0]]) {
      const d = new THREE.Group(); d.position.set(-0.95 + k * 0.38, y, zz); g.add(d);
      cil(0.018, 0.26, 0, 0, 0, M.acero, d, [0, 0, Math.PI / 2], 8);
      for (const s of [-1, 1]) cil(0.05 + k * 0.006, 0.07, s * 0.1, 0, 0, M.goma, d, [0, 0, Math.PI / 2], 6);
    }
  }
  // Bancos
  for (const x of [-1.2, 1.2]) {
    const g = new THREE.Group(); g.position.set(x, 0, -8.8); g.rotation.y = 0.2 * Math.sign(x); grupo.add(g);
    caja(0.32, 0.1, 1.2, 0, 0.45, 0, M.tapizado, g, 0.04);
    caja(0.08, 0.4, 0.08, 0, 0.2, -0.45, M.negro, g); caja(0.08, 0.4, 0.08, 0, 0.2, 0.45, M.negro, g);
    caja(0.5, 0.05, 0.08, 0, 0.03, -0.45, M.negro, g); caja(0.5, 0.05, 0.08, 0, 0.03, 0.45, M.negro, g);
  }
  // Bolas medicinales y kettlebells junto a la pared derecha
  for (let k = 0; k < 5; k++) {
    const b = new THREE.Mesh(new THREE.SphereGeometry(0.17, 20, 14), new THREE.MeshStandardMaterial({ color: ['#2fd27a', '#1b1c1f', '#e5484d', '#1b1c1f', '#f5b700'][k], roughness: 0.75 }));
    b.position.set(6.4, 0.17, -4 - k * 0.42); b.castShadow = true; grupo.add(b);
  }

  // Luces de la sala
  const luces = [];
  for (const [x, z] of [[-3.5, -3], [3.5, -3], [0, -8]]) {
    const l = new THREE.PointLight('#fff2df', 16, 11, 1.3); l.position.set(x, ALTO - 0.2, z); grupo.add(l); luces.push(l);
  }

  return {
    grupo, techo, brazosTorno: brazos, ledTorno: tornos[1].led, cintas, racks, barras, luces,
    torno: new THREE.Vector3(0.85, 1.05, -1.3),
  };
}

function lerp(a, b, t) { return a + (b - a) * t; }
