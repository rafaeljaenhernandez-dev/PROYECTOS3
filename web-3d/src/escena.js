// AforoYa · escena 3D única guiada por el scroll (una sola toma).
// 1 llegas a Forma Lavapiés a las siete (cola, semáforo en rojo) · 2 dentro, cola en cada máquina ·
// 3 la cámara sale por arriba, la gente se va y el semáforo se pone verde · 4 el semáforo enseña sus colores ·
// 5 el torno manda el dato al móvil (pantalla del MVP) · 6 el barrio con los gimnasios de colores.
// "story" va de 0 a 6: un punto por capítulo (lo calcula web3d.js).
import * as THREE from 'three';
import { EffectComposer } from 'three/addons/postprocessing/EffectComposer.js';
import { RenderPass } from 'three/addons/postprocessing/RenderPass.js';
import { UnrealBloomPass } from 'three/addons/postprocessing/UnrealBloomPass.js';
import { OutputPass } from 'three/addons/postprocessing/OutputPass.js';
import { crearSemaforo } from './modelos/semaforo.js';
import { crearGente } from './modelos/gente.js';
import { crearGym, ALTO } from './modelos/gym.js';
import { crearCalle } from './modelos/calle.js';
import { crearMovil } from './modelos/movil.js';
import { brillo } from './modelos/texturas.js';
import { entornoNoche } from './modelos/entorno.js';

const clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v));
const lerp = (a, b, t) => a + (b - a) * t;
const suave = (t) => { t = clamp(t); return t * t * (3 - 2 * t); };
const tramo = (x, a, b) => suave((x - a) / (b - a));
const gauss = (x, m, s) => Math.exp(-((x - m) ** 2) / (2 * s * s));
const V = (x, y, z) => new THREE.Vector3(x, y, z);

// Curva de aforo de un día entre semana (simulada, cuadra con el MVP: 92 % a las 19:00, 35 % a las 20:30)
export const curva = (h) => clamp(0.08 + 0.42 * gauss(h, 7.9, 0.9) + 0.22 * gauss(h, 13.8, 1.3) + 0.84 * gauss(h, 19.0, 1.0), 0.04, 0.97);
export function estadoDe(p) {
  if (p < 0.5) return { luz: 2, nombre: 'verde', texto: 'Hay sitio', color: '#2fd27a' };
  if (p < 0.8) return { luz: 1, nombre: 'ambar', texto: 'Se llena', color: '#f5b700' };
  return { luz: 0, nombre: 'rojo', texto: 'Lleno', color: '#e5484d' };
}
export function horaDe(S) {
  if (S < 1) return lerp(18.25, 19.0, S);
  if (S < 2) return lerp(19.0, 19.1, S - 1);
  return lerp(19.1, 20.5, tramo(S, 2.05, 2.5));
}

function clave(keys, S) {
  if (S <= keys[0][0]) return keys[0][1];
  const n = keys.length;
  if (S >= keys[n - 1][0]) return keys[n - 1][1];
  let i = 0; while (S > keys[i + 1][0]) i++;
  const [s0, a] = keys[i], [s1, b] = keys[i + 1], t = suave((S - s0) / (s1 - s0));
  return Array.isArray(a) ? a.map((v, j) => lerp(v, b[j], t)) : lerp(a, b, t);
}

export function hayWebGL() {
  try { return !!document.createElement('canvas').getContext('webgl2'); } catch { return false; }
}

// ---------------------------------------------------------------------------
// Quién está dónde
// ---------------------------------------------------------------------------
function reparto() {
  const p = [];
  const ACERA = 0.14, SALA = 0.012;
  const salidaCalle = V(17, ACERA, 7.2);
  const salidaSala = (x, z) => [V(x, SALA, -3.0), V(0, SALA, -3.0), V(0, SALA, -0.4), V(-1.2, ACERA, 2.4), V(-17, ACERA, 7.4)];
  const posesCola = ['movil', 'esperar', 'cruzado', 'reloj', 'movil', 'esperar', 'cruzado'];
  // Cola en la calle: sale de la puerta y gira por la acera
  const cola = [];
  // pegada al escaparate (deja libre la entrada para la cámara) y luego baja por la acera
  for (let j = 0; j < 8; j++) cola.push(V(1.0 + j * 0.72, ACERA, 0.85 + Math.sin(j * 1.9) * 0.08));
  for (let j = 0; j < 6; j++) cola.push(V(6.85 + Math.sin(j * 2.3) * 0.08, ACERA, 1.6 + j * 0.72));
  cola.forEach((s, j) => {
    const prev = j ? cola[j - 1] : V(-0.2, ACERA, 0.4);
    p.push({ sitio: s, mira: prev.clone().sub(s).normalize(), pose: posesCola[j % posesCola.length], umbral: 0.12 + (j / cola.length) * 0.82,
      ruta: j < 8 ? [V(s.x, ACERA, 2.6), salidaCalle] : [salidaCalle] });
  });
  // Cintas: corredor + uno esperando detrás
  [-5.6, -4.1, -2.6, 2.6, 4.1, 5.6].forEach((x, k) => {
    p.push({ sitio: V(x, 0.26, -2.0), mira: V(0, 0, 1), pose: 'correr', fija: k % 2 === 0, umbral: 0.15, ruta: salidaSala(x, -2) });
    p.push({ sitio: V(x + 0.1, SALA, -3.45), mira: V(0, 0, 1), pose: ['cruzado', 'movil', 'esperar'][k % 3], umbral: 0.25 + k * 0.08, ruta: salidaSala(x, -3.4) });
  });
  // Racks: uno en sentadilla y dos esperando delante
  [-4.4, 4.4].forEach((x, k) => {
    p.push({ sitio: V(x, 0.06, -6.6), mira: V(0, 0, 1), pose: 'sentadilla', fija: true, umbral: 0, ruta: salidaSala(x, -6.6) });
    p.push({ sitio: V(x - Math.sign(x) * 1.9, SALA, -5.6), mira: V(Math.sign(x), 0, -0.4).normalize(), pose: 'cruzado', umbral: 0.3 + k * 0.1, ruta: salidaSala(x * 0.6, -5.6) });
    p.push({ sitio: V(x - Math.sign(x) * 1.7, SALA, -4.8), mira: V(Math.sign(x), 0, -0.6).normalize(), pose: 'movil', umbral: 0.5 + k * 0.1, ruta: salidaSala(x * 0.6, -4.8) });
  });
  // Mancuernas frente al espejo
  [-3.2, 3.2].forEach((x, k) => {
    p.push({ sitio: V(x, SALA, -10.5), mira: V(0, 0, -1), pose: 'curl', fija: true, umbral: 0, ruta: salidaSala(x, -10.5) });
    p.push({ sitio: V(x - Math.sign(x) * 1.1, SALA, -9.8), mira: V(0.3 * Math.sign(x), 0, -1).normalize(), pose: 'reloj', umbral: 0.35 + k * 0.15, ruta: salidaSala(x * 0.5, -9.8) });
    p.push({ sitio: V(x + Math.sign(x) * 1.1, SALA, -9.7), mira: V(-0.3 * Math.sign(x), 0, -1).normalize(), pose: 'esperar', umbral: 0.55 + k * 0.1, ruta: salidaSala(x, -9.7) });
  });
  // Gente por la sala
  const sueltos = [[-1.6, -5.2], [1.7, -4.7], [-0.4, -7.4], [0.9, -6.3], [-2.4, -8.4], [2.5, -8.1], [-6.0, -9.0], [6.0, -8.8], [-0.8, -10.0], [5.6, -5.0]];
  sueltos.forEach(([x, z], k) => {
    p.push({ sitio: V(x, SALA, z), mira: V(Math.sin(k * 2.1), 0, Math.cos(k * 2.1)).normalize(), pose: ['esperar', 'movil', 'cruzado', 'reloj'][k % 4], fija: k === 3 || k === 7, umbral: 0.2 + (k / sueltos.length) * 0.7, ruta: salidaSala(x, z) });
  });
  // Recepción
  p.push({ sitio: V(-4.2, SALA, -4.1), mira: V(0, 0, 1), pose: 'esperar', fija: true, umbral: 0, ruta: [] });
  return p;
}

export function crearEscena({ canvas, onProgreso = () => {} }) {
  // ?fijo en la URL: sin transiciones suavizadas (para revisar fotogramas concretos)
  const reducido = matchMedia('(prefers-reduced-motion: reduce)').matches || /[?&]fijo/.test(location.search);
  const esMovil = innerWidth < 860 || matchMedia('(pointer: coarse)').matches;

  const renderer = new THREE.WebGLRenderer({ canvas, antialias: true, powerPreference: 'high-performance' });
  renderer.setPixelRatio(Math.min(devicePixelRatio || 1, esMovil ? 1.25 : 1.5));
  renderer.outputColorSpace = THREE.SRGBColorSpace;
  // Neutral (Khronos PBR): comprime las luces altas sin quemar los blancos y conserva los colores del semáforo
  renderer.toneMapping = THREE.NeutralToneMapping;
  renderer.toneMappingExposure = 1.0;
  renderer.shadowMap.enabled = true;
  renderer.shadowMap.type = THREE.PCFSoftShadowMap;

  const escena = new THREE.Scene();
  const nocheRoja = new THREE.Color('#120a0d'), nocheVerde = new THREE.Color('#07130e');
  escena.background = nocheRoja.clone();
  escena.fog = new THREE.Fog(escena.background, 26, 90);
  escena.environment = entornoNoche(renderer);
  escena.environmentIntensity = 0.6;
  const camara = new THREE.PerspectiveCamera(38, 1, 0.08, 260);

  // Luces de noche
  const hemi = new THREE.HemisphereLight('#7f8fb8', '#120a0d', 0.45);
  escena.add(hemi);
  const luna = new THREE.DirectionalLight('#aebfff', 0.9);
  luna.position.set(-14, 24, 18);
  luna.castShadow = true;
  luna.shadow.mapSize.set(esMovil ? 1024 : 2048, esMovil ? 1024 : 2048);
  Object.assign(luna.shadow.camera, { left: -20, right: 20, top: 20, bottom: -20, near: 1, far: 70 });
  luna.shadow.bias = -0.0004; luna.shadow.normalBias = 0.02;
  escena.add(luna);
  const escaparate = new THREE.PointLight('#ffe2bd', 7, 12, 1.4); escaparate.position.set(1.5, 3.2, 3.2); escena.add(escaparate);
  onProgreso(0.1);

  // Mundo
  const calle = crearCalle(); escena.add(calle.grupo);
  onProgreso(0.25);
  const gym = crearGym(); escena.add(gym.grupo);
  onProgreso(0.4);
  const sem = crearSemaforo(); escena.add(sem.grupo);
  const gente = crearGente(reparto()); escena.add(gente.grupo);
  onProgreso(0.55);
  const movil = crearMovil(); escena.add(movil.grupo);

  // Pulso de datos: del torno al móvil
  const pulso = new THREE.Group(); escena.add(pulso);
  pulso.add(new THREE.Mesh(new THREE.SphereGeometry(0.1, 20, 14), new THREE.MeshBasicMaterial({ color: new THREE.Color('#d9ffe8').multiplyScalar(2.2), toneMapped: false })));
  const pulsoHalo = new THREE.Sprite(new THREE.SpriteMaterial({ map: brillo, color: '#2fd27a', transparent: true, blending: THREE.AdditiveBlending, depthWrite: false }));
  pulsoHalo.scale.setScalar(1.4); pulso.add(pulsoHalo);
  const estela = [...Array(16)].map((_, i) => {
    const s = new THREE.Sprite(new THREE.SpriteMaterial({ map: brillo, color: '#2fd27a', transparent: true, opacity: 0, blending: THREE.AdditiveBlending, depthWrite: false }));
    s.scale.setScalar(0.8 - i * 0.04); escena.add(s); return s;
  });
  const ruta = new THREE.CubicBezierCurve3(gym.torno.clone(), V(0.9, 4.6, -0.8), V(3.9, 5.0, 3.8), V(2.9, 2.6, 5.6));

  // Posprocesado: bloom suave en las luces (solo escritorio)
  let composer = null, bloom = null;
  if (!esMovil) {
    composer = new EffectComposer(renderer);
    composer.addPass(new RenderPass(escena, camara));
    bloom = new UnrealBloomPass(new THREE.Vector2(innerWidth, innerHeight), 0.6, 0.35, 1.05);
    composer.addPass(bloom);
    composer.addPass(new OutputPass());
  }
  onProgreso(0.7);

  // ---- Recorrido de la cámara: [story, posición, punto al que mira] ----
  const toma = [
    [0.00, [0.6, 1.7, 24.5], [0, 2.4, 0]],
    [0.50, [2.4, 1.75, 12.5], [-0.4, 2.2, 0]],
    [1.00, [0.3, 1.7, 5.0], [0, 1.6, -3]],
    [1.35, [0.0, 1.95, -0.2], [0, 1.3, -6]],
    [1.70, [3.4, 2.8, -3.6], [-1.5, 0.9, -7]],
    [2.00, [-2.8, 3.3, -5.6], [0.8, 0.8, -5.2]],
    [2.40, [0.0, 15, 4.0], [0, 0.5, -5]],
    [2.80, [0.0, 4.2, 17.0], [0, 3.3, 4.6]],
    [3.00, [-4.8, 3.9, 14.6], [0, 3.3, 4.6]],
    [3.50, [0.0, 3.6, 15.4], [0, 3.3, 4.6]],
    [4.00, [4.8, 3.9, 14.6], [0, 3.3, 4.6]],
    [4.40, [-3.2, 3.2, 13.5], [1.0, 2.6, 1.5]],
    [5.00, [-1.2, 3.6, 15.5], [1.6, 2.9, 2.8]],
    [5.45, [10, 20, 30], [0, 1, -6]],
    [6.00, [16, 46, 30], [0, 0, -16]],
  ];
  const curvaPos = new THREE.CatmullRomCurve3(toma.map((k) => V(...k[1])), false, 'centripetal');
  const curvaMira = new THREE.CatmullRomCurve3(toma.map((k) => V(...k[2])), false, 'centripetal');
  const uDe = (S) => {
    if (S <= toma[0][0]) return 0;
    const n = toma.length;
    if (S >= toma[n - 1][0]) return 1;
    let i = 0; while (S > toma[i + 1][0]) i++;
    return (i + (S - toma[i][0]) / (toma[i + 1][0] - toma[i][0])) / (n - 1);
  };
  const semPos = [[0, [-2.9, 0.14, 1.7]], [2.3, [-2.9, 0.14, 1.7]], [2.75, [0, 0.14, 4.6]], [4.05, [0, 0.14, 4.6]], [4.35, [-2.9, 0.14, 1.7]]];
  const semEsc = [[0, 0.5], [2.3, 0.5], [2.75, 0.9], [4.05, 0.9], [4.35, 0.5]];
  const semRot = [[0, 0.3], [2.3, 0.3], [2.75, 0], [4.05, 0], [4.35, 0.3]];

  const act = { pos: V(...toma[0][1]), mira: V(...toma[0][2]), S: 0, luz: 1 };
  const obj = { pos: V(0, 0, 0), mira: V(0, 0, 0) };
  const raton = { x: 0, y: 0, sx: 0, sy: 0 };
  addEventListener('pointermove', (e) => { raton.x = e.clientX / innerWidth - 0.5; raton.y = e.clientY / innerHeight - 0.5; }, { passive: true });

  function redimensionar() {
    const w = innerWidth, h = innerHeight;
    renderer.setSize(w, h, false);
    if (composer) composer.setSize(w, h);
    camara.aspect = w / h;
    camara.fov = w < h ? 58 : 38;
    camara.updateProjectionMatrix();
  }
  addEventListener('resize', redimensionar);
  redimensionar();

  setInterval(() => calle.gyms.forEach((g) => { g.p = clamp(g.p + (Math.random() - 0.5) * 0.2, 0.12, 0.95); }), 2600);

  const fondo = new THREE.Color(), tmp = V(0, 0, 0);
  const salida = { hora: 18.25, aforo: 0.7, luz: 1, S: 0 };
  let lleno = 0.5;

  function pintar(S, dt, t) {
    const k = reducido ? 1 : 1 - Math.exp(-dt * 5);
    act.S = lerp(act.S, S, reducido ? 1 : 1 - Math.exp(-dt * 7));
    const s = act.S;

    const hora = horaDe(s), aforo = curva(hora);
    let luz = clamp((0.8 - aforo) / 0.15, 0, 2);
    if (s > 2.9) {
      luz = clave([[0, 2], [0.42, 2], [0.47, 1], [0.68, 1], [0.73, 0], [0.94, 0], [1.0, 2]], clamp(s - 3, 0, 1));
      if (s > 4) luz = 2;
    }
    act.luz = lerp(act.luz, luz, reducido ? 1 : 1 - Math.exp(-dt * 8));
    lleno = s < 2.9 ? clamp((aforo - 0.45) / 0.45) : 0;
    Object.assign(salida, { hora, aforo, luz: act.luz, S: s });

    // Ambiente
    fondo.copy(nocheRoja).lerp(nocheVerde, clamp(act.luz / 2));
    escena.background.copy(fondo); escena.fog.color.copy(fondo); hemi.groundColor.copy(fondo);
    escena.fog.near = lerp(26, 60, tramo(s, 5, 5.8)); escena.fog.far = lerp(90, 220, tramo(s, 5, 5.8));

    // Cámara
    curvaPos.getPoint(uDe(s), obj.pos); curvaMira.getPoint(uDe(s), obj.mira);
    if (camara.aspect < 0.8) {
      tmp.copy(obj.pos).sub(obj.mira);
      obj.pos.copy(obj.mira).addScaledVector(tmp, 1.25); obj.pos.y += 0.4;
    }
    act.pos.lerp(obj.pos, k); act.mira.lerp(obj.mira, k);
    raton.sx = lerp(raton.sx, raton.x, reducido ? 0 : 1 - Math.exp(-dt * 3));
    raton.sy = lerp(raton.sy, raton.y, reducido ? 0 : 1 - Math.exp(-dt * 3));
    const mecer = reducido ? 0 : Math.sin(t * 1.6) * 0.022 * (1 - tramo(s, 2.2, 2.4));
    camara.position.set(act.pos.x + raton.sx * 0.6, act.pos.y - raton.sy * 0.3 + mecer, act.pos.z);
    camara.lookAt(act.mira);
    gym.techo.visible = camara.position.y < ALTO + 0.2;

    // Semáforo mascota
    sem.grupo.position.set(...clave(semPos, s));
    sem.grupo.scale.setScalar(clave(semEsc, s));
    sem.grupo.rotation.y = clave(semRot, s) - raton.sx * 0.15 + (reducido ? 0 : Math.sin(t * 0.7) * 0.03);
    sem.actualizar(act.luz, t, 1 - tramo(s, 5.2, 5.4), reducido);

    // Gente
    gente.actualizar(t, dt, (g) => g.fija || lleno > g.umbral, reducido);
    let b = 0;
    for (const g of gente.gente) {                    // barra sobre los hombros del que hace sentadilla
      if (g.pose !== 'sentadilla') continue;
      const barra = gym.barras[b++]; if (!barra) break;
      g.h.pecho.getWorldPosition(barra.position); barra.position.y += 0.2; barra.position.z -= 0.06;
    }

    // Torno, pulso y móvil (capítulo 5)
    const p5 = clamp(s - 4);
    gym.brazosTorno.rotation.x = -tramo(p5, 0.3, 0.4) * (Math.PI * 2 / 3);
    gym.ledTorno.material.color.set(p5 > 0.3 && p5 < 0.45 ? '#ffffff' : '#2fd27a');
    const viaje = tramo(p5, 0.36, 0.72);
    const enRuta = p5 > 0.34 && p5 < 0.76 && s < 5;
    pulso.visible = enRuta;
    if (enRuta) { ruta.getPoint(viaje, pulso.position); pulsoHalo.scale.setScalar(1.3 + Math.sin(t * 9) * 0.2); }
    estela.forEach((e, i) => {
      const v = viaje - (i + 1) * 0.016;
      e.material.opacity = enRuta && v > 0 ? 0.55 * (1 - i / estela.length) : 0;
      if (v > 0) ruta.getPoint(clamp(v), e.position);
    });
    const mov = tramo(s, 4.15, 4.35) * (1 - tramo(s, 5.15, 5.4));
    movil.grupo.visible = mov > 0.002;
    movil.grupo.position.set(2.9, 2.6 - (1 - mov) * 0.6, 5.6);
    movil.grupo.scale.setScalar(Math.max(0.0001, mov * 1.3));
    movil.grupo.rotation.set(-0.04, -0.38 + Math.sin(t * 0.8) * 0.05 + raton.sx * 0.3, Math.sin(t * 0.6) * 0.03);
    const llego = tramo(p5, 0.7, 0.74);
    movil.pintar(21 + (llego > 0.5 ? 1 : 0), llego > 0.5 ? clamp(1 - (p5 - 0.72) / 0.12) : 0);

    // Barrio
    const barrio = tramo(s, 5.1, 5.7);
    calle.gyms.forEach((g) => {
      g.vis = lerp(g.vis, g.p, 1 - Math.exp(-dt * 1.5));
      const c = estadoDe(g.vis).color;
      g.tejado.material.color.set(c).multiplyScalar(1.15); g.tejado.material.opacity = barrio;
      g.haz.material.color.set(c); g.haz.material.opacity = 0.3 * barrio;
      g.haz.scale.y = 0.4 + g.vis * 0.9;
    });
    calle.ciudadMat.emissiveIntensity = lerp(0.6, 0.45, barrio);

    if (composer) {
      bloom.strength = lerp(0.6, 0.75, barrio);
      composer.render(dt);
    } else renderer.render(escena, camara);
    return salida;
  }

  async function preparar() {
    pintar(0, 0.016, 0);
    if (renderer.compileAsync) await renderer.compileAsync(escena, camara);
    onProgreso(1);
  }
  if (/[?&]fijo/.test(location.search)) window.__escena = { gente, act, get lleno() { return lleno; } };
  return { pintar, preparar, renderer };
}
