// AforoYa · MVP del Sprint 3
// Datos simulados: los tornos no están conectados; el aforo sale de un perfil por medias horas.

// Ocupación media (%) de Forma Lavapiés, de 6:00 a 23:30, cada media hora
const PERFIL = [8, 14, 26, 34, 40, 38, 32, 28, 24, 22, 20, 20, 22, 26, 30, 34, 36, 32,
  28, 30, 38, 48, 60, 72, 80, 86, 92, 88, 64, 35, 30, 22, 14, 8, 4, 2];

// Gimnasios ficticios en calles reales de Madrid
const GIMNASIOS = [
  { id: 'forma', nombre: 'Forma Lavapiés', calle: 'C/ de Argumosa', distancia: '400 m', aforo: 60, factor: 1, mio: true },
  { id: 'barrio', nombre: 'Barrio Fit', calle: 'C/ de Atocha', distancia: '650 m', aforo: 80, factor: 0.96 },
  { id: 'pulso', nombre: 'Pulso Gym', calle: 'C/ de Embajadores', distancia: '900 m', aforo: 70, factor: 0.8 },
  { id: 'nave', nombre: 'Nave 21', calle: 'Ronda de Valencia', distancia: '1,2 km', aforo: 90, factor: 0.41 },
];

const COLOR = { verde: '#3ddc84', amarillo: '#f5b82e', rojo: '#f0544f' };
const nivel = p => (p < 50 ? 'verde' : p < 80 ? 'amarillo' : 'rojo');
const TEXTO_ESTADO = { verde: 'Hay sitio', amarillo: 'Se está llenando', rojo: 'Lleno' };
const TEXTO_PILDORA = {
  verde: 'Hay sitio · entras sin esperar',
  amarillo: 'Se está llenando · alguna espera',
  rojo: 'Lleno · esperarás por las máquinas',
};

// ---------- Hora (real o simulada para la demo) ----------
let horaDemo = localStorage.getItem('aforoya-hora') || '19:00';
let aviso = JSON.parse(localStorage.getItem('aforoya-aviso') || 'null');

function minutosAhora() {
  if (horaDemo === 'real') {
    const d = new Date();
    return d.getHours() * 60 + d.getMinutes();
  }
  const [h, m] = horaDemo.split(':').map(Number);
  return h * 60 + m;
}
const formatoHora = min => `${Math.floor(min / 60)}:${String(min % 60).padStart(2, '0')}`;

// Ocupación prevista en un minuto del día (interpola entre medias horas)
function ocupacion(gimnasio, min) {
  const t = (min - 360) / 30;
  if (t <= 0) return Math.round(PERFIL[0] * gimnasio.factor);
  if (t >= PERFIL.length - 1) return Math.round(PERFIL[PERFIL.length - 1] * gimnasio.factor);
  const i = Math.floor(t);
  const v = PERFIL[i] + (PERFIL[i + 1] - PERFIL[i]) * (t - i);
  return Math.min(100, Math.round(v * gimnasio.factor));
}

// Primera media hora a partir de ahora con aforo verde
function mejorHora(gimnasio, ahora) {
  if (nivel(ocupacion(gimnasio, ahora)) === 'verde') return { min: ahora, pct: ocupacion(gimnasio, ahora), ya: true };
  for (let m = Math.ceil(ahora / 30) * 30; m <= 23 * 60; m += 30) {
    const p = ocupacion(gimnasio, m);
    if (nivel(p) === 'verde') return { min: m, pct: p, ya: false };
  }
  return null;
}

// ---------- Utilidades de animación ----------
const salida = t => 1 - Math.pow(1 - t, 3);
function cuenta(el, hasta, sufijo = ' %') {
  const desde = Number(el.dataset.valor || 0);
  el.dataset.valor = hasta;
  if (matchMedia('(prefers-reduced-motion: reduce)').matches || desde === hasta) {
    el.textContent = hasta + sufijo;
    return;
  }
  const inicio = performance.now();
  const paso = ahora => {
    const k = Math.min(1, (ahora - inicio) / 700);
    el.textContent = Math.round(desde + (hasta - desde) * salida(k)) + sufijo;
    if (k < 1) requestAnimationFrame(paso);
  };
  requestAnimationFrame(paso);
}
function pintaArco(arco, pct) {
  const r = Number(arco.getAttribute('r'));
  const largo = 2 * Math.PI * r;
  arco.style.strokeDasharray = largo;
  if (!arco.style.strokeDashoffset) arco.style.strokeDashoffset = largo;
  requestAnimationFrame(() => { arco.style.strokeDashoffset = largo * (1 - pct / 100); });
}

const $ = id => document.getElementById(id);
const mio = GIMNASIOS.find(g => g.mio);
let actual = mio;      // gimnasio abierto en el detalle
let vaivén = {};        // pequeño movimiento "en directo" por gimnasio

const ocupacionEnDirecto = g => Math.max(0, Math.min(100, ocupacion(g, minutosAhora()) + (vaivén[g.id] || 0)));

// ---------- Pantalla de inicio ----------
function pintaInicio() {
  const ahora = minutosAhora();
  $('hora').textContent = formatoHora(ahora);
  $('hora-2').textContent = formatoHora(ahora);

  const p = ocupacionEnDirecto(mio);
  const n = nivel(p);
  $('mi-gimnasio').style.setProperty('--estado', COLOR[n]);
  $('estado-mio').textContent = TEXTO_ESTADO[n];
  cuenta($('pct-mini'), p);
  pintaArco($('arco-mini'), p);

  const lista = $('lista');
  if (!lista.children.length) {
    GIMNASIOS.filter(g => !g.mio).forEach((g, i) => {
      const li = document.createElement('li');
      li.className = 'escalona';
      li.style.setProperty('--i', i + 1);
      li.innerHTML = `<button class="fila" data-id="${g.id}">
        <span class="punto"></span>
        <span class="fila-texto"><b>${g.nombre}</b><span>${g.calle} · ${g.distancia}</span></span>
        <span class="fila-pct"></span></button>`;
      lista.appendChild(li);
    });
  }
  lista.querySelectorAll('.fila').forEach(fila => {
    const g = GIMNASIOS.find(x => x.id === fila.dataset.id);
    const pg = ocupacionEnDirecto(g);
    fila.querySelector('.punto').style.background = COLOR[nivel(pg)];
    fila.querySelector('.fila-pct').textContent = pg + ' %';
  });

  const chip = $('aviso-chip');
  if (aviso) {
    $('aviso-chip-texto').textContent = `Te avisamos a las ${formatoHora(aviso.min)} · ${GIMNASIOS.find(g => g.id === aviso.id).nombre}`;
    chip.hidden = false;
  } else {
    chip.hidden = true;
  }
}

// ---------- Pantalla de detalle ----------
function pintaDetalle() {
  const g = actual;
  const ahora = minutosAhora();
  const p = ocupacionEnDirecto(g);
  const n = nivel(p);
  const detalle = $('detalle');
  detalle.style.setProperty('--estado', COLOR[n]);

  $('nombre-detalle').textContent = g.nombre;
  $('calle-detalle').textContent = `${g.calle} · ${g.distancia}`;
  cuenta($('pct-grande'), p);
  $('personas').textContent = `${Math.round(g.aforo * p / 100)} de ${g.aforo} personas`;
  $('pildora').textContent = TEXTO_PILDORA[n];
  pintaArco($('arco-grande'), p);

  // Barras de 17:00 a 22:30
  const barras = $('barras');
  const horas = $('horas');
  const mejor = mejorHora(g, ahora);
  const desde = 17 * 60;
  if (!barras.children.length) {
    for (let i = 0; i < 12; i++) {
      barras.appendChild(Object.assign(document.createElement('div'), { className: 'barra' }));
      horas.appendChild(document.createElement('span'));
    }
  }
  [...barras.children].forEach((b, i) => {
    const m = desde + i * 30;
    const v = ocupacion(g, m);
    b.style.setProperty('--c', COLOR[nivel(v)]);
    b.style.setProperty('--v', Math.max(0.06, v / 100));
    const esAhora = ahora >= m && ahora < m + 30;
    b.classList.toggle('ahora', esAhora);
    b.classList.toggle('mejor', !!mejor && !mejor.ya && mejor.min === m);
    const h = horas.children[i];
    h.textContent = i % 2 === 0 ? String(m / 60) : '';
    h.classList.toggle('marca', esAhora || (!!mejor && mejor.min === m));
    if (esAhora) h.textContent = 'Ahora';
    else if (mejor && !mejor.ya && mejor.min === m) h.textContent = formatoHora(m);
  });

  const boton = $('avisame');
  if (mejor && mejor.ya) {
    $('mejor-hora').textContent = 'Ahora es buen momento';
    $('mejor-pct').textContent = `${p} % · entras sin esperar`;
    boton.textContent = 'Voy ahora';
    boton.dataset.modo = 'ya';
  } else if (mejor) {
    $('mejor-hora').textContent = `Mejor a las ${formatoHora(mejor.min)}`;
    $('mejor-pct').textContent = `${mejor.pct} % previsto · entras sin esperar`;
    boton.textContent = `Avísame a las ${formatoHora(mejor.min)}`;
    boton.dataset.modo = 'aviso';
    boton.dataset.min = mejor.min;
  }
}

// ---------- Navegación ----------
function abreDetalle(g) {
  actual = g;
  const inicio = $('inicio');
  const detalle = $('detalle');
  detalle.classList.add('fuera-der');
  detalle.hidden = false;
  $('arco-grande').style.strokeDashoffset = '';
  $('pct-grande').dataset.valor = 0;
  pintaDetalle();
  [...$('barras').children].forEach(b => b.style.setProperty('--v', 0.06));
  requestAnimationFrame(() => requestAnimationFrame(() => {
    detalle.classList.remove('fuera-der');
    inicio.classList.add('fuera-izq');
    setTimeout(pintaDetalle, 120);
  }));
  setTimeout(() => { inicio.hidden = true; }, 330);
}

function vuelveInicio() {
  const inicio = $('inicio');
  const detalle = $('detalle');
  inicio.hidden = false;
  pintaInicio();
  requestAnimationFrame(() => {
    inicio.classList.remove('fuera-izq');
    detalle.classList.add('fuera-der');
  });
  setTimeout(() => { detalle.hidden = true; detalle.classList.remove('fuera-der'); }, 330);
}

// ---------- Hoja de confirmación ----------
function abreHoja(titulo, texto) {
  $('hoja-titulo').textContent = titulo;
  $('hoja-texto').textContent = texto;
  const hoja = $('hoja');
  $('velo').hidden = false;
  hoja.hidden = false;
  hoja.classList.remove('abierta');
  void hoja.offsetWidth;
  hoja.classList.add('abierta');
  $('hecho').focus({ preventScroll: true });
}
function cierraHoja() {
  $('hoja').hidden = true;
  $('velo').hidden = true;
  vuelveInicio();
}

$('avisame').addEventListener('click', () => {
  const boton = $('avisame');
  if (navigator.vibrate) navigator.vibrate(12);
  if (boton.dataset.modo === 'ya') {
    abreHoja('¡A entrenar!', `${actual.nombre} está en verde ahora mismo. Entras sin esperar.`);
    return;
  }
  const min = Number(boton.dataset.min);
  aviso = { id: actual.id, min };
  localStorage.setItem('aforoya-aviso', JSON.stringify(aviso));
  abreHoja(`Te avisamos a las ${formatoHora(min)}`, `Cuando ${actual.nombre} esté en verde te llega una notificación.`);
});
$('hecho').addEventListener('click', cierraHoja);
$('velo').addEventListener('click', cierraHoja);
$('mi-gimnasio').addEventListener('click', () => abreDetalle(mio));
$('volver').addEventListener('click', vuelveInicio);
$('lista').addEventListener('click', e => {
  const fila = e.target.closest('.fila');
  if (fila) abreDetalle(GIMNASIOS.find(g => g.id === fila.dataset.id));
});
document.addEventListener('keydown', e => {
  if (e.key === 'Escape') {
    if (!$('hoja').hidden) cierraHoja();
    else if (!$('detalle').hidden) vuelveInicio();
  }
});

// ---------- Notificación simulada ----------
let temporizadorNotif;
function compruebaAviso() {
  if (!aviso || minutosAhora() < aviso.min) return;
  const g = GIMNASIOS.find(x => x.id === aviso.id);
  $('notif-texto').textContent = `${g.nombre} está en verde: ${ocupacion(g, minutosAhora())} %. ¡Es tu momento!`;
  aviso = null;
  localStorage.removeItem('aforoya-aviso');
  setTimeout(() => {
    $('notificacion').hidden = false;
    if (navigator.vibrate) navigator.vibrate([20, 60, 20]);
  }, 600);
  clearTimeout(temporizadorNotif);
  temporizadorNotif = setTimeout(() => { $('notificacion').hidden = true; }, 6500);
}
$('notificacion').addEventListener('click', () => {
  $('notificacion').hidden = true;
  abreDetalle(GIMNASIOS.find(g => g.mio));
});

// ---------- Panel de demo: 3 toques en el logo ----------
let toques = [];
$('logo').addEventListener('click', () => {
  const ahora = Date.now();
  toques = toques.filter(t => ahora - t < 700).concat(ahora);
  if (toques.length >= 3) {
    toques = [];
    $('panel-demo').hidden = !$('panel-demo').hidden;
  }
});
function marcaHoraElegida() {
  document.querySelectorAll('.opciones-hora button').forEach(b => b.classList.toggle('elegida', b.dataset.hora === horaDemo));
}
document.querySelector('.opciones-hora').addEventListener('click', e => {
  const b = e.target.closest('button');
  if (!b) return;
  horaDemo = b.dataset.hora;
  localStorage.setItem('aforoya-hora', horaDemo);
  marcaHoraElegida();
  vaivén = {};
  pintaInicio();
  if (!$('detalle').hidden) pintaDetalle();
  setTimeout(() => { $('panel-demo').hidden = true; }, 250);
  compruebaAviso();
});
$('reiniciar').addEventListener('click', () => {
  aviso = null;
  localStorage.removeItem('aforoya-aviso');
  horaDemo = '19:00';
  localStorage.setItem('aforoya-hora', horaDemo);
  marcaHoraElegida();
  $('notificacion').hidden = true;
  if (!$('detalle').hidden) vuelveInicio();
  pintaInicio();
  $('panel-demo').hidden = true;
});

// ---------- "En directo": cada pocos segundos entra o sale alguien ----------
setInterval(() => {
  GIMNASIOS.forEach(g => {
    const v = (vaivén[g.id] || 0) + (Math.random() < 0.5 ? -1 : 1);
    vaivén[g.id] = Math.max(-2, Math.min(2, v));
  });
  if (!$('inicio').hidden) pintaInicio();
  if (!$('detalle').hidden) {
    const p = ocupacionEnDirecto(actual);
    cuenta($('pct-grande'), p);
    $('personas').textContent = `${Math.round(actual.aforo * p / 100)} de ${actual.aforo} personas`;
    pintaArco($('arco-grande'), p);
  }
  compruebaAviso();
}, 4000);

marcaHoraElegida();
pintaInicio();
compruebaAviso();
