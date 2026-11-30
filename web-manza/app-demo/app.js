// AforoYa · MVP del Sprint 3
// Happy path: inicio → gimnasio (fotos, aforo en directo, zonas y previsión) → entrar eligiendo grupo (y máquinas) → dentro → salir.
// Extras: avisos y reservas con recordatorios, editar grupos estando dentro y filtros en «Cerca de ti».
// Datos simulados: los tornos no están conectados; el aforo sale de un perfil por medias horas.

// Ocupación media (%) de Forma Lavapiés, de 6:00 a 23:30, cada media hora
const PERFIL = [8, 14, 26, 34, 40, 38, 32, 28, 24, 22, 20, 20, 22, 26, 30, 34, 36, 32,
  28, 30, 38, 48, 60, 72, 80, 86, 92, 88, 64, 35, 30, 22, 14, 8, 4, 2];

// Zonas del gimnasio: cuánto se llena cada una respecto al total
const ZONAS = [
  { id: 'pecho', nombre: 'Pecho', peso: 0.98 },
  { id: 'espalda', nombre: 'Espalda', peso: 0.38 },
  { id: 'pierna', nombre: 'Pierna', peso: 1.03 },
  { id: 'hombro', nombre: 'Hombro', peso: 0.66 },
  { id: 'biceps', nombre: 'Bíceps', peso: 0.74 },
  { id: 'triceps', nombre: 'Tríceps', peso: 0.6 },
  { id: 'core', nombre: 'Core', peso: 0.45 },
  { id: 'cardio', nombre: 'Cardio', peso: 0.5 },
];

// Catálogo de máquinas y para qué grupos sirven
const MAQUINAS = {
  banca: { nombre: 'Press de banca', grupos: ['pecho', 'triceps'] },
  inclinado: { nombre: 'Press inclinado', grupos: ['pecho', 'hombro'] },
  contractora: { nombre: 'Contractora (pec deck)', grupos: ['pecho'] },
  cruce: { nombre: 'Cruce de poleas', grupos: ['pecho', 'triceps'] },
  jalon: { nombre: 'Jalón al pecho', grupos: ['espalda', 'biceps'] },
  remoSentado: { nombre: 'Remo sentado', grupos: ['espalda'] },
  dominadas: { nombre: 'Dominadas asistidas', grupos: ['espalda', 'biceps'] },
  prensa: { nombre: 'Prensa de piernas', grupos: ['pierna'] },
  rack: { nombre: 'Rack de sentadilla', grupos: ['pierna', 'core'] },
  extension: { nombre: 'Extensión de cuádriceps', grupos: ['pierna'] },
  femoral: { nombre: 'Curl femoral', grupos: ['pierna'] },
  militar: { nombre: 'Press militar en máquina', grupos: ['hombro', 'triceps'] },
  laterales: { nombre: 'Elevaciones laterales', grupos: ['hombro'] },
  mancuernas: { nombre: 'Zona de mancuernas', grupos: ['biceps', 'triceps', 'hombro', 'pecho'] },
  scott: { nombre: 'Banco Scott', grupos: ['biceps'] },
  poleaTriceps: { nombre: 'Polea de tríceps', grupos: ['triceps'] },
  fondos: { nombre: 'Paralelas de fondos', grupos: ['triceps', 'pecho'] },
  abdominales: { nombre: 'Banco de abdominales', grupos: ['core'] },
  esterillas: { nombre: 'Zona de esterillas', grupos: ['core'] },
  cinta: { nombre: 'Cinta de correr', grupos: ['cardio'] },
  bici: { nombre: 'Bici estática', grupos: ['cardio'] },
  eliptica: { nombre: 'Elíptica', grupos: ['cardio'] },
  remoErgo: { nombre: 'Remo ergómetro', grupos: ['cardio', 'espalda'] },
};

// Gimnasios ficticios en calles reales de Madrid.
// zonas: cuánto se llena cada zona en ese gimnasio respecto a la media (1 = igual).
// fotos: si existe mvp/fotos/<id>-<n>.jpg se enseña la foto real; si no, una ilustración.
const GIMNASIOS = [
  {
    id: 'forma', nombre: 'Forma Lavapiés', calle: 'C/ de Argumosa', distancia: '400 m', metros: 400,
    aforo: 60, factor: 1, mio: true, valoracion: 4.3, resenas: 212, m2: 320, horario: '7:00–23:30',
    zonas: {},
    fotos: [
      { tipo: 'pesas', titulo: 'Sala de musculación', detalle: '180 m² · 14 máquinas' },
      { tipo: 'rack', titulo: 'Peso libre', detalle: '2 racks · mancuernas hasta 40 kg' },
      { tipo: 'cardio', titulo: 'Cardio', detalle: '8 cintas · 6 bicis · 2 elípticas' },
      { tipo: 'vestuario', titulo: 'Vestuarios', detalle: 'Taquillas con candado · duchas' },
    ],
    maquinas: { banca: 2, inclinado: 1, contractora: 1, cruce: 1, jalon: 2, remoSentado: 1, prensa: 2, rack: 2, extension: 1, femoral: 1, militar: 1, mancuernas: 1, poleaTriceps: 2, abdominales: 2, esterillas: 1, cinta: 8, bici: 6, eliptica: 2 },
  },
  {
    id: 'barrio', nombre: 'Barrio Fit', calle: 'C/ de Atocha', distancia: '650 m', metros: 650,
    aforo: 80, factor: 0.96, valoracion: 4.6, resenas: 540, m2: 450, horario: '6:30–23:00',
    zonas: { pecho: 0.9, pierna: 1.1, cardio: 0.7, core: 0.8 },
    fotos: [
      { tipo: 'pesas', titulo: 'Sala principal', detalle: '260 m² · 22 máquinas' },
      { tipo: 'cardio', titulo: 'Cardio con vistas', detalle: '12 cintas · 8 bicis' },
      { tipo: 'funcional', titulo: 'Funcional', detalle: '90 m² · césped y trineos' },
      { tipo: 'vestuario', titulo: 'Vestuarios', detalle: 'Sauna incluida' },
    ],
    maquinas: { banca: 3, inclinado: 2, contractora: 1, cruce: 2, jalon: 2, remoSentado: 2, dominadas: 1, prensa: 2, rack: 3, extension: 2, femoral: 2, militar: 1, laterales: 1, mancuernas: 1, scott: 1, poleaTriceps: 2, fondos: 1, abdominales: 2, esterillas: 1, cinta: 12, bici: 8, eliptica: 3, remoErgo: 2 },
  },
  {
    id: 'pulso', nombre: 'Pulso Gym', calle: 'C/ de Embajadores', distancia: '900 m', metros: 900,
    aforo: 70, factor: 0.8, valoracion: 4.1, resenas: 98, m2: 280, horario: '7:00–22:30',
    zonas: { pecho: 1.1, espalda: 1.3, biceps: 1.2, cardio: 0.6 },
    fotos: [
      { tipo: 'rack', titulo: 'Zona de fuerza', detalle: '4 racks · plataformas' },
      { tipo: 'pesas', titulo: 'Máquinas', detalle: '120 m² · 12 máquinas' },
      { tipo: 'cardio', titulo: 'Cardio', detalle: '6 cintas · 4 bicis' },
    ],
    maquinas: { banca: 2, inclinado: 1, cruce: 1, jalon: 1, remoSentado: 1, dominadas: 1, prensa: 1, rack: 4, femoral: 1, mancuernas: 1, scott: 1, poleaTriceps: 1, fondos: 1, esterillas: 1, cinta: 6, bici: 4 },
  },
  {
    id: 'nave', nombre: 'Nave 21', calle: 'Ronda de Valencia', distancia: '1,2 km', metros: 1200,
    aforo: 90, factor: 0.41, valoracion: 4.8, resenas: 130, m2: 600, horario: '6:00–24:00',
    zonas: { pierna: 0.9, cardio: 1.2 },
    fotos: [
      { tipo: 'funcional', titulo: 'Nave diáfana', detalle: '600 m² · techos de 7 m' },
      { tipo: 'pesas', titulo: 'Musculación', detalle: '30 máquinas' },
      { tipo: 'cardio', titulo: 'Cardio', detalle: '16 cintas · 10 bicis · 4 remos' },
      { tipo: 'rack', titulo: 'Peso libre', detalle: '5 racks · mancuernas hasta 50 kg' },
      { tipo: 'vestuario', titulo: 'Vestuarios', detalle: 'Taquillas inteligentes' },
    ],
    maquinas: { banca: 3, inclinado: 2, contractora: 2, cruce: 2, jalon: 3, remoSentado: 2, dominadas: 2, prensa: 3, rack: 5, extension: 2, femoral: 2, militar: 2, laterales: 2, mancuernas: 1, scott: 1, poleaTriceps: 2, fondos: 2, abdominales: 3, esterillas: 1, cinta: 16, bici: 10, eliptica: 4, remoErgo: 4 },
  },
  // Los dos gimnasios que salen en el vídeo del Sprint 3
  {
    id: 'chamberi', nombre: 'Gimnasio Chamberí', calle: 'C/ de Santa Engracia', distancia: '2,1 km', metros: 2100,
    aforo: 75, factor: 0.55, valoracion: 4.5, resenas: 310, m2: 380, horario: '7:00–23:00',
    zonas: { espalda: 0.8, cardio: 1.1 },
    fotos: [
      { tipo: 'pesas', titulo: 'Sala de máquinas', detalle: '200 m² · 18 máquinas' },
      { tipo: 'cardio', titulo: 'Cardio', detalle: '10 cintas · 6 elípticas' },
      { tipo: 'vestuario', titulo: 'Vestuarios', detalle: 'Taquillas y secadores' },
    ],
    maquinas: { banca: 2, inclinado: 1, contractora: 1, jalon: 2, remoSentado: 1, prensa: 2, rack: 2, extension: 1, femoral: 1, militar: 1, laterales: 1, mancuernas: 1, poleaTriceps: 1, abdominales: 2, cinta: 10, bici: 4, eliptica: 6 },
  },
  {
    id: 'centro', nombre: 'Gimnasio Centro', calle: 'C/ de Hortaleza', distancia: '1,6 km', metros: 1600,
    aforo: 200, factor: 0.7, valoracion: 4.2, resenas: 1020, m2: 900, horario: '6:00–24:00',
    zonas: { pecho: 1.05, hombro: 1.1, core: 0.7 },
    fotos: [
      { tipo: 'pesas', titulo: 'Planta de musculación', detalle: '500 m² · 40 máquinas' },
      { tipo: 'rack', titulo: 'Peso libre', detalle: '6 racks · 2 plataformas' },
      { tipo: 'cardio', titulo: 'Planta de cardio', detalle: '30 cintas · 20 bicis' },
      { tipo: 'funcional', titulo: 'Salas de clases', detalle: '3 salas · 120 m² cada una' },
    ],
    maquinas: { banca: 4, inclinado: 3, contractora: 2, cruce: 3, jalon: 3, remoSentado: 3, dominadas: 2, prensa: 4, rack: 6, extension: 3, femoral: 3, militar: 2, laterales: 2, mancuernas: 2, scott: 2, poleaTriceps: 3, fondos: 2, abdominales: 4, esterillas: 2, cinta: 30, bici: 20, eliptica: 8, remoErgo: 4 },
  },
];

const COLOR = { verde: '#3ddc84', amarillo: '#f5b82e', rojo: '#f0544f' };
// El fondo se tiñe con el color del aforo
const ambiente = c => document.querySelector('.telefono').style.setProperty('--ambiente', c);
const nivel = p => (p < 50 ? 'verde' : p < 80 ? 'amarillo' : 'rojo');
const TEXTO_ESTADO = { verde: 'Hay sitio', amarillo: 'Se está llenando', rojo: 'Lleno' };
const TEXTO_ZONA = { verde: 'Máquinas libres', amarillo: 'Alguna espera', rojo: 'Mucha espera' };

const $ = id => document.getElementById(id);
const todos = sel => document.querySelectorAll(sel);
const gym = id => GIMNASIOS.find(g => g.id === id);
const zona = id => ZONAS.find(z => z.id === id);
const nombresGrupos = ids => ids.map(id => zona(id).nombre).join(' y ');
const decimal = n => String(n).replace('.', ',');

// Almacenamiento local con red de seguridad (modo privado, vista previa...)
const guarda = (k, v) => { try { localStorage.setItem(k, v); } catch (e) { /* sin almacenamiento */ } };
const lee = k => { try { return localStorage.getItem(k); } catch (e) { return null; } };

// ---------- Hora (real o simulada para la demo) ----------
let horaDemo = lee('aforoya-hora') || '19:00';
function minutosAhora() {
  if (horaDemo === 'real') {
    const d = new Date();
    return d.getHours() * 60 + d.getMinutes();
  }
  const [h, m] = horaDemo.split(':').map(Number);
  return h * 60 + m;
}
const formatoHora = min => `${Math.floor(min / 60)}:${String(min % 60).padStart(2, '0')}`;

// ---------- Cálculo del aforo ----------
function ocupacion(g, min) {
  const t = Math.max(0, Math.min(PERFIL.length - 1, (min - 360) / 30));
  const i = Math.min(Math.floor(t), PERFIL.length - 2);
  const v = PERFIL[i] + (PERFIL[i + 1] - PERFIL[i]) * (t - i);
  // Fuera de horario no hay nadie: al abrir el contador sale de 0 y al cerrar vuelve a 0
  const { abre, cierra } = horario(g);
  if (min < abre || min >= cierra) return 0;
  const rampa = Math.min(1, (min - abre) / 30, (cierra - min) / 30);
  return Math.min(100, Math.round(v * g.factor * rampa));
}
function horario(g) {
  const [abre, cierra] = g.horario.split('–').map(t => { const [h, m] = t.split(':').map(Number); return h * 60 + m; });
  return { abre, cierra };
}
const abierto = (g, min = minutosAhora()) => { const { abre, cierra } = horario(g); return min >= abre && min < cierra; };
function textoApertura(g, min = minutosAhora()) {
  const { abre } = horario(g);
  return min < abre ? `Abre hoy a las ${formatoHora(abre)}` : `Abre mañana a las ${formatoHora(abre)}`;
}
const COLOR_CERRADO = '#7d8a83';

let vaiven = {};          // pequeño movimiento "en directo" por gimnasio
let aviso = null;         // { id, min } cuando Lucía pide que la avisen al vaciarse
let reserva = null;       // { id, min, hechos: [] } cuando Lucía reserva su hora
let dentro = null;        // { id, grupos, maquinas, desde, minutoEntrada } mientras Lucía está dentro

function enDirecto(g) {
  if (!abierto(g)) return 0;
  let p = ocupacion(g, minutosAhora()) + (vaiven[g.id] || 0);
  if (dentro && dentro.id === g.id) p += Math.round(100 / g.aforo); // tu entrada también cuenta
  return Math.max(0, Math.min(100, p));
}
const pctZona = (z, total, g) => Math.max(0, Math.min(100, Math.round(total * z.peso * ((g && g.zonas[z.id]) || 1))));
const mediaZonas = (ids, total, g) => Math.round(ids.reduce((s, id) => s + pctZona(zona(id), total, g), 0) / ids.length);

function mejorHora(g, ahora) {
  const { cierra } = horario(g);
  for (let m = Math.ceil(ahora / 30) * 30; m <= Math.min(23 * 60, cierra - 30); m += 30) {
    if (!abierto(g, m)) continue;
    const p = ocupacion(g, m);
    if (nivel(p) === 'verde') return { min: m, pct: p };
  }
  return null;
}

// Máquinas de un gimnasio para unos grupos, con cuántas hay libres ahora
function maquinasPara(g, grupos) {
  return Object.entries(g.maquinas)
    .filter(([id]) => MAQUINAS[id].grupos.some(x => grupos.includes(x)))
    .map(([id, n]) => ({ id, n, ...MAQUINAS[id] }));
}
function libres(m, g, total) {
  const p = mediaZonas(m.grupos, total, g);
  const ocupadas = Math.min(m.n, Math.round(m.n * p / 100));
  return { libres: m.n - ocupadas, p };
}
function textoLibres(m, g, total) {
  const { libres: l } = libres(m, g, total);
  if (l === 0) return { texto: m.n === 1 ? 'Ocupada ahora' : 'Todas ocupadas', nivel: 'rojo' };
  if (m.n === 1) return { texto: 'Libre', nivel: 'verde' };
  return { texto: `${l} de ${m.n} libres`, nivel: l / m.n >= 0.5 ? 'verde' : 'amarillo' };
}

// ---------- Animaciones pequeñas ----------
const suaviza = t => 1 - Math.pow(1 - t, 3);
const sinMovimiento = () => matchMedia('(prefers-reduced-motion: reduce)').matches;
function cuenta(el, hasta, sufijo = ' %') {
  const desde = Number(el.dataset.valor || 0);
  el.dataset.valor = hasta;
  if (sinMovimiento() || desde === hasta) { el.textContent = hasta + sufijo; return; }
  const inicio = performance.now();
  const paso = ahora => {
    const k = Math.min(1, (ahora - inicio) / 700);
    el.textContent = Math.round(desde + (hasta - desde) * suaviza(k)) + sufijo;
    if (k < 1) requestAnimationFrame(paso);
  };
  requestAnimationFrame(paso);
}
function pintaArco(arco, pct) {
  const largo = 2 * Math.PI * Number(arco.getAttribute('r'));
  arco.style.strokeDasharray = largo;
  if (!arco.style.strokeDashoffset) arco.style.strokeDashoffset = largo;
  requestAnimationFrame(() => { arco.style.strokeDashoffset = largo * (1 - pct / 100); });
}
function vibra(patron) { if (navigator.vibrate) navigator.vibrate(patron); }

// ---------- Zonas (se reutiliza en el gimnasio y dentro) ----------
function pintaZonas(contenedor, g, total, excluir = []) {
  const lista = ZONAS.filter(z => !excluir.includes(z.id));
  const ids = lista.map(z => z.id).join();
  if (contenedor.dataset.ids !== ids) {
    contenedor.dataset.ids = ids;
    contenedor.innerHTML = lista.map(z => `<div class="zona" data-id="${z.id}">
      <div class="zona-fila"><span>${z.nombre}</span><span></span></div>
      <div class="zona-pista"><div class="zona-relleno" style="--v:0"></div></div></div>`).join('');
  }
  requestAnimationFrame(() => {
    [...contenedor.children].forEach(el => {
      const p = pctZona(zona(el.dataset.id), total, g);
      el.querySelector('.zona-fila span:last-child').textContent = p + ' %';
      const r = el.querySelector('.zona-relleno');
      r.style.setProperty('--c', COLOR[nivel(p)]);
      r.style.setProperty('--v', Math.max(0.03, p / 100));
    });
  });
}

// ---------- Fotos del gimnasio ----------
const ICONO_FOTO = {
  pesas: '<path d="M6 9v6M18 9v6M3 10.5v3M21 10.5v3M6 12h12"/>',
  rack: '<path d="M6 3v18M18 3v18M4 8h16M8 8v3M16 8v3M4 21h4M16 21h4"/>',
  cardio: '<path d="M4 18h12l4-10"/><path d="M7 18l2-6h6"/><circle cx="9" cy="6" r="2"/>',
  funcional: '<path d="M3 20h18"/><path d="M6 20V9l6-5 6 5v11"/><path d="M10 20v-5h4v5"/>',
  vestuario: '<path d="M5 3h6v18H5zM13 3h6v18h-6z"/><path d="M9 11v2M15 11v2"/>',
};
const TONO_FOTO = {
  pesas: ['#1f5a3e', '#0d2a1c'], rack: ['#4a3b1a', '#1d160a'], cardio: ['#1d4660', '#0b1d28'],
  funcional: ['#3e2a5a', '#160f22'], vestuario: ['#3d4a52', '#141a1e'],
};
function pintaFotos(g) {
  const cont = $('galeria');
  if (cont.dataset.gym === g.id) return;
  cont.dataset.gym = g.id;
  cont.scrollLeft = 0;
  cont.innerHTML = g.fotos.map((f, i) => {
    const [a, b] = TONO_FOTO[f.tipo];
    return `<figure class="foto" style="--a:${a};--b:${b}">
      <svg class="foto-icono" viewBox="0 0 24 24" aria-hidden="true">${ICONO_FOTO[f.tipo]}</svg>
      <img alt="${f.titulo} de ${g.nombre}" loading="lazy" data-src="fotos/${g.id}-${i + 1}.jpg">
      <figcaption><b>${f.titulo}</b><span>${f.detalle}</span></figcaption>
    </figure>`;
  }).join('');
  // Si hay una foto real en mvp/fotos/, sustituye a la ilustración
  cont.querySelectorAll('img').forEach(img => {
    img.addEventListener('load', () => img.closest('.foto').classList.add('con-foto'));
    img.addEventListener('error', () => img.remove());
    img.src = img.dataset.src;
  });
  $('ficha-gym').innerHTML = `<span>★ ${decimal(g.valoracion)} <span class="suave">(${g.resenas})</span></span>
    <span>${g.m2} m²</span><span>${g.horario}</span>`;
}

// ---------- 1. Inicio ----------
const mio = GIMNASIOS.find(g => g.mio);
let actual = mio;
let orden = lee('aforoya-orden') || 'cercania';
if (!['cercania', 'aforo', 'valoracion', 'clases'].includes(orden)) orden = 'cercania';
let tipoClase = lee('aforoya-tipo-clase') || '';

function pintaHora() { todos('.hora').forEach(h => { h.textContent = formatoHora(minutosAhora()); }); }

function textoChip(g) {
  if (reserva && reserva.id === g.id) return `Reserva a las ${formatoHora(reserva.min)}`;
  if (aviso && aviso.id === g.id) return `Te avisamos a las ${formatoHora(aviso.min)}`;
  return '';
}

function pintaInicio() {
  pintaHora();
  const p = enDirecto(mio);
  const n = nivel(p);
  const cerrado = !abierto(mio);
  const color = cerrado ? COLOR_CERRADO : COLOR[n];
  $('mi-gimnasio').style.setProperty('--estado', color);
  $('mi-gimnasio').classList.toggle('cerrado', cerrado);
  ambiente(color);
  const chip = $('aviso-mio');
  chip.textContent = textoChip(mio);
  chip.hidden = !chip.textContent;
  $('estado-mio').textContent = cerrado ? `Cerrado · ${textoApertura(mio).toLowerCase()}` : TEXTO_ESTADO[n];
  cuenta($('pct-mini'), p);
  pintaArco($('arco-mini'), p);
  pintaFiltros();
  pintaLista();
}

function pintaFiltros() {
  todos('.filtro').forEach(b => b.setAttribute('aria-pressed', String(b.dataset.orden === orden)));
  const tipos = $('tipos-clase');
  tipos.hidden = orden !== 'clases';
  if (orden === 'clases') {
    tipos.innerHTML = tiposDeClase().map(t =>
      `<button class="tipo" data-tipo="${t}" aria-pressed="${t === tipoClase}">${t}</button>`).join('');
  }
}

// Tipos de clase que hay hoy en algún gimnasio
function tiposDeClase() {
  const hoy = hoyIdx();
  const set = new Set();
  GIMNASIOS.forEach(g => clasesDe(g).forEach(c => { if (c.semana[hoy] > 0) set.add(c.nombre); }));
  return [...set].sort((a, b) => a.localeCompare(b, 'es'));
}
// Próxima clase de ese tipo hoy en un gimnasio (que aún no haya empezado)
function proximaClase(g, tipo) {
  const ahora = minutosAhora();
  const hoy = hoyIdx();
  return clasesDe(g).find(c => c.semana[hoy] > 0 && c.ini > ahora && (!tipo || c.nombre === tipo)) || null;
}

function ordenados() {
  // Con «Clases» también sale tu gimnasio, porque te interesa su horario de clases
  const gyms = GIMNASIOS.filter(g => orden === 'clases' || !g.mio);
  if (orden === 'clases') {
    return gyms.map(g => ({ g, c: proximaClase(g, tipoClase) })).filter(x => x.c)
      .sort((a, b) => a.c.ini - b.c.ini || a.g.metros - b.g.metros).map(x => x.g);
  }
  const clave = {
    cercania: g => g.metros,
    aforo: g => enDirecto(g),
    valoracion: g => -g.valoracion,
  }[orden];
  return gyms.map(g => ({ g, k: clave(g) + (orden !== 'cercania' && !abierto(g) ? 1e6 : 0) })).sort((a, b) => a.k - b.k).map(x => x.g);
}

function segundaLinea(g, pg) {
  if (orden === 'valoracion') return `★ ${decimal(g.valoracion)} · ${g.resenas} reseñas · ${g.distancia}`;
  if (orden === 'clases') {
    const c = proximaClase(g, tipoClase);
    if (c) {
      const ahora = minutosAhora();
      const libres = c.plazas - apuntadosClase(c, ahora);
      const cuando = formatoHora(c.ini);
      const plazas = clasesReservadas.has(c.clave) ? 'tienes plaza' : libres > 0 ? `${libres} plaza${libres > 1 ? 's' : ''}` : 'completa';
      return `${c.nombre} ${cuando} · ${plazas} · ${g.distancia}`;
    }
  }
  return `${g.calle} · ${g.distancia}`;
}

function pintaLista() {
  const lista = $('lista');
  const gyms = ordenados();
  const clave = orden + ':' + tipoClase + ':' + gyms.map(g => g.id).join();
  if (lista.dataset.clave !== clave) {
    lista.dataset.clave = clave;
    lista.innerHTML = '';
    if (!gyms.length) {
      const texto = orden === 'clases' && tipoClase ? `Hoy no quedan clases de ${tipoClase}.` : 'Hoy ya no quedan clases.';
      lista.innerHTML = `<li class="lista-vacia suave">${texto}</li>`;
    }
    gyms.forEach((g, i) => {
      const li = document.createElement('li');
      li.className = 'escalona';
      li.style.setProperty('--i', i + 1);
      li.innerHTML = `<button class="fila" data-id="${g.id}"><span class="punto"></span>
        <span class="fila-texto"><b>${g.nombre}${g.mio ? ' <span class="etiqueta-mio">Tu gimnasio</span>' : ''}</b><span class="fila-sub"></span></span>
        <span class="fila-pct"></span></button>`;
      lista.appendChild(li);
    });
  }
  lista.querySelectorAll('.fila').forEach((fila, i) => {
    const g = gym(fila.dataset.id);
    const pg = enDirecto(g);
    const cerrado = !abierto(g);
    fila.classList.toggle('cerrado', cerrado);
    fila.querySelector('.punto').style.color = cerrado ? COLOR_CERRADO : COLOR[nivel(pg)];
    fila.querySelector('.fila-pct').textContent = cerrado ? 'Cerrado' : pg + ' %';
    fila.querySelector('.fila-sub').textContent = cerrado ? textoApertura(g) : segundaLinea(g, pg);
  });
}

$('filtros').addEventListener('click', e => {
  const b = e.target.closest('.filtro');
  if (!b) return;
  vibra(8);
  orden = b.dataset.orden;
  guarda('aforoya-orden', orden);
  pintaInicio();
});
$('tipos-clase').addEventListener('click', e => {
  const b = e.target.closest('.tipo');
  if (!b) return;
  vibra(8);
  // Segundo toque en el mismo tipo: vuelve a todas las clases
  tipoClase = tipoClase === b.dataset.tipo ? '' : b.dataset.tipo;
  guarda('aforoya-tipo-clase', tipoClase);
  pintaInicio();
});

// ---------- 2. Gimnasio ----------
function pintaDetalle() {
  const g = actual;
  const ahora = minutosAhora();
  const p = enDirecto(g);
  const n = nivel(p);
  const cerrado = !abierto(g, ahora);
  const color = cerrado ? COLOR_CERRADO : COLOR[n];
  $('detalle').style.setProperty('--estado', color);
  ambiente(color);
  const aviso_c = $('aviso-cerrado');
  aviso_c.hidden = !cerrado;
  if (cerrado) aviso_c.innerHTML = `<b>Cerrado ahora</b><span>${textoApertura(g, ahora)} · Horario ${g.horario.replace('–', ' a ')}. El aforo empieza desde 0 al abrir.</span>`;
  $('entrar').disabled = cerrado;
  $('texto-entrar').textContent = cerrado ? 'Cerrado' : 'Entrar al gimnasio';
  $('nombre-detalle').textContent = g.nombre;
  $('calle-detalle').textContent = `${g.calle} · ${g.distancia}`;
  pintaFotos(g);
  cuenta($('pct-grande'), p);
  $('personas').textContent = `${Math.round(g.aforo * p / 100)} de ${g.aforo} personas`;
  $('pildora').textContent = cerrado ? 'Cerrado' : TEXTO_ESTADO[n];
  pintaArco($('arco-grande'), p);
  pintaZonas($('zonas'), g, p);

  // Previsión de 17:00 a 22:30
  const barras = $('barras');
  const horas = $('horas');
  const mejor = nivel(p) === 'verde' && !cerrado ? null : mejorHora(g, ahora);
  const miReserva = reserva && reserva.id === g.id ? reserva.min : null;
  $('mejor').textContent = miReserva !== null ? `Tu reserva: ${formatoHora(miReserva)}`
    : mejor ? `Mejor a las ${formatoHora(mejor.min)} · ${mejor.pct} %` : cerrado ? 'Cerrado ahora' : 'Ahora es buen momento';
  pintaBotonAviso(g);
  if (!barras.children.length) {
    for (let i = 0; i < 12; i++) {
      barras.appendChild(Object.assign(document.createElement('div'), { className: 'barra' }));
      horas.appendChild(document.createElement('span'));
    }
  }
  [...barras.children].forEach((b, i) => {
    const m = 17 * 60 + i * 30;
    const v = ocupacion(g, m);
    const esAhora = ahora >= m && ahora < m + 30;
    const esReserva = miReserva !== null && miReserva >= m && miReserva < m + 30;
    const esMejor = !esReserva && !!mejor && mejor.min === m;
    b.style.setProperty('--c', COLOR[nivel(v)]);
    b.style.setProperty('--v', Math.max(0.06, v / 100));
    b.classList.toggle('ahora', esAhora);
    b.classList.toggle('mejor', esMejor);
    b.classList.toggle('reservada', esReserva);
    const h = horas.children[i];
    h.classList.toggle('marca', esAhora || esMejor || esReserva);
    h.textContent = esAhora ? 'Ahora' : esReserva ? 'Tú' : esMejor ? formatoHora(m) : (i % 2 === 0 ? String(m / 60) : '');
  });
  // Que las etiquetas marcadas no se pisen con las vecinas
  [...horas.children].forEach((h, i) => {
    const vecinaMarcada = [i - 1, i + 1].some(j => horas.children[j] && horas.children[j].classList.contains('marca'));
    if (vecinaMarcada && !h.classList.contains('marca')) h.textContent = '';
  });  pintaClases(g);
}

// ---------- Clases dirigidas ----------
// [nombre, inicio, fin, sala, monitor, plazas, ocupación habitual L-M-X-J-V-S-D en %]
const CLASES = {
  forma: [
    ['Spinning', '8:00', '8:45', 'Sala ciclo', 'Laura', 20, [70, 64, 72, 60, 55, 0, 0]],
    ['Yoga', '10:00', '11:00', 'Sala 1', 'Marta', 16, [45, 50, 40, 52, 38, 60, 0]],
    ['Zumba', '18:00', '19:00', 'Sala 1', 'Carla', 25, [92, 84, 95, 88, 70, 0, 0]],
    ['Spinning', '19:30', '20:15', 'Sala ciclo', 'Iker', 20, [100, 96, 100, 94, 80, 0, 0]],
    ['Body pump', '20:30', '21:30', 'Sala 1', 'Rubén', 22, [78, 70, 82, 66, 48, 0, 0]],
  ],
  barrio: [
    ['Pilates', '9:30', '10:20', 'Sala zen', 'Nuria', 14, [60, 72, 58, 70, 52, 66, 0]],
    ['Taekwondo', '17:00', '18:00', 'Tatami', 'Min-jun', 18, [55, 0, 62, 0, 58, 0, 0]],
    ['Muay thai', '19:00', '20:15', 'Tatami', 'Somchai', 18, [88, 76, 90, 80, 72, 0, 0]],
    ['Zumba', '20:00', '21:00', 'Sala grande', 'Paula', 30, [80, 74, 86, 78, 64, 0, 0]],
    ['Yoga', '21:15', '22:15', 'Sala zen', 'Nuria', 14, [50, 46, 58, 44, 30, 0, 0]],
  ],
  pulso: [
    ['HIIT', '7:30', '8:15', 'Box', 'Dani', 16, [66, 70, 62, 68, 60, 0, 0]],
    ['Spinning', '18:30', '19:15', 'Sala ciclo', 'Sara', 24, [96, 90, 100, 92, 74, 0, 0]],
    ['Boxeo', '19:30', '20:30', 'Ring', 'Álex', 14, [84, 80, 88, 76, 66, 0, 0]],
    ['Stretching', '21:00', '21:45', 'Sala 2', 'Sara', 18, [34, 30, 40, 28, 22, 0, 0]],
  ],
  nave: [
    ['Cross training', '7:00', '8:00', 'Box', 'Hugo', 20, [72, 68, 74, 70, 64, 50, 0]],
    ['Muay thai', '18:00', '19:15', 'Tatami', 'Kiko', 20, [82, 74, 86, 78, 62, 0, 0]],
    ['Taekwondo', '19:30', '20:30', 'Tatami', 'Eva', 18, [58, 64, 60, 66, 40, 0, 0]],
    ['Zumba', '20:00', '21:00', 'Sala grande', 'Yeni', 30, [94, 88, 96, 90, 76, 0, 0]],
    ['Cross training', '21:30', '22:30', 'Box', 'Hugo', 20, [62, 58, 66, 54, 36, 0, 0]],
  ],
  chamberi: [
    ['Yoga', '9:00', '10:00', 'Sala luz', 'Irene', 18, [56, 60, 54, 62, 50, 72, 64]],
    ['Pilates', '13:30', '14:20', 'Sala luz', 'Irene', 14, [70, 66, 74, 68, 58, 0, 0]],
    ['Spinning', '19:00', '19:45', 'Sala ciclo', 'Jorge', 22, [98, 92, 100, 90, 78, 0, 0]],
    ['Body pump', '20:15', '21:15', 'Sala 2', 'Lucas', 24, [74, 70, 80, 72, 50, 0, 0]],
  ],
  centro: [
    ['Zumba', '10:30', '11:30', 'Sala 1', 'Rocío', 30, [52, 48, 56, 50, 46, 70, 0]],
    ['Boxeo', '17:30', '18:30', 'Ring', 'Toni', 16, [70, 66, 72, 64, 58, 0, 0]],
    ['Spinning', '19:00', '19:45', 'Sala ciclo', 'Bea', 26, [100, 94, 100, 96, 82, 0, 0]],
    ['Muay thai', '20:00', '21:15', 'Tatami', 'Somchai', 20, [86, 80, 90, 84, 70, 0, 0]],
    ['Yoga', '21:30', '22:30', 'Sala 2', 'Marta', 20, [40, 38, 46, 36, 28, 0, 0]],
  ],
};
const DIAS = ['L', 'M', 'X', 'J', 'V', 'S', 'D'];
const hoyIdx = () => (new Date().getDay() + 6) % 7;   // 0 = lunes
const aMin = t => { const [h, m] = t.split(':').map(Number); return h * 60 + m; };
function clasesDe(g) {
  return (CLASES[g.id] || []).map(([nombre, ini, fin, sala, monitor, plazas, semana], i) =>
    ({ clave: `${g.id}:${i}`, nombre, ini: aMin(ini), fin: aMin(fin), sala, monitor, plazas, semana }))
    .sort((a, b) => a.ini - b.ini);
}
let clasesReservadas = new Set((lee('aforoya-clases') || '').split(',').filter(Boolean));
let recordadas = new Set();
const guardaClases = () => guarda('aforoya-clases', [...clasesReservadas].join());
function apuntadosClase(c, ahora) {
  // Las plazas se van llenando según se acerca la hora, hasta la ocupación habitual de hoy
  const habitual = c.semana[hoyIdx()] || 0;
  const t = Math.max(0, Math.min(1, 1 - (c.ini - ahora) / 240));
  const extra = clasesReservadas.has(c.clave) ? 1 : 0;
  return Math.min(c.plazas, Math.round(c.plazas * habitual / 100 * (0.45 + 0.55 * t)) + extra);
}
function graficaClase(c) {
  const hoy = hoyIdx();
  return `<div class="clase-grafica" role="img" aria-label="Ocupación habitual de ${c.nombre} por día">` + c.semana.map((v, d) =>
    `<span class="clase-dia${d === hoy ? ' hoy' : ''}${v ? '' : ' sin'}">
      <span class="clase-barra"><span style="--v:${Math.max(0.05, v / 100)};--c:${v ? COLOR[nivel(v)] : 'transparent'}"></span></span>
      <small>${DIAS[d]}</small></span>`).join('') + '</div>';
}
function pintaClases(g) {
  const ahora = minutosAhora();
  const clases = clasesDe(g).filter(c => c.semana[hoyIdx()] > 0);
  $('bloque-clases').hidden = !clasesDe(g).length;
  const mias = clases.filter(c => clasesReservadas.has(c.clave)).length;
  $('resumen-clases').textContent = mias ? `${mias} reservada${mias > 1 ? 's' : ''}` : `${clases.length} clases`;
  if (!clases.length) { $('clases').innerHTML = '<li class="suave clases-vacio">Hoy no hay clases en este gimnasio.</li>'; return; }
  $('clases').innerHTML = clases.map(c => {
    const reservada = clasesReservadas.has(c.clave);
    const ocupadas = apuntadosClase(c, ahora);
    const llena = ocupadas >= c.plazas && !reservada;
    const terminada = ahora >= c.fin;
    const enCurso = ahora >= c.ini && ahora < c.fin;
    const habitual = c.semana[hoyIdx()];
    const estado = terminada ? 'Terminada' : enCurso ? 'En curso' : reservada ? 'Cancelar' : llena ? 'Completa' : 'Reservar';
    const libres = c.plazas - ocupadas;
    return `<li class="clase${reservada ? ' reservada' : ''}${terminada ? ' pasada' : ''}">
      <div class="clase-cabeza">
        <div class="clase-hora"><b>${formatoHora(c.ini)}</b><span>${formatoHora(c.fin)}</span></div>
        <div class="clase-texto"><b>${c.nombre}</b>
          <span>${c.monitor} · ${c.sala}</span>
          <span class="clase-plazas"><span class="punto" style="color:${COLOR[nivel(ocupadas / c.plazas * 100)]}"></span>${terminada ? `${ocupadas} asistieron` : reservada ? `Tienes plaza · ${libres} libres` : libres > 0 ? `${libres}/${c.plazas} plazas libres` : 'Sin plazas'}</span>
        </div>
        <button class="clase-boton" data-clave="${c.clave}" aria-pressed="${reservada}" ${terminada || enCurso || llena ? 'disabled' : ''}>${estado}</button>
      </div>
      <div class="clase-pie"><span class="suave">Suele llenarse</span>${graficaClase(c)}<span class="clase-habitual">Hoy ~${habitual} %</span></div>
    </li>`;
  }).join('');
}
$('clases').addEventListener('click', e => {
  const b = e.target.closest('.clase-boton');
  if (!b || b.disabled) return;
  const c = clasesDe(actual).find(x => x.clave === b.dataset.clave);
  if (clasesReservadas.has(c.clave)) {
    clasesReservadas.delete(c.clave);
    muestraToast(`Plaza de ${c.nombre} cancelada`);
  } else {
    clasesReservadas.add(c.clave);
    recordadas.delete(c.clave);
    muestraToast(`Plaza reservada: ${c.nombre} de ${formatoHora(c.ini)} a ${formatoHora(c.fin)}. Te avisamos 15 min antes`);
  }
  guardaClases();
  vibra(10);
  pintaClases(actual);
});
function compruebaClases() {
  const ahora = minutosAhora();
  for (const clave of clasesReservadas) {
    const [id] = clave.split(':');
    const g = gym(id);
    const c = g && clasesDe(g).find(x => x.clave === clave);
    if (!c || recordadas.has(clave)) continue;
    const falta = c.ini - ahora;
    if (falta <= 15 && falta > -5) {
      recordadas.add(clave);
      notifica(`${c.nombre} empieza en ${Math.max(0, falta)} min`, `${g.nombre} · ${c.sala} con ${c.monitor} · tienes plaza`, g.id);
      return true;
    }
  }
  return false;
}

// ---------- Avísame: aviso cuando se vacíe o reservar hora ----------
function pintaBotonAviso(g) {
  const boton = $('avisame');
  const texto = reserva && reserva.id === g.id ? `Reserva ${formatoHora(reserva.min)}`
    : aviso && aviso.id === g.id ? formatoHora(aviso.min) : 'Avísame';
  boton.setAttribute('aria-pressed', String(texto !== 'Avísame'));
  $('texto-aviso').textContent = texto;
}
let temporizadorToast;
function muestraToast(texto) {
  const t = $('toast');
  t.textContent = texto;
  t.hidden = false;
  clearTimeout(temporizadorToast);
  temporizadorToast = setTimeout(() => { t.hidden = true; }, 2800);
}

let franjaElegida = null;
function abreAviso() {
  const g = actual;
  const ahora = minutosAhora();
  const cerradoAhora = !abierto(g, ahora);
  const mejor = cerradoAhora || nivel(enDirecto(g)) !== 'verde' ? mejorHora(g, ahora) : null;
  $('titulo-aviso').textContent = g.nombre;

  // Opción 1: avisar cuando se vacíe
  const op1 = $('opcion-vaciar');
  const avisoActivo = aviso && aviso.id === g.id;
  op1.disabled = !mejor && !avisoActivo;
  op1.setAttribute('aria-pressed', String(!!avisoActivo));
  $('texto-vaciar').textContent = avisoActivo ? `Activado: te avisamos a las ${formatoHora(aviso.min)}. Toca para cancelarlo.`
    : mejor ? `Te mandamos una notificación cuando esté en verde (previsto a las ${formatoHora(mejor.min)}).`
      : cerradoAhora ? `Ahora está cerrado. ${textoApertura(g, ahora)}.` : 'Ahora mismo ya está en verde: puedes ir ya.';

  // Opción 2: reservar hora
  const reservaActiva = reserva && reserva.id === g.id;
  franjaElegida = reservaActiva ? reserva.min : null;
  const { abre, cierra } = horario(g);
  const primera = Math.max(Math.ceil((ahora + 1) / 30) * 30, Math.ceil(abre / 30) * 30);
  const franjas = [];
  for (let m = primera; m <= cierra - 30 && franjas.length < 7; m += 30) franjas.push(m);
  const otraMin = reservaActiva && !franjas.includes(reserva.min) ? reserva.min : null;
  $('franjas').innerHTML = franjas.map(m => {
    const v = ocupacion(g, m);
    const apuntados = Math.max(1, Math.round(g.aforo * v / 100 * 0.25));
    return `<button class="franja" data-min="${m}" aria-pressed="${m === franjaElegida}">
      <b>${formatoHora(m)}</b><span><span class="punto" style="color:${COLOR[nivel(v)]}"></span>${v} %</span>
      <small>${apuntados} reservas</small></button>`;
  }).join('') + (franjas.length ? '' : `<p class="suave franjas-vacio">Hoy ya ha cerrado. ${textoApertura(g, ahora)}.</p>`) + `<button ${franjas.length ? '' : 'hidden'} class="franja franja-otra" aria-pressed="${otraMin !== null}" aria-expanded="false" aria-controls="desplegable-otra">
      <b>Otra <svg class="flecha" viewBox="0 0 24 24" aria-hidden="true"><path d="M6 9l6 6 6-6"/></svg></b>
      <span id="otra-info">${otraMin !== null ? formatoHora(otraMin) : 'Elige hora'}</span></button>`;
  pintaDesplegableOtra(g, ahora);
  $('cancelar-reserva').hidden = !reservaActiva;
  actualizaBotonReserva();
  abreHoja('hoja-aviso');
}
function actualizaBotonReserva() {
  const b = $('confirmar-reserva');
  const reservaActiva = reserva && reserva.id === actual.id && reserva.min === franjaElegida;
  b.disabled = franjaElegida === null || reservaActiva;
  b.textContent = franjaElegida === null ? 'Elige una hora'
    : reservaActiva ? `Reservado a las ${formatoHora(franjaElegida)}` : `Reservar a las ${formatoHora(franjaElegida)}`;
}
$('avisame').addEventListener('click', () => { vibra(10); abreAviso(); });
$('opcion-vaciar').addEventListener('click', () => {
  const g = actual;
  if (aviso && aviso.id === g.id) {
    aviso = null;
    muestraToast('Aviso cancelado');
  } else {
    const mejor = mejorHora(g, minutosAhora());
    if (!mejor) return;
    aviso = { id: g.id, min: mejor.min };
    vibra(10);
    muestraToast(`Te avisamos a las ${formatoHora(mejor.min)}, cuando ${g.nombre} esté en verde`);
  }
  cierraHojas();
  pintaPantalla(pantallaActual);
});
// «Otra»: desplegable con todas las horas, desde la apertura hasta el cierre del gimnasio
function pintaDesplegableOtra(g, ahora) {
  const { abre, cierra } = horario(g);
  const cont = $('desplegable-otra');
  cont.hidden = true;
  let html = '';
  for (let m = abre; m <= cierra - 30; m += 15) {
    const v = ocupacion(g, m);
    const pasada = m <= ahora;
    html += `<button class="opcion-hora" data-min="${m}" ${pasada ? 'disabled' : ''} aria-pressed="${m === franjaElegida}">
      <b>${formatoHora(m)}</b>
      <span class="opcion-hora-barra"><span style="--v:${Math.max(0.04, v / 100)};--c:${COLOR[nivel(v)]}"></span></span>
      <span>${pasada ? 'Pasada' : v + ' %'}</span></button>`;
  }
  cont.innerHTML = `<p class="suave">Abierto de ${g.horario.replace('–', ' a ')}</p>` + html;
}
function abreDesplegableOtra(abrir) {
  const cont = $('desplegable-otra');
  const boton = document.querySelector('.franja-otra');
  cont.hidden = !abrir;
  if (boton) boton.setAttribute('aria-expanded', String(abrir));
  if (!abrir) return;
  // Se abre en la hora elegida o en la primera libre
  const objetivo = cont.querySelector('.opcion-hora[aria-pressed="true"]') || cont.querySelector('.opcion-hora:not(:disabled)');
  requestAnimationFrame(() => {
    if (objetivo) cont.scrollTop = objetivo.offsetTop - 8;
    cont.scrollIntoView({ block: 'nearest' });
  });
}
function quitaSeleccion() {
  franjaElegida = null;
  todos('.franja, .opcion-hora').forEach(x => x.setAttribute('aria-pressed', 'false'));
  $('otra-info').textContent = 'Elige hora';
  vibra(5);
  actualizaBotonReserva();
}
$('desplegable-otra').addEventListener('click', e => {
  const b = e.target.closest('.opcion-hora');
  if (!b || b.disabled) return;
  const min = Number(b.dataset.min);
  // Segundo clic en la misma hora: se quita la selección
  if (b.getAttribute('aria-pressed') === 'true') {
    quitaSeleccion();
    abreDesplegableOtra(false);
    return;
  }
  franjaElegida = min;
  const v = ocupacion(actual, min);
  $('otra-info').innerHTML = `<span class="punto" style="color:${COLOR[nivel(v)]}"></span>${formatoHora(min)} · ${v} %`;
  todos('.franja').forEach(x => x.setAttribute('aria-pressed', String(x.classList.contains('franja-otra'))));
  todos('.opcion-hora').forEach(x => x.setAttribute('aria-pressed', String(x === b)));
  abreDesplegableOtra(false);
  vibra(8);
  actualizaBotonReserva();
});
$('franjas').addEventListener('click', e => {
  const b = e.target.closest('.franja');
  if (!b) return;
  if (b.classList.contains('franja-otra')) {
    vibra(8);
    abreDesplegableOtra($('desplegable-otra').hidden);
    return;
  }
  abreDesplegableOtra(false);
  // Segundo clic en la misma franja: se quita la selección
  if (b.getAttribute('aria-pressed') === 'true') { quitaSeleccion(); return; }
  todos('.opcion-hora').forEach(x => x.setAttribute('aria-pressed', 'false'));
  $('otra-info').textContent = 'Elige hora';
  franjaElegida = Number(b.dataset.min);
  todos('.franja').forEach(x => x.setAttribute('aria-pressed', String(x === b)));
  vibra(8);
  actualizaBotonReserva();
});
$('confirmar-reserva').addEventListener('click', () => {
  if (franjaElegida === null) return;
  const g = actual;
  // Los recordatorios que ya han pasado no se envían
  const falta = franjaElegida - minutosAhora();
  reserva = { id: g.id, min: franjaElegida, hechos: [30, 15, 5].filter(t => falta <= t) };
  vibra([12, 40, 12]);
  cierraHojas();
  muestraToast(`Reserva en ${g.nombre} a las ${formatoHora(franjaElegida)}. Te recordamos 30, 15 y 5 min antes`);
  pintaPantalla(pantallaActual);
});
$('cancelar-reserva').addEventListener('click', () => {
  reserva = null;
  cierraHojas();
  muestraToast('Reserva cancelada');
  pintaPantalla(pantallaActual);
});

// Notificación del móvil (se reutiliza para avisos y recordatorios)
function notifica(titulo, cuerpo, gymId) {
  $('noti-titulo').textContent = titulo;
  $('noti-cuerpo').textContent = cuerpo;
  $('notificacion').dataset.gym = gymId;
  setTimeout(() => {
    $('notificacion').hidden = false;
    vibra([20, 60, 20]);
    clearTimeout(notifica.t);
    notifica.t = setTimeout(() => { $('notificacion').hidden = true; }, 7000);
  }, 700);
}
function compruebaAvisos() {
  if (!$('notificacion').hidden) return;
  if (compruebaClases()) return;
  if (aviso) {
    const g = gym(aviso.id);
    const p = enDirecto(g);
    if (nivel(p) === 'verde') {
      aviso = null;
      notifica(`${g.nombre} ya está en verde`, `${p} % de aforo · Es buen momento para ir`, g.id);
      pintaPantalla(pantallaActual);
      return;
    }
  }
  if (reserva) {
    const g = gym(reserva.id);
    const falta = reserva.min - minutosAhora();
    const pendientes = [30, 15, 5].filter(t => falta <= t && !reserva.hechos.includes(t));
    if (pendientes.length) {
      reserva.hechos.push(...pendientes);
      const t = Math.min(...pendientes); // si se han saltado varios, solo el más cercano
      const prevista = ocupacion(g, reserva.min);
      notifica(`Tu reserva en ${g.nombre}: quedan ${t} min`, `A las ${formatoHora(reserva.min)} · aforo previsto ${prevista} %`, g.id);
      pintaPantalla(pantallaActual);
    }
  }
}
$('notificacion').addEventListener('click', () => {
  $('notificacion').hidden = true;
  actual = gym($('notificacion').dataset.gym) || mio;
  cierraHojas();
  if (pantallaActual === 'detalle') pintaDetalle();
  else if (pantallaActual !== 'dentro') irA('detalle');
});

// ---------- Navegación entre pantallas ----------
let pantallaActual = 'inicio';
function irA(destino, atras = false) {
  const desde = $(pantallaActual);
  const hacia = $(destino);
  if (desde === hacia) return;
  hacia.scrollTop = 0;
  hacia.classList.toggle('fuera-der', !atras);
  hacia.classList.toggle('fuera-izq', atras);
  hacia.hidden = false;
  pintaPantalla(destino, true);
  requestAnimationFrame(() => requestAnimationFrame(() => {
    hacia.classList.remove('fuera-der', 'fuera-izq');
    desde.classList.add(atras ? 'fuera-der' : 'fuera-izq');
  }));
  const anterior = pantallaActual;
  pantallaActual = destino;
  setTimeout(() => {
    if (pantallaActual !== anterior) {
      desde.hidden = true;
      desde.classList.remove('fuera-der', 'fuera-izq');
    }
  }, 340);
}

function pintaPantalla(nombre, entrando = false) {
  if (nombre === 'inicio') pintaInicio();
  if (nombre === 'detalle') {
    if (entrando) {
      $('arco-grande').style.strokeDashoffset = '';
      $('pct-grande').dataset.valor = 0;
      todos('#barras .barra').forEach(b => b.style.setProperty('--v', 0.06));
      todos('#zonas .zona-relleno').forEach(r => r.style.setProperty('--v', 0.03));
      pintaHora();
      setTimeout(pintaDetalle, 140);
    } else {
      pintaDetalle();
    }
  }
  if (nombre === 'dentro') pintaDentro(entrando);
}

// ---------- Hojas inferiores ----------
function abreHoja(id) {
  const hoja = $(id);
  $('velo').hidden = false;
  hoja.hidden = false;
  hoja.scrollTop = 0;
  hoja.classList.remove('abierta');
  void hoja.offsetWidth;
  hoja.classList.add('abierta');
}
function cierraHoja(id) {
  $(id).hidden = true;
  if (![...todos('.hoja')].some(h => !h.hidden)) $('velo').hidden = true;
}
function cierraHojas() {
  todos('.hoja').forEach(h => { h.hidden = true; });
  $('velo').hidden = true;
}
const hojaArriba = () => [...todos('.hoja')].reverse().find(h => !h.hidden);

// ---------- 3. Entrar (o editar): elegir grupo muscular y máquinas ----------
let elegidos = [];
let interesadas = new Set();
let modoGrupos = 'entrar';

function gymSesion() { return modoGrupos === 'editar' && dentro ? gym(dentro.id) : actual; }

function preparaGrupos(modo) {
  modoGrupos = modo;
  const g = gymSesion();
  const total = enDirecto(g);
  elegidos = modo === 'editar' ? dentro.grupos.slice() : [];
  interesadas = new Set(modo === 'editar' ? dentro.maquinas : []);
  $('titulo-grupos').textContent = modo === 'editar' ? 'Cambia tu entreno' : '¿Qué vas a entrenar?';
  $('texto-grupos').textContent = modo === 'editar' ? 'Añade lo que te apetezca o quita lo que ya has terminado.'
    : 'Toca uno o varios. Así sabemos cómo está cada zona.';
  $('grupos').innerHTML = ZONAS.map(z => {
    const p = pctZona(z, total, g);
    return `<button class="grupo" data-id="${z.id}" aria-pressed="${elegidos.includes(z.id)}">
      <span>${z.nombre}</span>
      <span class="grupo-pct"><span class="punto" style="color:${COLOR[nivel(p)]}"></span>${p} %</span></button>`;
  }).join('');
  actualizaBotonEntrada();
}
function actualizaBotonEntrada() {
  const b = $('confirmar-entrada');
  b.disabled = elegidos.length === 0;
  const nombres = ZONAS.filter(z => elegidos.includes(z.id)).map(z => z.nombre).join(' y ');
  b.textContent = elegidos.length === 0 ? 'Elige al menos uno'
    : `${modoGrupos === 'editar' ? 'Guardar' : 'Entrar'} · ${nombres}`;
  // Solo cuentan las máquinas de los grupos elegidos
  const validas = new Set(maquinasPara(gymSesion(), elegidos).map(m => m.id));
  interesadas = new Set([...interesadas].filter(id => validas.has(id)));
  const bm = $('ver-maquinas');
  bm.disabled = elegidos.length === 0;
  $('texto-maquinas').textContent = interesadas.size ? `Máquinas · ${interesadas.size}` : 'Máquinas';
}
$('grupos').addEventListener('click', e => {
  const b = e.target.closest('.grupo');
  if (!b) return;
  const id = b.dataset.id;
  const activo = b.getAttribute('aria-pressed') === 'true';
  b.setAttribute('aria-pressed', String(!activo));
  elegidos = activo ? elegidos.filter(x => x !== id) : elegidos.concat(id);
  vibra(8);
  actualizaBotonEntrada();
});
$('entrar').addEventListener('click', () => {
  vibra(10);
  preparaGrupos('entrar');
  abreHoja('hoja-grupos');
});
$('editar-grupos').addEventListener('click', () => {
  if (!dentro) return;
  vibra(10);
  preparaGrupos('editar');
  abreHoja('hoja-grupos');
});
$('confirmar-entrada').addEventListener('click', () => {
  if (!elegidos.length) return;
  const orden = ZONAS.map(z => z.id).filter(id => elegidos.includes(id));
  if (modoGrupos === 'editar' && dentro) {
    dentro.grupos = orden;
    dentro.maquinas = [...interesadas];
    vibra([12, 40, 12]);
    cierraHojas();
    pintaDentro(true);
    muestraToast(`Ahora entrenas ${nombresGrupos(orden)}`);
    return;
  }
  const g = actual;
  dentro = {
    id: g.id,
    grupos: orden,
    maquinas: [...interesadas],
    desde: Date.now(),
    minutoEntrada: minutosAhora(),
  };
  // Si tenía reserva en este gimnasio, se marca la asistencia
  const asistencia = reserva && reserva.id === g.id;
  if (asistencia) reserva = null;
  if (aviso && aviso.id === g.id) aviso = null;
  vibra([12, 40, 12]);
  cierraHojas();
  irA('dentro');
  if (asistencia) setTimeout(() => muestraToast('Asistencia marcada: has llegado a tu reserva'), 400);
});

// Máquinas de los grupos elegidos
function abreMaquinas() {
  const g = gymSesion();
  const total = enDirecto(g);
  $('titulo-maquinas').textContent = `Máquinas para ${nombresGrupos(ZONAS.map(z => z.id).filter(id => elegidos.includes(id)))}`;
  $('texto-maquinas-hoja').textContent = `En ${g.nombre}. Marca las que te interesan y las tendrás a mano dentro.`;
  const lista = maquinasPara(g, elegidos);
  $('lista-maquinas').innerHTML = ZONAS.filter(z => elegidos.includes(z.id)).map(z => {
    const deEste = lista.filter(m => m.grupos.includes(z.id));
    if (!deEste.length) return '';
    return `<h4>${z.nombre}</h4>` + deEste.map(m => {
      const t = textoLibres(m, g, total);
      return `<button class="maquina" data-id="${m.id}" aria-pressed="${interesadas.has(m.id)}">
        <span class="maquina-texto"><b>${m.nombre}</b>
        <span><span class="punto" style="color:${COLOR[t.nivel]}"></span>${t.texto} · ${m.n} ${m.n === 1 ? 'unidad' : 'unidades'}</span></span>
        <svg class="estrella" viewBox="0 0 24 24" aria-hidden="true"><path d="M12 3.5l2.6 5.3 5.9.9-4.3 4.1 1 5.8-5.2-2.7-5.2 2.7 1-5.8-4.3-4.1 5.9-.9z"/></svg>
      </button>`;
    }).join('');
  }).join('');
  actualizaListoMaquinas();
  abreHoja('hoja-maquinas');
}
function actualizaListoMaquinas() {
  $('listo-maquinas').textContent = interesadas.size ? `Listo · ${interesadas.size} marcadas` : 'Listo';
}
$('ver-maquinas').addEventListener('click', () => { if (elegidos.length) { vibra(8); abreMaquinas(); } });
$('lista-maquinas').addEventListener('click', e => {
  const b = e.target.closest('.maquina');
  if (!b) return;
  const id = b.dataset.id;
  // Una máquina sirve para varios grupos: se marcan todas sus copias en la lista
  const activo = interesadas.has(id);
  if (activo) interesadas.delete(id); else interesadas.add(id);
  todos(`.maquina[data-id="${id}"]`).forEach(x => x.setAttribute('aria-pressed', String(!activo)));
  vibra(8);
  actualizaListoMaquinas();
});
$('listo-maquinas').addEventListener('click', () => {
  cierraHoja('hoja-maquinas');
  actualizaBotonEntrada();
});

// ---------- 4. Dentro del gimnasio ----------
function textoDuracion(ms) {
  const s = Math.floor(ms / 1000);
  const extra = Math.max(0, minutosAhora() - (dentro ? dentro.minutoEntrada : 0)) * 60;
  const t = s + extra;
  const h = Math.floor(t / 3600);
  const m = Math.floor((t % 3600) / 60);
  const ss = t % 60;
  return h ? `${h}:${String(m).padStart(2, '0')}:${String(ss).padStart(2, '0')}` : `${String(m).padStart(2, '0')}:${String(ss).padStart(2, '0')}`;
}
function pintaDentro(entrando = false) {
  ambiente(COLOR.verde);
  if (!dentro) return;
  pintaHora();
  const g = gym(dentro.id);
  const total = enDirecto(g);
  $('gym-dentro').textContent = g.nombre;
  $('hoy-entrenas').textContent = `Hoy: ${nombresGrupos(dentro.grupos)}`;
  $('total-dentro').textContent = `Total ${total} %`;
  $('cronometro').textContent = textoDuracion(Date.now() - dentro.desde);

  const cont = $('mis-zonas');
  const ids = dentro.grupos.join();
  if (entrando || cont.dataset.ids !== ids) {
    cont.dataset.ids = ids;
    cont.innerHTML = dentro.grupos.map((id, i) => `<div class="mi-zona escalona" style="--i:${i}" data-id="${id}">
        <span class="mi-zona-icono" aria-hidden="true"></span>
        <span class="mi-zona-texto"><b>${zona(id).nombre}</b><span></span></span>
        <span class="mi-zona-pct"></span></div>`).join('');
  }
  [...cont.children].forEach(el => {
    const p = pctZona(zona(el.dataset.id), total, g);
    el.querySelector('.mi-zona-icono').style.setProperty('--c', COLOR[nivel(p)]);
    el.querySelector('.mi-zona-icono').style.setProperty('--v', p / 100);
    el.querySelector('.mi-zona-texto span').textContent = TEXTO_ZONA[nivel(p)];
    el.querySelector('.mi-zona-pct').textContent = p + ' %';
  });

  // Tus máquinas marcadas
  const bloque = $('bloque-maquinas');
  bloque.hidden = !dentro.maquinas.length;
  $('mis-maquinas').innerHTML = dentro.maquinas.map(id => {
    const m = { id, n: g.maquinas[id], ...MAQUINAS[id] };
    const t = textoLibres(m, g, total);
    return `<div class="mi-maquina"><span class="punto" style="color:${COLOR[t.nivel]}"></span>
      <b>${m.nombre}</b><span class="suave">${t.texto}</span></div>`;
  }).join('');

  pintaZonas($('zonas-dentro'), g, total, dentro.grupos);
}
setInterval(() => {
  if (dentro && pantallaActual === 'dentro') $('cronometro').textContent = textoDuracion(Date.now() - dentro.desde);
}, 1000);

// ---------- 5. Salir ----------
$('salir').addEventListener('click', () => {
  if (!dentro) return;
  const g = gym(dentro.id);
  const seg = Math.floor((Date.now() - dentro.desde) / 1000) + Math.max(0, minutosAhora() - dentro.minutoEntrada) * 60;
  const duracion = Math.max(1, Math.round(seg / 60)) + ' min';
  const nombres = nombresGrupos(dentro.grupos);
  const antes = enDirecto(g);
  dentro = null; // al salir dejas de contar en el aforo
  const total = Math.min(antes - 1, enDirecto(g));
  $('cifra-tiempo').textContent = duracion;
  $('cifra-espera').textContent = '0 min';
  $('texto-salida').textContent = `Has entrenado ${nombres}. Al salir, el aforo de ${g.nombre} baja a ${total} %.`;
  vibra([12, 40, 12]);
  abreHoja('hoja-salida');
});
$('terminar').addEventListener('click', () => {
  cierraHojas();
  irA('inicio', true);
});

// ---------- Eventos de navegación ----------
$('mi-gimnasio').addEventListener('click', () => { actual = mio; irA('detalle'); });
$('lista').addEventListener('click', e => {
  const fila = e.target.closest('.fila');
  if (!fila) return;
  actual = gym(fila.dataset.id);
  irA('detalle');
  if (orden === 'clases') {
    const c = proximaClase(actual, tipoClase);
    setTimeout(() => {
      const li = c && document.querySelector(`.clase-boton[data-clave="${c.clave}"]`);
      const objetivo = li ? li.closest('.clase') : $('bloque-clases');
      objetivo.scrollIntoView({ behavior: sinMovimiento() ? 'auto' : 'smooth', block: 'center' });
      if (li) { objetivo.classList.add('destacada'); setTimeout(() => objetivo.classList.remove('destacada'), 1600); }
    }, 450);
  }
});
todos('[data-volver]').forEach(b => b.addEventListener('click', () => irA('inicio', true)));
function cierraArriba() {
  const h = hojaArriba();
  if (!h || h.id === 'hoja-salida') return false;
  if (h.id === 'hoja-maquinas') { cierraHoja(h.id); actualizaBotonEntrada(); } else cierraHoja(h.id);
  return true;
}
$('velo').addEventListener('click', cierraArriba);
document.addEventListener('keydown', e => {
  if (e.key !== 'Escape') return;
  if (!cierraArriba() && pantallaActual === 'detalle') irA('inicio', true);
});

// ---------- Panel de demo: 3 toques en el logo ----------
let toques = [];
$('logo').addEventListener('click', () => {
  const ahora = Date.now();
  toques = toques.filter(t => ahora - t < 700).concat(ahora);
  if (toques.length >= 3) { toques = []; $('panel-demo').hidden = !$('panel-demo').hidden; }
});
function marcaHoraElegida() {
  todos('.opciones-hora button').forEach(b => b.classList.toggle('elegida', b.dataset.hora === horaDemo));
}
function cambiaHora(nueva) {
  horaDemo = nueva;
  guarda('aforoya-hora', horaDemo);
  marcaHoraElegida();
  vaiven = {};
  pintaPantalla(pantallaActual);
  compruebaAvisos();
}
document.querySelector('.opciones-hora').addEventListener('click', e => {
  const b = e.target.closest('button');
  if (!b) return;
  cambiaHora(b.dataset.hora);
  setTimeout(() => { $('panel-demo').hidden = true; }, 250);
});
// Adelantar el reloj para enseñar los recordatorios de la reserva
document.querySelector('.opciones-salto').addEventListener('click', e => {
  const b = e.target.closest('button');
  if (!b) return;
  const m = Math.min(23 * 60 + 59, minutosAhora() + Number(b.dataset.salto));
  cambiaHora(formatoHora(m));
});
$('reiniciar').addEventListener('click', () => {
  horaDemo = '19:00';
  guarda('aforoya-hora', horaDemo);
  dentro = null;
  aviso = null;
  reserva = null;
  clasesReservadas.clear();
  recordadas.clear();
  guardaClases();
  vaiven = {};
  marcaHoraElegida();
  cierraHojas();
  if (pantallaActual !== 'inicio') irA('inicio', true); else pintaInicio();
  $('panel-demo').hidden = true;
});

// ---------- "En directo": cada pocos segundos entra o sale alguien ----------
setInterval(() => {
  GIMNASIOS.forEach(g => {
    vaiven[g.id] = Math.max(-2, Math.min(2, (vaiven[g.id] || 0) + (Math.random() < 0.5 ? -1 : 1)));
  });
  compruebaAvisos();
  if (hojaArriba()) return;
  pintaPantalla(pantallaActual);
}, 4000);

marcaHoraElegida();
pintaInicio();
