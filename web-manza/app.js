// AforoYa · one page (v2, Sprint 3)
// Una sola escena 3D fija detrás de la página. Cada sección (data-escena) es un
// fotograma clave: al deslizar se interpola la cámara, el semáforo, la gente,
// el barrio y el color de fondo. Todo en JavaScript sin frameworks.

import * as THREE from './vendor/three.module.min.js';
import { RoomEnvironment } from './vendor/RoomEnvironment.js';
import { RoundedBoxGeometry } from './vendor/RoundedBoxGeometry.js';

const reducido = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
const esMovil = () => window.innerWidth < 860;

// ---------------------------------------------------------------------------
// Utilidades
// ---------------------------------------------------------------------------
const clamp = (v, a, b) => Math.min(b, Math.max(a, v));
const lerp = (a, b, t) => a + (b - a) * t;
const suave = (t) => t * t * (3 - 2 * t);
const gauss = (x, m, s) => Math.exp(-((x - m) ** 2) / (2 * s * s));

function azar(semilla) {
  let s = semilla;
  return () => {
    s = (s * 16807) % 2147483647;
    return (s - 1) / 2147483646;
  };
}

// Estado del semáforo a partir de un porcentaje (0-1).
// Mismos umbrales, textos y colores que la app (mvp/app.js): <50 verde, <80 ámbar, resto rojo.
function estadoDe(p) {
  if (p < 0.5) return { luz: 2, nombre: 'verde', texto: 'Hay sitio', corto: 'Verde: hay sitio', colorTexto: '#14532d', color: '#3ddc84' };
  if (p < 0.8) return { luz: 1, nombre: 'ambar', texto: 'Se está llenando', corto: 'Ámbar: se está llenando', colorTexto: '#8a5a00', color: '#f5b82e' };
  return { luz: 0, nombre: 'rojo', texto: 'Lleno', corto: 'Rojo: lleno', colorTexto: '#b42318', color: '#f0544f' };
}

// ---------------------------------------------------------------------------
// Interacción de la página (funciona aunque no haya WebGL)
// ---------------------------------------------------------------------------
const interactivo = { luzSlider: 2, luzTorno: 2, llenoTorno: 0.3 };
let girarTorno = () => {}; // lo define la escena 3D (si hay WebGL)

// Barra con fondo al bajar
const barra = document.querySelector('.barra');
const portada = document.getElementById('inicio');
const alDesplazar = () => {
  const finPortada = portada.offsetTop + portada.offsetHeight - window.innerHeight;
  barra.classList.toggle('con-fondo', window.scrollY > finPortada - 40);
};
window.addEventListener('resize', alDesplazar);
window.addEventListener('scroll', alDesplazar, { passive: true });
alDesplazar();

// Portada fija: al deslizar pasa la tarde, sube el aforo y cambia el semáforo
const hero = { el: document.getElementById('inicio'), p: 0, pct: 0.22 };
const hLineas = hero.el.querySelectorAll('.linea');
const hHora = document.getElementById('h-hora');
const hPct = document.getElementById('h-pct');
const hBarra = document.getElementById('h-barra');
function pintarHero() {
  const recorrido = hero.el.offsetHeight - window.innerHeight;
  const p = clamp(-hero.el.getBoundingClientRect().top / recorrido, 0, 1);
  hero.p = p;
  hero.pct = 0.22 + 0.74 * suave(p);
  const est = estadoDe(hero.pct);
  if (hero.el.dataset.estado !== est.nombre) hero.el.dataset.estado = est.nombre;
  hero.el.classList.toggle('avanzada', p > 0.04);
  const min = 17 * 60 + 30 + Math.round(p * 90);
  hHora.textContent = `${Math.floor(min / 60)}:${String(min % 60).padStart(2, '0')}`;
  hPct.textContent = `${Math.round(hero.pct * 100)} %`;
  hBarra.style.transform = `scaleX(${p.toFixed(4)})`;
  if (!reducido) {
    // Cada palabra se desplaza a un lado distinto, como gente que se aparta
    hLineas.forEach((l, i) => {
      const dir = [1, -1, 1][i];
      l.style.transform = `translate3d(${(dir * p * (2 + i * 2.5) * (esMovil() ? 0.25 : 1)).toFixed(2)}vw, 0, 0)`;
    });
  }
}
window.addEventListener('scroll', pintarHero, { passive: true });
window.addEventListener('resize', pintarHero);
pintarHero();

// Apariciones al hacer scroll
const aAparecer = document.querySelectorAll(
  '.titular-m, .foto-equipo, .galeria, .dentro-grid, .seccion:not(.apertura) .entradilla, .giro-previo, .titular-giro, .leyenda, .widget, .paso, .prueba, .linea-negocio, .privacidad, .movil, .formulario, .demo-vivo, .contador-ciudad, .titular-final, .fuente'
);
aAparecer.forEach((el) => {
  el.classList.add('aparece');
  const hermanos = el.parentElement ? [...el.parentElement.children].filter((h) => h.classList.contains('paso') || h.classList.contains('linea-negocio')) : [];
  const i = hermanos.indexOf(el);
  if (i > 0) el.style.transitionDelay = `${i * 90}ms`;
});
const obsAparece = new IntersectionObserver(
  (entradas) => entradas.forEach((e) => {
    if (e.isIntersecting) {
      e.target.classList.add('visible');
      obsAparece.unobserve(e.target);
    }
  }),
  { rootMargin: '0px 0px -12% 0px' }
);
aAparecer.forEach((el) => obsAparece.observe(el));

// Cifras que cuentan hacia arriba
const obsCifras = new IntersectionObserver(
  (entradas) => entradas.forEach((e) => {
    if (!e.isIntersecting) return;
    const caja = e.target;
    obsCifras.unobserve(caja);
    caja.classList.add('visible');
    const n = caja.querySelector('.n');
    const fin = Number(caja.dataset.valor);
    if (reducido) { n.textContent = fin; return; }
    const t0 = performance.now();
    const dur = 1300;
    const paso = (t) => {
      const k = clamp((t - t0) / dur, 0, 1);
      n.textContent = Math.round(fin * (1 - Math.pow(1 - k, 4)));
      if (k < 1) requestAnimationFrame(paso);
    };
    requestAnimationFrame(paso);
  }),
  { threshold: 0.55 }
);
document.querySelectorAll('.cifra').forEach((c) => obsCifras.observe(c));

// Widget con la hora del día: mismos datos que la app (Forma Lavapiés, 60 plazas)
// Ocupación media (%) de 6:00 a 23:30, cada media hora (copiado de mvp/app.js)
const PERFIL = [8, 14, 26, 34, 40, 38, 32, 28, 24, 22, 20, 20, 22, 26, 30, 34, 36, 32,
  28, 30, 38, 48, 60, 72, 80, 86, 92, 88, 64, 35, 30, 22, 14, 8, 4, 2];
const ZONAS = [
  ['Pecho', 0.98], ['Espalda', 0.38], ['Pierna', 1.03], ['Hombro', 0.66],
  ['Bíceps', 0.74], ['Tríceps', 0.6], ['Core', 0.45], ['Cardio', 0.5],
];
const AFORO_GYM = 60;
// Horario de Forma Lavapiés: 7:00–23:30. Fuera de horario no hay nadie y al abrir/cerrar
// el aforo sube/baja en rampa de media hora (como ocupacion() de la app)
const ABRE = 7 * 60;
const CIERRA = 23 * 60 + 30;
const abierto = (min) => min >= ABRE && min < CIERRA;
const ocupacion = (min) => {
  if (!abierto(min)) return 0;
  const t = clamp((min - 360) / 30, 0, PERFIL.length - 1);
  const i = Math.min(Math.floor(t), PERFIL.length - 2);
  const rampa = Math.min(1, (min - ABRE) / 30, (CIERRA - min) / 30);
  return Math.round((PERFIL[i] + (PERFIL[i + 1] - PERFIL[i]) * (t - i)) * rampa);
};
const formatoHora = (min) => `${Math.floor(min / 60)}:${String(Math.round(min % 60)).padStart(2, '0')}`;
// Primera media hora en verde a partir de "min" (igual que mejorHora() de la app)
function mejorHora(min) {
  for (let m = Math.ceil(min / 30) * 30; m <= Math.min(23 * 60, CIERRA - 30); m += 30) {
    if (!abierto(m)) continue;
    const p = ocupacion(m);
    if (p < 50) return { min: m, pct: p };
  }
  return null;
}

const hora = document.getElementById('hora');
const horaTxt = document.getElementById('hora-txt');
const wPct = document.getElementById('w-pct');
const wEstado = document.getElementById('w-estado');
const wPersonas = document.getElementById('w-personas');
const wMejor = document.getElementById('w-mejor');
const wZonas = document.getElementById('w-zonas');
const wAviso = document.getElementById('w-aviso');
const wAvisoTxt = document.getElementById('w-aviso-txt');
const widget = document.querySelector('.widget');
const barras = document.getElementById('barras');
const leyenda = document.querySelectorAll('.leyenda li');
for (let h = 6; h < 24; h++) {
  const b = document.createElement('span');
  b.style.height = `${Math.max(6, ocupacion(h * 60 + 30))}%`;
  b.dataset.h = h;
  barras.appendChild(b);
}
wZonas.innerHTML = ZONAS.map(([n]) => `<div class="zona"><div class="zona-fila"><span>${n}</span><span></span></div><div class="zona-pista"><div class="zona-relleno"></div></div></div>`).join('');
const zonasEls = [...wZonas.children];

let aviso = null; // { min } cuando se ha pedido "Avísame"
function pintarHora() {
  const min = Math.round(Number(hora.value) * 60);
  const pct = ocupacion(min);
  const est = estadoDe(pct / 100);
  const hh = Math.floor(min / 60);
  horaTxt.textContent = formatoHora(min).padStart(5, '0');
  hora.setAttribute('aria-valuetext', `${horaTxt.textContent}, ${pct} % de aforo, ${est.texto}`);
  wPct.textContent = pct;
  wPersonas.textContent = Math.round((pct / 100) * AFORO_GYM);
  const cerrado = !abierto(min);
  wEstado.textContent = cerrado ? `Cerrado · abre a las ${formatoHora(ABRE)}` : est.texto;
  widget.style.setProperty('--color', cerrado ? '#7d8a83' : est.color);
  widget.style.setProperty('--color-texto', cerrado ? '#5b6670' : est.colorTexto);
  barras.querySelectorAll('span').forEach((b) => b.classList.toggle('ahora', Number(b.dataset.h) === Math.min(hh, 23)));
  leyenda.forEach((li) => li.classList.toggle('activo', li.dataset.estado === est.nombre));
  interactivo.luzSlider = est.luz;

  // Zonas: cada una se llena en proporción al total (pesos de la app)
  zonasEls.forEach((el, i) => {
    const pz = clamp(Math.round(pct * ZONAS[i][1]), 0, 100);
    el.querySelector('.zona-fila span:last-child').textContent = `${pz} %`;
    const r = el.querySelector('.zona-relleno');
    r.style.setProperty('--v', Math.max(0.04, pz / 100));
    r.style.setProperty('--c', estadoDe(pz / 100).color);
  });

  // Mejor hora y botón "Avísame"
  const verde = est.nombre === 'verde' && !cerrado;
  const mejor = verde ? null : mejorHora(cerrado && min < ABRE ? ABRE : min);
  wMejor.textContent = cerrado ? `Horario de 7:00 a 23:30${mejor ? ` · mejor a las ${formatoHora(mejor.min)}` : ''}` : verde ? 'Ahora es buen momento' : mejor ? `Mejor a las ${formatoHora(mejor.min)} · ${mejor.pct} %` : 'Hoy ya no baja de ámbar';
  wMejor.classList.toggle('no-verde', !verde);
  if (aviso && verde) {
    // El aviso salta en cuanto el gimnasio pasa a verde
    mostrarNoti('Forma Lavapiés ya está en verde', `${pct} % de aforo · Es buen momento para ir`);
    aviso = null;
  }
  wAviso.disabled = !aviso && (!mejor || cerrado);
  wAviso.setAttribute('aria-pressed', String(!!aviso));
  wAvisoTxt.textContent = aviso ? `Te avisamos a las ${formatoHora(aviso.min)}` : mejor ? 'Avísame cuando esté en verde' : verde ? 'Ahora hay sitio' : 'Sin hueco en verde hoy';
}
hora.addEventListener('input', pintarHora);
wAviso.addEventListener('click', () => {
  if (aviso) { aviso = null; pintarHora(); return; }
  const mejor = mejorHora(Math.round(Number(hora.value) * 60));
  if (!mejor) return;
  aviso = { min: mejor.min };
  pintarHora();
});

// Notificación del móvil: entra desde arriba y se va sola a los 6 s
const noti = document.getElementById('noti');
let notiTimer;
function mostrarNoti(titulo, cuerpo) {
  document.getElementById('noti-titulo').textContent = titulo;
  document.getElementById('noti-cuerpo').textContent = cuerpo;
  noti.classList.add('visible');
  noti.removeAttribute('aria-hidden');
  noti.tabIndex = 0;
  clearTimeout(notiTimer);
  notiTimer = setTimeout(ocultarNoti, 6000);
}
function ocultarNoti() {
  noti.classList.remove('visible');
  noti.setAttribute('aria-hidden', 'true');
  noti.tabIndex = -1;
}
noti.addEventListener('click', () => {
  ocultarNoti();
  document.getElementById('app').scrollIntoView({ behavior: reducido ? 'auto' : 'smooth' });
});
pintarHora();

// Por dentro: máquinas libres y clases de hoy, a la hora del widget (datos de la app)
const MAQUINAS = [
  // [nombre, cuántas hay en Forma Lavapiés, grupos para los que sirve]
  ['Press de banca', 2, ['pecho', 'triceps']], ['Press inclinado', 1, ['pecho', 'hombro']],
  ['Contractora (pec deck)', 1, ['pecho']], ['Cruce de poleas', 1, ['pecho', 'triceps']],
  ['Jalón al pecho', 2, ['espalda', 'biceps']], ['Remo sentado', 1, ['espalda']],
  ['Prensa de piernas', 2, ['pierna']], ['Rack de sentadilla', 2, ['pierna', 'core']],
  ['Extensión de cuádriceps', 1, ['pierna']], ['Curl femoral', 1, ['pierna']],
  ['Press militar en máquina', 1, ['hombro', 'triceps']], ['Zona de mancuernas', 1, ['biceps', 'triceps', 'hombro', 'pecho']],
  ['Polea de tríceps', 2, ['triceps']], ['Banco de abdominales', 2, ['core']], ['Zona de esterillas', 1, ['core']],
  ['Cinta de correr', 8, ['cardio']], ['Bici estática', 6, ['cardio']], ['Elíptica', 2, ['cardio']],
];
const GRUPOS = [['pecho', 'Pecho'], ['espalda', 'Espalda'], ['pierna', 'Pierna'], ['hombro', 'Hombro'], ['biceps', 'Bíceps'], ['triceps', 'Tríceps'], ['core', 'Core'], ['cardio', 'Cardio']];
const PESO = Object.fromEntries(GRUPOS.map(([id], i) => [id, ZONAS[i][1]]));
// [clase, inicio, fin, sala, monitor, plazas, % habitual de lunes a domingo]
const CLASES = [
  ['Spinning', '8:00', '8:45', 'Sala ciclo', 'Laura', 20, [70, 64, 72, 60, 55, 0, 0]],
  ['Yoga', '10:00', '11:00', 'Sala 1', 'Marta', 16, [45, 50, 40, 52, 38, 60, 0]],
  ['Zumba', '18:00', '19:00', 'Sala 1', 'Carla', 25, [92, 84, 95, 88, 70, 0, 0]],
  ['Spinning', '19:30', '20:15', 'Sala ciclo', 'Iker', 20, [100, 96, 100, 94, 80, 0, 0]],
  ['Body pump', '20:30', '21:30', 'Sala 1', 'Rubén', 22, [78, 70, 82, 66, 48, 0, 0]],
];
const DIA = 1; // martes: la web enseña un día entre semana
const aMin = (t) => { const [h, m] = t.split(':').map(Number); return h * 60 + m; };
const dHora = document.getElementById('d-hora');
const dGrupos = document.getElementById('d-grupos');
const dMaquinas = document.getElementById('d-maquinas');
const dClases = document.getElementById('d-clases');
let grupoElegido = 'pecho';
const reservadas = new Set();
dGrupos.innerHTML = GRUPOS.map(([id, n]) => `<button class="chip" type="button" data-id="${id}" aria-pressed="${id === grupoElegido}">${n}</button>`).join('');
dGrupos.addEventListener('click', (e) => {
  const b = e.target.closest('.chip');
  if (!b) return;
  grupoElegido = b.dataset.id;
  dGrupos.querySelectorAll('.chip').forEach((c) => c.setAttribute('aria-pressed', String(c === b)));
  pintarDentro();
});
dClases.addEventListener('click', (e) => {
  const b = e.target.closest('[data-clase]');
  if (!b) return;
  const k = b.dataset.clase;
  if (reservadas.has(k)) reservadas.delete(k); else reservadas.add(k);
  pintarDentro();
});
function pintarDentro() {
  const min = Math.round(Number(hora.value) * 60);
  const total = ocupacion(min);
  dHora.textContent = formatoHora(min);
  // Máquinas: libres = las que hay menos las que ocupa la media de sus zonas (igual que la app)
  const lista = MAQUINAS.filter(([, , g]) => g.includes(grupoElegido));
  dMaquinas.innerHTML = lista.map(([nombre, n, grupos]) => {
    const p = Math.round(grupos.reduce((acc, g) => acc + clamp(total * PESO[g], 0, 100), 0) / grupos.length);
    const ocupadas = Math.min(n, Math.round((n * p) / 100));
    const libres = abierto(min) ? n - ocupadas : 0;
    const nivel = !abierto(min) ? 'cerrado' : libres === 0 ? 'rojo' : libres / n >= 0.5 ? 'verde' : 'ambar';
    const texto = !abierto(min) ? 'Cerrado' : libres === 0 ? (n === 1 ? 'Ocupada' : 'Todas ocupadas') : n === 1 ? 'Libre' : `${libres} de ${n} libres`;
    return `<li class="maquina" data-nivel="${nivel}"><span class="maquina-punto" aria-hidden="true"></span><span class="maquina-nombre">${nombre}</span><span class="maquina-estado">${texto}</span></li>`;
  }).join('');
  // Clases: se van llenando al acercarse la hora (apuntadosClase() de la app)
  dClases.innerHTML = CLASES.map(([nombre, ini, fin, sala, monitor, plazas, semana], i) => {
    const a = aMin(ini);
    const f = aMin(fin);
    const clave = String(i);
    const t = clamp(1 - (a - min) / 240, 0, 1);
    const mia = reservadas.has(clave);
    const apuntados = Math.min(plazas, Math.round(((plazas * semana[DIA]) / 100) * (0.45 + 0.55 * t)) + (mia ? 1 : 0));
    const quedan = plazas - apuntados;
    const pasada = min >= f;
    const enCurso = min >= a && min < f;
    const llena = apuntados / plazas;
    const est = pasada ? 'Terminada' : enCurso ? 'En curso' : mia ? 'Tienes plaza' : quedan > 0 ? `${quedan} plaza${quedan > 1 ? 's' : ''}` : 'Completa';
    const puede = !pasada && !enCurso && (mia || quedan > 0);
    return `<li class="clase${pasada ? ' pasada' : ''}" style="--c:${estadoDe(llena).color};--v:${Math.max(0.04, llena)}">
      <span class="clase-hora">${ini}<small>${fin}</small></span>
      <span class="clase-info"><b>${nombre}</b><span>${sala} · ${monitor}</span><span class="clase-barra" aria-hidden="true"><i></i></span></span>
      <span class="clase-lado"><span class="clase-plazas">${est}</span>${puede ? `<button class="clase-boton" type="button" data-clase="${clave}" aria-pressed="${mia}">${mia ? 'Cancelar' : 'Reservar'}</button>` : ''}</span>
    </li>`;
  }).join('');
}
hora.addEventListener('input', pintarDentro);
pintarDentro();

// "Eres el torno": cada pulsación gira el torno 3D, entra o sale alguien y cambia el semáforo
const AFORO_TORNO = 40;
let dentro = 12;
const mRelleno = document.getElementById('m-relleno');
const mCuenta = document.getElementById('m-cuenta');
const mEstado = document.getElementById('m-estado');
const mLat = document.getElementById('m-lat');
const bEntra = document.getElementById('b-entra');
const bSale = document.getElementById('b-sale');
const bPunta = document.getElementById('b-punta');
function pintarTorno(t0) {
  const p = dentro / AFORO_TORNO;
  const est = estadoDe(p);
  mRelleno.style.transform = `scaleX(${Math.max(0.02, p)})`;
  mRelleno.style.backgroundColor = est.color;
  mCuenta.textContent = dentro;
  mEstado.textContent = est.corto;
  bEntra.disabled = dentro >= AFORO_TORNO;
  bSale.disabled = dentro <= 0;
  interactivo.luzTorno = est.luz;
  interactivo.llenoTorno = p;
  if (t0) {
    requestAnimationFrame(() => {
      const ms = Math.max(1, Math.round(performance.now() - t0));
      mLat.textContent = `Semáforo actualizado en ${ms} ms`;
    });
  }
}
function entra() {
  if (dentro >= AFORO_TORNO) return false;
  dentro += 1;
  pintarTorno(performance.now());
  girarTorno(1);
  return true;
}
function sale() {
  if (dentro <= 0) return false;
  dentro -= 1;
  pintarTorno(performance.now());
  girarTorno(-1);
  return true;
}
bEntra.addEventListener('click', entra);
bSale.addEventListener('click', sale);

// Hora punta: entra una persona cada medio segundo hasta que el gimnasio se llena
let puntaTimer = null;
function pararPunta() {
  clearInterval(puntaTimer);
  puntaTimer = null;
  bPunta.setAttribute('aria-pressed', 'false');
  bPunta.textContent = 'Simula la hora punta';
}
bPunta.addEventListener('click', () => {
  if (puntaTimer) { pararPunta(); return; }
  bPunta.setAttribute('aria-pressed', 'true');
  bPunta.textContent = 'Parar la hora punta';
  puntaTimer = setInterval(() => { if (!entra()) pararPunta(); }, 520);
});
pintarTorno();

// Vídeo: empieza en silencio al verse; el botón lo pone desde el principio con sonido
const video = document.getElementById('video');
// El vídeo pesa 19 MB: solo se empieza a cargar cuando falta poco para verlo
new IntersectionObserver((entradas, obs) => {
  if (entradas.some((e) => e.isIntersecting)) { video.preload = 'auto'; obs.disconnect(); }
}, { rootMargin: '100% 0px' }).observe(video);
const bSonido = document.getElementById('b-sonido');
let videoTocado = false;
new IntersectionObserver(
  (entradas) => entradas.forEach((e) => {
    if (e.isIntersecting) { if (!reducido && !videoTocado) video.play().catch(() => {}); }
    else video.pause();
  }),
  { threshold: 0.35 }
).observe(video);
video.addEventListener('play', () => { if (!video.muted) videoTocado = true; });
video.addEventListener('volumechange', () => { if (!video.muted) videoTocado = true; });
bSonido.addEventListener('click', () => {
  videoTocado = true;
  video.currentTime = 0;
  video.muted = false;
  video.volume = 1;
  video.play().catch(() => {});
});
const movil = document.querySelector('.anuncio .movil');
if (!reducido && window.matchMedia('(hover: hover) and (pointer: fine)').matches) {
  movil.addEventListener('pointermove', (e) => {
    const r = movil.getBoundingClientRect();
    const x = (e.clientX - r.left) / r.width - 0.5;
    const y = (e.clientY - r.top) / r.height - 0.5;
    movil.style.setProperty('--giro-y', `${-14 + x * 16}deg`);
    movil.style.setProperty('--giro-x', `${4 - y * 10}deg`);
  });
  movil.addEventListener('pointerleave', () => {
    movil.style.setProperty('--giro-y', '-14deg');
    movil.style.setProperty('--giro-x', '4deg');
  });
}

// App de los socios: copia local de la demo (app-demo/), se carga al acercarse
const appMarco = document.getElementById('app-mvp');
const appMovil = appMarco.parentElement;
new IntersectionObserver((entradas, obs) => {
  if (!entradas.some((e) => e.isIntersecting)) return;
  obs.disconnect();
  appMarco.src = appMarco.dataset.src;
}, { rootMargin: '80% 0px' }).observe(appMovil);
appMarco.addEventListener('error', () => appMovil.classList.add('sin-red'));

// Favicon: el semáforo de la pestaña se enciende del mismo color que el de la escena
const favicon = document.getElementById('favicon');
const FAVI = { rojo: ['%23f0544f', '%23333', '%23333'], ambar: ['%23333', '%23f5b82e', '%23333'], verde: ['%23333', '%23333', '%233ddc84'] };
function pintarFavicon(luz) {
  const [r, a, v] = FAVI[luz] || FAVI.verde;
  favicon.href = `data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 32 32'%3E%3Crect x='9' y='2' width='14' height='28' rx='5' fill='%230c0c0c'/%3E%3Ccircle cx='16' cy='9' r='3.4' fill='${r}'/%3E%3Ccircle cx='16' cy='16' r='3.4' fill='${a}'/%3E%3Ccircle cx='16' cy='23' r='3.4' fill='${v}'/%3E%3C/svg%3E`;
}

// Foto del equipo: si aún no está media/equipo.jpg, se ve un hueco que lo explica
const fotoEquipo = document.getElementById('foto-equipo');
const fotoImg = fotoEquipo.querySelector('img');
const sinFoto = () => fotoEquipo.classList.add('sin-foto');
fotoImg.addEventListener('error', sinFoto);
if (fotoImg.complete && fotoImg.naturalWidth === 0 && fotoImg.getAttribute('src')) sinFoto();

// Formulario (back-end simulado: se guarda solo en este navegador)
const form = document.getElementById('formulario');
const formMsg = document.getElementById('form-msg');
form.addEventListener('submit', (e) => {
  e.preventDefault();
  const gym = form.gimnasio.value.trim();
  const mail = form.email.value.trim();
  form.gimnasio.setAttribute('aria-invalid', String(!gym));
  const mailOk = /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(mail);
  form.email.setAttribute('aria-invalid', String(!mailOk));
  formMsg.className = 'form-msg';
  if (!gym) { formMsg.textContent = 'Falta el nombre del gimnasio.'; formMsg.classList.add('error'); form.gimnasio.focus(); return; }
  if (!mailOk) { formMsg.textContent = 'Revisa el email: debe tener la forma nombre@dominio.es.'; formMsg.classList.add('error'); form.email.focus(); return; }
  const lista = JSON.parse(localStorage.getItem('aforoya-demos') || '[]');
  lista.push({ gym, mail, tipo: form.tipo.value, fecha: new Date().toISOString() });
  localStorage.setItem('aforoya-demos', JSON.stringify(lista));
  formMsg.textContent = `Hecho, ${gym}. Esto es un prototipo: tu solicitud se ha guardado solo en este navegador.`;
  formMsg.classList.add('ok');
  form.reset();
});

// ---------------------------------------------------------------------------
// Escena 3D
// ---------------------------------------------------------------------------
const lienzo = document.getElementById('escena');
let renderer;
try {
  renderer = new THREE.WebGLRenderer({ canvas: lienzo, antialias: true, powerPreference: 'high-performance' });
} catch (err) {
  renderer = null;
}

let empujon = () => {};
let ultimaAccion = performance.now();

if (!renderer) {
  document.body.classList.add('sin-3d', 'listo');
  lienzo.remove();
} else {
  iniciar3D();
}

function iniciar3D() {
  renderer.setPixelRatio(Math.min(window.devicePixelRatio, esMovil() ? 1.5 : 2));
  renderer.setSize(window.innerWidth, window.innerHeight, false);
  renderer.outputColorSpace = THREE.SRGBColorSpace;
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.toneMappingExposure = 1.05;
  renderer.shadowMap.enabled = true;
  renderer.shadowMap.type = THREE.PCFSoftShadowMap;

  const escena = new THREE.Scene();
  const fondo = new THREE.Color('#14532d');
  escena.background = fondo;
  escena.fog = new THREE.Fog(fondo, 16, 46);

  const pmrem = new THREE.PMREMGenerator(renderer);
  escena.environment = pmrem.fromScene(new RoomEnvironment(), 0.04).texture;
  escena.environmentIntensity = 0.55;

  const camara = new THREE.PerspectiveCamera(34, window.innerWidth / window.innerHeight, 0.1, 120);
  camara.position.set(0, 3.2, 12);

  // Luces
  const hemi = new THREE.HemisphereLight('#f7f8f5', '#0f2a1c', 0.9);
  escena.add(hemi);
  const sol = new THREE.DirectionalLight('#fff3ea', 2.2);
  sol.position.set(-6, 12, 8);
  sol.castShadow = true;
  sol.shadow.mapSize.set(1024, 1024);
  sol.shadow.camera.left = -16; sol.shadow.camera.right = 16;
  sol.shadow.camera.top = 16; sol.shadow.camera.bottom = -16;
  sol.shadow.camera.far = 50;
  sol.shadow.bias = -0.0004;
  sol.shadow.radius = 6;
  escena.add(sol);

  // Suelo
  const sueloMat = new THREE.MeshStandardMaterial({ color: '#1b6a3a', roughness: 0.95 });
  const suelo = new THREE.Mesh(new THREE.PlaneGeometry(200, 200), sueloMat);
  suelo.rotation.x = -Math.PI / 2;
  suelo.receiveShadow = true;
  escena.add(suelo);

  // --- Semáforo -------------------------------------------------------------
  const semaforo = new THREE.Group();
  escena.add(semaforo);
  const plasticoNegro = new THREE.MeshPhysicalMaterial({ color: '#0d0d0f', roughness: 0.28, metalness: 0.0, clearcoat: 1, clearcoatRoughness: 0.12 });
  const cuerpo = new THREE.Mesh(new RoundedBoxGeometry(1.45, 3.6, 1.05, 6, 0.32), plasticoNegro);
  cuerpo.position.y = 3.35;
  cuerpo.castShadow = true;
  semaforo.add(cuerpo);
  const poste = new THREE.Mesh(new THREE.CylinderGeometry(0.12, 0.15, 1.6, 20), plasticoNegro);
  poste.position.y = 0.8;
  poste.castShadow = true;
  semaforo.add(poste);
  const base = new THREE.Mesh(new THREE.CylinderGeometry(0.5, 0.6, 0.12, 32), plasticoNegro);
  base.position.y = 0.06;
  base.receiveShadow = true;
  semaforo.add(base);

  const coloresLuz = [new THREE.Color('#f0544f'), new THREE.Color('#f5b82e'), new THREE.Color('#3ddc84')];
  const apagados = [new THREE.Color('#2a1213'), new THREE.Color('#2e2508'), new THREE.Color('#0c2416')];
  const lamparas = [];
  const brillos = [];
  const texBrillo = (() => {
    const c = document.createElement('canvas');
    c.width = c.height = 128;
    const g = c.getContext('2d');
    const r = g.createRadialGradient(64, 64, 0, 64, 64, 64);
    r.addColorStop(0, 'rgba(255,255,255,0.55)');
    r.addColorStop(0.3, 'rgba(255,255,255,0.28)');
    r.addColorStop(1, 'rgba(255,255,255,0)');
    g.fillStyle = r;
    g.fillRect(0, 0, 128, 128);
    const t = new THREE.CanvasTexture(c);
    t.colorSpace = THREE.SRGBColorSpace;
    return t;
  })();
  [1.1, 0, -1.1].forEach((y, i) => {
    const mat = new THREE.MeshPhysicalMaterial({ color: apagados[i], emissive: coloresLuz[i], emissiveIntensity: 0, roughness: 0.15, clearcoat: 1, transmission: 0 });
    const lampara = new THREE.Mesh(new THREE.SphereGeometry(0.4, 40, 24), mat);
    lampara.position.set(0, 3.35 + y, 0.36);
    lampara.scale.z = 0.7;
    semaforo.add(lampara);
    lamparas.push(lampara);
    const visera = new THREE.Mesh(new THREE.CylinderGeometry(0.5, 0.5, 0.42, 32, 1, true, -Math.PI / 2, Math.PI), plasticoNegro);
    visera.material = plasticoNegro.clone();
    visera.material.side = THREE.DoubleSide;
    visera.rotation.x = Math.PI / 2;
    visera.rotation.y = Math.PI;
    visera.position.set(0, 3.35 + y + 0.04, 0.62);
    visera.castShadow = true;
    semaforo.add(visera);
    const brillo = new THREE.Sprite(new THREE.SpriteMaterial({ map: texBrillo, color: coloresLuz[i], transparent: true, opacity: 0, blending: THREE.AdditiveBlending, depthWrite: false }));
    brillo.position.set(0, 3.35 + y, 0.75);
    brillo.scale.setScalar(2.6);
    semaforo.add(brillo);
    brillos.push(brillo);
  });
  const luzPuntual = new THREE.PointLight('#f0544f', 0, 14, 1.6);
  luzPuntual.position.set(0, 3.4, 1.6);
  semaforo.add(luzPuntual);

  // --- Torno de trípode -----------------------------------------------------
  // Cabina de acero con un rotor de tres brazos inclinado 45°. Cada entrada gira
  // el rotor 120° con un muelle (se puede interrumpir: si pulsas rápido, suma giros).
  const torno3d = new THREE.Group();
  torno3d.rotation.y = -0.5;
  escena.add(torno3d);
  const acero = new THREE.MeshStandardMaterial({ color: '#cfd6dc', metalness: 0.88, roughness: 0.26 });
  const cabina = new THREE.Mesh(new RoundedBoxGeometry(0.62, 1.12, 1.5, 4, 0.08), acero);
  cabina.position.y = 0.56;
  cabina.castShadow = true;
  cabina.receiveShadow = true;
  torno3d.add(cabina);
  const tapa = new THREE.Mesh(new RoundedBoxGeometry(0.66, 0.08, 1.54, 3, 0.03), plasticoNegro);
  tapa.position.y = 1.15;
  torno3d.add(tapa);
  // Lector y piloto: se encienden del color del semáforo
  const lector = new THREE.Mesh(new RoundedBoxGeometry(0.3, 0.05, 0.36, 2, 0.02), plasticoNegro);
  lector.position.set(0, 1.21, 0.42);
  torno3d.add(lector);
  const pilotoMat = new THREE.MeshStandardMaterial({ color: '#0c2416', emissive: new THREE.Color('#3ddc84'), emissiveIntensity: 1.6, roughness: 0.3 });
  const piloto = new THREE.Mesh(new THREE.BoxGeometry(0.2, 0.025, 0.05), pilotoMat);
  piloto.position.set(0, 1.245, 0.5);
  torno3d.add(piloto);
  const rotorEje = new THREE.Group();
  rotorEje.position.set(0.34, 0.98, 0.28);
  rotorEje.rotation.z = -Math.PI / 4; // eje inclinado hacia el paso
  torno3d.add(rotorEje);
  const buje = new THREE.Mesh(new THREE.CylinderGeometry(0.13, 0.15, 0.24, 28), acero);
  buje.castShadow = true;
  rotorEje.add(buje);
  const rotor = new THREE.Group();
  rotor.position.y = 0.1;
  rotorEje.add(rotor);
  const brazoGeo = new THREE.CylinderGeometry(0.034, 0.034, 0.82, 16);
  brazoGeo.rotateZ(-Math.PI / 2);
  brazoGeo.translate(0.41, 0, 0);
  for (let k = 0; k < 3; k++) {
    const brazo = new THREE.Mesh(brazoGeo, acero);
    brazo.rotation.y = (k * Math.PI * 2) / 3;
    brazo.castShadow = true;
    rotor.add(brazo);
  }
  const giro = { ang: 0, vel: 0, obj: 0 };

  // Gente que cruza el torno (se reutilizan 6 muñecos)
  const pasoMatV = new THREE.MeshStandardMaterial({ color: '#3ddc84', roughness: 0.55 });
  const pasoMatR = new THREE.MeshStandardMaterial({ color: '#f0544f', roughness: 0.55 });
  const pasantes = [];
  for (let i = 0; i < 6; i++) {
    const g = new THREE.Group();
    const c = new THREE.Mesh(cuerpoGeoBase(), pasoMatV);
    const h = new THREE.Mesh(new THREE.SphereGeometry(0.21, 24, 16), new THREE.MeshStandardMaterial({ color: '#e6b08a', roughness: 0.6 }));
    h.position.y = 0.52 + 0.275 + 0.24 + 0.2;
    c.castShadow = h.castShadow = true;
    g.add(c, h);
    g.visible = false;
    torno3d.add(g);
    pasantes.push({ g, c, t: 1, dir: 1 });
  }
  function cuerpoGeoBase() {
    const geo = new THREE.CapsuleGeometry(0.24, 0.55, 6, 14);
    geo.translate(0, 0.52, 0);
    return geo;
  }

  // --- Gente (muñecos de plastilina, como en el anuncio) -------------------
  const N = esMovil() ? 34 : 56;
  const rnd = azar(7);
  const cuerpoGeo = new THREE.CapsuleGeometry(0.24, 0.55, 6, 14);
  cuerpoGeo.translate(0, 0.52, 0);
  const cabezaGeo = new THREE.SphereGeometry(0.21, 24, 16);
  const matCuerpo = new THREE.MeshStandardMaterial({ roughness: 0.55 });
  const matCabeza = new THREE.MeshStandardMaterial({ color: '#e6b08a', roughness: 0.6 });
  const cuerpos = new THREE.InstancedMesh(cuerpoGeo, matCuerpo, N);
  const cabezas = new THREE.InstancedMesh(cabezaGeo, matCabeza, N);
  cuerpos.castShadow = cabezas.castShadow = true;
  cuerpos.receiveShadow = true;
  escena.add(cuerpos, cabezas);
  const rojos = ['#f0544f', '#b42318', '#c7363b', '#8f1d1f', '#d9575b'].map((c) => new THREE.Color(c));
  const verdes = ['#3ddc84', '#14532d', '#f7f8f5', '#9fd9b4', '#1f8f52'].map((c) => new THREE.Color(c));
  const gente = [];
  for (let i = 0; i < N; i++) {
    // Cola: amontonados alrededor del semáforo
    let ax, az;
    do {
      const ang = rnd() * Math.PI * 2;
      const rad = 1.4 + Math.sqrt(rnd()) * 4.6;
      ax = Math.cos(ang) * rad * 1.25;
      az = Math.sin(ang) * rad * 0.8 - 0.6;
    } while (Math.hypot(ax, az + 0.6) < 1.3);
    // Reparto: espaciados por todo el suelo
    const col = i % 8;
    const fila = Math.floor(i / 8);
    const bx = (col - 3.5) * 3.4 + (rnd() - 0.5) * 1.2;
    const bz = -fila * 2.6 + 1.5 + (rnd() - 0.5) * 1.0;
    gente.push({
      a: new THREE.Vector3(ax, 0, az),
      b: new THREE.Vector3(bx, 0, bz),
      retraso: rnd() * 0.35,
      fase: rnd() * Math.PI * 2,
      escala: 0.9 + rnd() * 0.25,
      rojo: rojos[i % rojos.length],
      verde: verdes[i % verdes.length],
      rango: i / N,
    });
  }
  const tmp = new THREE.Object3D();
  const tmpColor = new THREE.Color();

  // --- Barrio de gimnasios (bloques blancos, como en el anuncio) ------------
  const barrio = new THREE.Group();
  escena.add(barrio);
  const COLS = esMovil() ? 9 : 14;
  const FILAS = esMovil() ? 9 : 10;
  const bloqueGeo = new RoundedBoxGeometry(1, 1, 1, 3, 0.12);
  bloqueGeo.translate(0, 0.5, 0);
  const bloques = new THREE.InstancedMesh(bloqueGeo, new THREE.MeshStandardMaterial({ color: '#f7f8f5', roughness: 0.7 }), COLS * FILAS);
  bloques.castShadow = bloques.receiveShadow = true;
  barrio.add(bloques);
  const datosBloques = [];
  const rb = azar(42);
  const nombresGym = ['Forma Lavapiés', 'Barrio Fit', 'Pulso Gym', 'Nave 21', 'Gimnasio Chamberí', 'Gimnasio Centro', 'Box Malasaña', 'Energy Retiro', 'Forma Tetuán', 'Pulso Salamanca', 'Núcleo Latina', 'Vértice Moncloa'];
  const gyms = [];
  for (let f = 0; f < FILAS; f++) {
    for (let c = 0; c < COLS; c++) {
      const x = (c - (COLS - 1) / 2) * 1.55;
      const z = (f - (FILAS - 1) / 2) * 1.55;
      const h = 0.35 + rb() * 1.1;
      datosBloques.push({ x, z, h, retraso: Math.hypot(x, z) / 18 + rb() * 0.12 });
      if (gyms.length < nombresGym.length && rb() < 0.12) gyms.push({ x, z });
    }
  }
  while (gyms.length < nombresGym.length) {
    const d = datosBloques[Math.floor(rb() * datosBloques.length)];
    if (!gyms.some((g) => g.x === d.x && g.z === d.z)) gyms.push({ x: d.x, z: d.z });
  }
  const gymGeo = new RoundedBoxGeometry(1.15, 1, 1.15, 3, 0.14);
  gymGeo.translate(0, 0.5, 0);
  const gymMesh = new THREE.InstancedMesh(gymGeo, new THREE.MeshPhysicalMaterial({ roughness: 0.35, clearcoat: 0.6 }), gyms.length);
  gymMesh.castShadow = true;
  barrio.add(gymMesh);
  const hazGeo = new THREE.CylinderGeometry(0.25, 0.7, 6, 24, 1, true);
  hazGeo.translate(0, 3, 0);
  const haces = [];
  gyms.forEach((g, i) => {
    g.nombre = nombresGym[i];
    g.cap = 120 + Math.round(rb() * 160);
    g.p = 0.2 + rb() * 0.75;
    g.objetivo = g.p;
    g.vis = g.p;
    const haz = new THREE.Mesh(hazGeo, new THREE.MeshBasicMaterial({ color: '#ffffff', transparent: true, opacity: 0, blending: THREE.AdditiveBlending, depthWrite: false, side: THREE.DoubleSide }));
    haz.position.set(g.x, 0, g.z);
    barrio.add(haz);
    haces.push(haz);
  });
  const cTotal = document.getElementById('c-total');

  // --- Fotogramas clave por sección -----------------------------------------
  const C = (h) => new THREE.Color(h);
  const claves = {
    cola:      { cam: [0, 3.0, 12.5], mira: [0, 2.7, 0], lx: 2.7, ly: 0, luz: 0, mezcla: 0, apretar: 0, gente: 1, barrio: 0, fondo: C('#0f2a1c'), suelo: C('#123a24'), velo: 'izq' },
    agobio:    { cam: [-1.5, 7.5, 10.5], mira: [1.2, 1.2, 0], lx: 4.4, ly: 0, luz: 0, mezcla: 0, apretar: 1, gente: 1, barrio: 0, fondo: C('#0b1f15'), suelo: C('#0f2a1c'), velo: 'izq' },
    giro:      { cam: [0, 3.2, 11.5], mira: [0, 2.9, 0], lx: 0, ly: 0, luz: 2, mezcla: 1, apretar: 0, gente: 1, barrio: 0, fondo: C('#14532d'), suelo: C('#1b6a3a'), velo: 'centro' },
    semaforo:  { cam: [0, 3.0, 11], mira: [0, 2.9, 0], lx: 3.1, ly: 0, luz: 'slider', mezcla: 1, apretar: 0, gente: 0.7, barrio: 0, fondo: C('#12482a'), suelo: C('#175c35'), velo: 'off' },
    torno:     { cam: [1, 4.0, 12], mira: [1.5, 2.6, 0], lx: 6.2, ly: -0.6, luz: 'torno', mezcla: 1, apretar: 0, gente: 0.7, barrio: 0, fondo: C('#0f3d24'), suelo: C('#134a2c'), velo: 'izq' },
    tornoVivo: { cam: [1.4, 4.2, 13.5], mira: [1.7, 2.9, 0], lx: 4.6, atras: 1, ly: 0, luz: 'torno', mezcla: 1, apretar: 0, gente: 1, barrio: 0, torno: 1, cuantos: 'torno', fondo: C('#0f3d24'), suelo: C('#134a2c'), velo: 'izq' },
    ciudad:    { cam: [11, 13, 16], mira: [1.5, 0, 0], lx: 0, ly: -9, luz: 2, mezcla: 1, apretar: 0, gente: 0, barrio: 1, fondo: C('#14532d'), suelo: C('#1b6a3a'), velo: 'izq' },
    dentro:    { cam: [0, 9, 14], mira: [0, 0.6, -2], lx: 6.5, ly: -9, luz: 2, mezcla: 1, apretar: 0, gente: 1, barrio: 0, fondo: C('#0f2a1c'), suelo: C('#14532d'), velo: 'fuerte' },
    app:       { cam: [0, 3.4, 13], mira: [0, 2.8, 0], lx: -3.5, ly: -9, luz: 2, mezcla: 1, apretar: 0, gente: 0.6, cuantos: 0.3, barrio: 0, fondo: C('#0f3d24'), suelo: C('#134a2c'), velo: 'izq' },
    equipo:    { cam: [0, 5.5, 16], mira: [0, 1.2, 0], lx: 0, ly: -9, luz: 2, mezcla: 1, apretar: 0, gente: 1, barrio: 0, fondo: C('#12482a'), suelo: C('#175c35'), velo: 'centro' },
    negocio:   { cam: [2, 24, 10], mira: [0, 0, -1], lx: 0, ly: -9, luz: 2, mezcla: 1, apretar: 0, gente: 0, barrio: 1, fondo: C('#0f2a1c'), suelo: C('#14532d'), velo: 'fuerte' },
    anuncio:   { cam: [0, 3.4, 13], mira: [0, 2.8, 0], lx: 1.3, ly: -9, luz: 2, mezcla: 1, apretar: 0, gente: 0.6, barrio: 0, fondo: C('#11452a'), suelo: C('#155232'), velo: 'izq' },
    final:     { cam: [0, 2.6, 15], mira: [0, 3.4, 0], lx: 7.6, ly: -0.4, luz: 2, mezcla: 1, apretar: 0, gente: 1, barrio: 0, fondo: C('#14532d'), suelo: C('#1b6a3a'), velo: 'centro' },
  };
  const secciones = [...document.querySelectorAll('[data-escena]')];

  // Valores actuales (se suavizan hacia el objetivo en cada fotograma)
  const actual = {
    cam: new THREE.Vector3(0, 3.0, 12.5), mira: new THREE.Vector3(0, 2.7, 0),
    lx: 2.7, ly: 0, luz: 2, mezcla: 0, apretar: 0, gente: 1, barrio: 0, cuantos: 0.25, giro: 0, torno: 0, atras: 0,
    fondo: new THREE.Color('#14532d'), suelo: new THREE.Color('#1b6a3a'),
  };
  const fondoVacio = new THREE.Color('#14532d');
  const sueloVacio = new THREE.Color('#1b6a3a');
  const objetivo = { cam: new THREE.Vector3(), mira: new THREE.Vector3(), fondo: new THREE.Color(), suelo: new THREE.Color() };

  function resolverLuz(v) {
    if (v === 'slider') return interactivo.luzSlider;
    if (v === 'torno') return interactivo.luzTorno;
    return v;
  }
  function ajustarMovil(k) {
    // En móvil el texto ocupa todo el ancho: el semáforo va al centro y más atrás
    if (!esMovil()) return k;
    return { ...k, lx: Math.abs(k.lx) > 1 ? 0 : k.lx, ly: k.ly - 0.8, cam: [k.cam[0] * 0.6, k.cam[1] + 0.6, k.cam[2] + 5] };
  }

  let veloActual = '';
  function calcularObjetivo() {
    const centro = window.scrollY + window.innerHeight / 2;
    let i = 0;
    const centros = secciones.map((s) => ('fija' in s.dataset ? s.offsetTop + s.offsetHeight - window.innerHeight / 2 : s.offsetTop + s.offsetHeight / 2));
    while (i < centros.length - 1 && centros[i + 1] <= centro) i++;
    const j = Math.min(i + 1, centros.length - 1);
    let t = j === i ? 0 : clamp((centro - centros[i]) / (centros[j] - centros[i]), 0, 1);
    if (centro < centros[0]) t = 0;
    t = suave(t);
    const A = ajustarMovil(claves[secciones[i].dataset.escena]);
    const B = ajustarMovil(claves[secciones[j].dataset.escena]);
    objetivo.cam.set(lerp(A.cam[0], B.cam[0], t), lerp(A.cam[1], B.cam[1], t), lerp(A.cam[2], B.cam[2], t));
    objetivo.mira.set(lerp(A.mira[0], B.mira[0], t), lerp(A.mira[1], B.mira[1], t), lerp(A.mira[2], B.mira[2], t));
    for (const k of ['lx', 'ly', 'mezcla', 'apretar', 'gente', 'barrio']) objetivo[k] = lerp(A[k], B[k], t);
    objetivo.luz = lerp(resolverLuz(A.luz), resolverLuz(B.luz), t);
    objetivo.torno = lerp(A.torno || 0, B.torno || 0, t);
    objetivo.atras = lerp(A.atras || 0, B.atras || 0, t);
    objetivo.fondo.copy(A.fondo).lerp(B.fondo, t);
    objetivo.suelo.copy(A.suelo).lerp(B.suelo, t);
    // Portada: mientras está fija, el scroll es la tarde que pasa (ver pintarHero)
    // En "eres el torno" se ve tanta gente como haya dentro
    const cuantosDe = (k) => (k.cuantos === 'torno' ? 0.12 + interactivo.llenoTorno * 0.88 : typeof k.cuantos === 'number' ? k.cuantos : 1);
    objetivo.cuantos = lerp(cuantosDe(A), cuantosDe(B), t);
    objetivo.giro = Math.sin(suave(hero.p) * Math.PI * 2) * 0.45;
    if (i === 0) {
      const h = 1 - t;
      const lleno = suave(hero.p);
      objetivo.luz = lerp(objetivo.luz, estadoDe(hero.pct).luz, h);
      objetivo.cuantos = lerp(1, 0.22 + 0.78 * lleno, h);
      objetivo.apretar = lerp(objetivo.apretar, lleno * 0.8, h);
      objetivo.cam.x += Math.sin(lleno * Math.PI) * -2.6 * h;
      objetivo.cam.y += lleno * 1.2 * h;
      objetivo.cam.z -= lleno * 1.6 * h;
      objetivo.fondo.lerp(fondoVacio, (1 - lleno) * h);
      objetivo.suelo.lerp(sueloVacio, (1 - lleno) * h);
    }
    const velo = t < 0.5 ? A.velo : B.velo;
    if (velo !== veloActual) {
      document.body.classList.remove('velo-centro', 'velo-off', 'velo-fuerte');
      if (velo === 'centro') document.body.classList.add('velo-centro');
      if (velo === 'fuerte') document.body.classList.add('velo-fuerte');
      if (velo === 'off' && !esMovil()) document.body.classList.add('velo-off');
      veloActual = velo;
    }
  }

  // Ratón: pequeño paralaje con muelle
  const raton = { x: 0, y: 0, sx: 0, sy: 0 };
  // Si nadie toca nada en un rato, la escena se pinta a medio ritmo (ahorra batería)
  ['scroll', 'pointermove', 'pointerdown', 'keydown', 'input'].forEach((ev) => window.addEventListener(ev, () => { ultimaAccion = performance.now(); }, { passive: true }));
  window.addEventListener('pointermove', (e) => {
    raton.x = e.clientX / window.innerWidth - 0.5;
    raton.y = e.clientY / window.innerHeight - 0.5;
    puntero.x = (e.clientX / window.innerWidth) * 2 - 1;
    puntero.y = -(e.clientY / window.innerHeight) * 2 + 1;
    punteroPx.x = e.clientX;
    punteroPx.y = e.clientY;
  }, { passive: true });

  // Empujón al semáforo cuando alguien "entra" por el torno
  let sacudida = 0;
  empujon = () => { if (!reducido) sacudida = 1; };
  girarTorno = (dir) => {
    giro.obj += dir * (Math.PI * 2) / 3;
    if (!reducido) sacudida = Math.max(sacudida, 0.55);
    const libre = pasantes.find((q) => q.t >= 1) || pasantes[0];
    libre.t = 0;
    libre.dir = dir;
    libre.c.material = interactivo.llenoTorno >= 0.8 ? pasoMatR : pasoMatV;
    ultimaAccion = performance.now();
  };

  // Etiquetas al pasar sobre un gimnasio
  const rayo = new THREE.Raycaster();
  const puntero = new THREE.Vector2(9, 9);
  const punteroPx = { x: 0, y: 0 };
  const etiqueta = document.getElementById('etiqueta');
  let gymSeñalado = -1;
  lienzo.style.pointerEvents = 'none';
  // El lienzo está detrás del texto: escuchamos en la sección y lanzamos el rayo
  const secCiudad = document.getElementById('ciudad');
  secCiudad.addEventListener('click', (e) => {
    puntero.x = (e.clientX / window.innerWidth) * 2 - 1;
    puntero.y = -(e.clientY / window.innerHeight) * 2 + 1;
    punteroPx.x = e.clientX;
    punteroPx.y = e.clientY;
  });

  function actualizarEtiqueta() {
    if (actual.barrio < 0.9) {
      if (gymSeñalado !== -1) { etiqueta.classList.remove('visible'); gymSeñalado = -1; }
      return;
    }
    rayo.setFromCamera(puntero, camara);
    const golpe = rayo.intersectObject(gymMesh, false)[0];
    const id = golpe ? golpe.instanceId : -1;
    if (id !== gymSeñalado) {
      gymSeñalado = id;
      if (id >= 0) {
        etiqueta.hidden = false;
        requestAnimationFrame(() => etiqueta.classList.add('visible'));
      } else {
        etiqueta.classList.remove('visible');
      }
    }
    if (id >= 0) {
      const g = gyms[id];
      const est = estadoDe(g.vis);
      etiqueta.innerHTML = `<i style="background:${est.color}"></i>${g.nombre} · ${Math.round(g.vis * 100)} %`;
      etiqueta.style.left = `${punteroPx.x}px`;
      etiqueta.style.top = `${punteroPx.y}px`;
    }
  }

  // Datos simulados del barrio: cambian un poco cada pocos segundos
  setInterval(() => {
    gyms.forEach((g) => { g.objetivo = clamp(g.objetivo + (Math.random() - 0.5) * 0.16, 0.12, 0.96); });
  }, 2600);

  // Redimensionar
  function alRedimensionar() {
    const w = window.innerWidth;
    const h = window.innerHeight;
    renderer.setSize(w, h, false);
    camara.aspect = w / h;
    camara.fov = w < h ? 46 : 34;
    camara.updateProjectionMatrix();
  }
  window.addEventListener('resize', alRedimensionar);
  alRedimensionar();

  // --- Bucle ----------------------------------------------------------------
  const reloj = new THREE.Clock();
  let saltarFotograma = false;
  const colorLuz = new THREE.Color();
  let primerFotograma = true;

  function fotograma() {
    const quieto = performance.now() - ultimaAccion > 6000 && pasantes.every((q) => q.t >= 1) && Math.abs(giro.vel) < 0.01;
    saltarFotograma = quieto && !saltarFotograma;
    if (saltarFotograma) { requestAnimationFrame(fotograma); return; }
    const dt = Math.min(reloj.getDelta(), quieto ? 0.1 : 0.05);
    const t = reloj.elapsedTime;
    calcularObjetivo();

    const k = reducido ? 1 : 1 - Math.exp(-dt * 4.2);
    const kLuz = reducido ? 1 : 1 - Math.exp(-dt * 6);
    actual.cam.lerp(objetivo.cam, k);
    actual.mira.lerp(objetivo.mira, k);
    for (const key of ['lx', 'ly', 'mezcla', 'apretar', 'gente', 'barrio', 'cuantos', 'giro', 'torno', 'atras']) actual[key] = lerp(actual[key], objetivo[key], k);
    actual.luz = lerp(actual.luz, objetivo.luz, kLuz);
    actual.fondo.lerp(objetivo.fondo, k);
    actual.suelo.lerp(objetivo.suelo, k);
    raton.sx = lerp(raton.sx, raton.x, reducido ? 0 : 1 - Math.exp(-dt * 3));
    raton.sy = lerp(raton.sy, raton.y, reducido ? 0 : 1 - Math.exp(-dt * 3));

    // Fondo, niebla y suelo
    escena.background.copy(actual.fondo);
    escena.fog.color.copy(actual.fondo);
    sueloMat.color.copy(actual.suelo);
    hemi.groundColor.copy(actual.fondo);

    // Cámara
    camara.position.set(actual.cam.x + raton.sx * 1.4, actual.cam.y - raton.sy * 0.7, actual.cam.z);
    camara.lookAt(actual.mira);

    // Semáforo
    sacudida = Math.max(0, sacudida - dt * 2.5);
    semaforo.position.set(actual.lx, actual.ly, 0);
    semaforo.rotation.y = actual.giro - raton.sx * 0.35 + Math.sin(t * 0.6) * 0.04 + Math.sin(t * 40) * 0.05 * sacudida;
    semaforo.rotation.z = Math.sin(t * 34) * 0.02 * sacudida;
    let intensMax = 0;
    lamparas.forEach((l, i) => {
      // índice de luz: 0 rojo (arriba), 1 ámbar, 2 verde (abajo)
      const on = clamp(1 - Math.abs(actual.luz - i) * 1.6, 0, 1);
      l.material.emissiveIntensity = on * 0.9;
      l.material.color.copy(apagados[i]).lerp(coloresLuz[i], on * 0.55);
      brillos[i].material.opacity = on * 0.85;
      brillos[i].scale.setScalar(2.2 + on * 0.8 + Math.sin(t * 2.2) * 0.08 * on);
      intensMax = Math.max(intensMax, on);
    });
    const li = clamp(actual.luz, 0, 2);
    if (li <= 1) colorLuz.copy(coloresLuz[0]).lerp(coloresLuz[1], li);
    else colorLuz.copy(coloresLuz[1]).lerp(coloresLuz[2], li - 1);
    luzPuntual.color.copy(colorLuz);
    luzPuntual.intensity = 22 * intensMax;
    const luzRedondeada = Math.round(actual.luz);
    const nombreLuz = ['rojo', 'ambar', 'verde'][luzRedondeada];
    if (document.body.dataset.luz !== nombreLuz) { document.body.dataset.luz = nombreLuz; pintarFavicon(nombreLuz); }

    // Torno: aparece con su sección, gira con muelle y deja pasar a la gente
    const tv = actual.torno;
    torno3d.visible = tv > 0.01;
    if (torno3d.visible) {
      torno3d.position.set(actual.lx - 2.9, actual.ly, 2.4);
      torno3d.scale.setScalar(Math.max(0.001, 1.45 * suave(clamp(tv, 0, 1))));
      if (reducido) { giro.ang = giro.obj; giro.vel = 0; }
      else {
        giro.vel += ((giro.obj - giro.ang) * 120 - giro.vel * 15) * dt;
        giro.ang += giro.vel * dt;
      }
      rotor.rotation.y = giro.ang;
      pilotoMat.emissive.copy(colorLuz);
      pasantes.forEach((q) => {
        if (q.t >= 1) { q.g.visible = false; return; }
        q.t = Math.min(1, q.t + dt / (reducido ? 0.6 : 1.15));
        const k = q.dir > 0 ? q.t : 1 - q.t;
        q.g.visible = true;
        q.g.position.set(0.8, Math.abs(Math.sin(q.t * Math.PI * 6)) * 0.05, lerp(2.6, -2.6, k));
        q.g.rotation.y = q.dir > 0 ? Math.PI : 0;
        q.g.scale.setScalar(0.85 * suave(clamp(Math.min(q.t, 1 - q.t) * 6, 0, 1)));
      });
    } else {
      giro.ang = giro.obj;
    }

    // Gente
    const visible = actual.gente;
    for (let i = 0; i < N; i++) {
      const p = gente[i];
      const m = clamp((actual.mezcla * 1.35 - p.retraso), 0, 1);
      const me = suave(m);
      const apretar = 1 - actual.apretar * 0.3;
      const x = lerp(p.a.x * apretar, p.b.x, me) + actual.lx * (1 - me) * 0.85;
      const z = lerp(p.a.z * apretar, p.b.z, me) - actual.atras * 3.2;
      const salto = Math.sin(me * Math.PI) * 1.1;
      const balanceo = reducido ? 0 : Math.sin(t * 2 + p.fase) * 0.035;
      const esc = p.escala * clamp(visible * 1.2 - p.retraso * 0.6, 0.001, 1) * Math.max(0.001, suave(clamp((actual.cuantos - p.rango) * 8, 0, 1)));
      tmp.position.set(x, salto, z);
      tmp.rotation.set(0, Math.atan2(actual.lx - x, 0 - z) * (1 - me), balanceo + (1 - me) * actual.apretar * Math.sin(t * 6 + p.fase) * 0.05);
      tmp.scale.setScalar(esc);
      tmp.updateMatrix();
      cuerpos.setMatrixAt(i, tmp.matrix);
      tmp.position.y = salto + (0.52 + 0.55 / 2 + 0.24 + 0.2) * esc;
      tmp.updateMatrix();
      cabezas.setMatrixAt(i, tmp.matrix);
      tmpColor.copy(p.rojo).lerp(p.verde, me);
      cuerpos.setColorAt(i, tmpColor);
    }
    cuerpos.instanceMatrix.needsUpdate = true;
    cabezas.instanceMatrix.needsUpdate = true;
    cuerpos.instanceColor.needsUpdate = true;
    const hayGente = visible > 0.01;
    cuerpos.visible = cabezas.visible = hayGente;

    // Barrio: los bloques salen del suelo en ola desde el centro
    const b = actual.barrio;
    barrio.visible = b > 0.005;
    if (barrio.visible) {
      datosBloques.forEach((d, i) => {
        const s = suave(clamp(b * 1.6 - d.retraso, 0, 1));
        tmp.position.set(d.x, 0, d.z);
        tmp.rotation.set(0, 0, 0);
        tmp.scale.set(1, Math.max(0.001, d.h * s), 1);
        tmp.updateMatrix();
        bloques.setMatrixAt(i, tmp.matrix);
      });
      bloques.instanceMatrix.needsUpdate = true;
      let total = 0;
      gyms.forEach((g, i) => {
        g.vis = lerp(g.vis, g.objetivo, 1 - Math.exp(-dt * 1.5));
        const s = suave(clamp(b * 1.5 - 0.15, 0, 1));
        const alto = (1 + g.vis * 3.2) * s;
        tmp.position.set(g.x, 0, g.z);
        tmp.scale.set(1, Math.max(0.001, alto), 1);
        tmp.updateMatrix();
        gymMesh.setMatrixAt(i, tmp.matrix);
        const est = estadoDe(g.vis);
        tmpColor.set(est.color);
        if (i === gymSeñalado) tmpColor.offsetHSL(0, 0, 0.12);
        gymMesh.setColorAt(i, tmpColor);
        haces[i].material.color.set(est.color);
        haces[i].material.opacity = 0.16 * s;
        haces[i].scale.y = s;
        haces[i].position.y = alto * 0.95;
        total += Math.round(g.vis * g.cap);
      });
      gymMesh.instanceMatrix.needsUpdate = true;
      if (gymMesh.instanceColor) gymMesh.instanceColor.needsUpdate = true;
      const txt = String(total);
      if (cTotal.textContent !== txt) cTotal.textContent = txt;
      actualizarEtiqueta();
    }

    renderer.render(escena, camara);
    if (primerFotograma) {
      primerFotograma = false;
      document.body.classList.add('listo');
    }
    requestAnimationFrame(fotograma);
  }

  // Raycast necesita la sección por encima del lienzo: escuchamos el movimiento global
  requestAnimationFrame(fotograma);
}

// Si las fuentes tardan, mostramos el titular igualmente
setTimeout(() => document.body.classList.add('listo'), 1200);
