// AforoYa · MVP del Sprint 3
// Happy path: inicio → gimnasio (aforo en directo, zonas y previsión) → entrar eligiendo grupo → dentro → salir.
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

const COLOR = { verde: '#3ddc84', amarillo: '#f5b82e', rojo: '#f0544f' };
// El fondo se tiñe con el color del aforo
const ambiente = c => document.querySelector('.telefono').style.setProperty('--ambiente', c);
const nivel = p => (p < 50 ? 'verde' : p < 80 ? 'amarillo' : 'rojo');
const TEXTO_ESTADO = { verde: 'Hay sitio', amarillo: 'Se está llenando', rojo: 'Lleno' };
const TEXTO_ZONA = { verde: 'Máquinas libres', amarillo: 'Alguna espera', rojo: 'Mucha espera' };

const $ = id => document.getElementById(id);
const todos = sel => document.querySelectorAll(sel);

// ---------- Hora (real o simulada para la demo) ----------
let horaDemo = localStorage.getItem('aforoya-hora') || '19:00';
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
  return Math.min(100, Math.round(v * g.factor));
}

let vaiven = {};          // pequeño movimiento "en directo" por gimnasio
let aviso = null;        // { id, min } cuando Lucía pide que la avisen
let dentro = null;        // { grupos: [...], desde: ms, zonaPct } mientras Lucía está dentro

function enDirecto(g) {
  let p = ocupacion(g, minutosAhora()) + (vaiven[g.id] || 0);
  if (dentro && g.mio) p += Math.round(100 / g.aforo); // tu entrada también cuenta
  return Math.max(0, Math.min(100, p));
}
const pctZona = (z, total) => Math.max(0, Math.min(100, Math.round(total * z.peso)));

function mejorHora(g, ahora) {
  for (let m = Math.ceil(ahora / 30) * 30; m <= 23 * 60; m += 30) {
    const p = ocupacion(g, m);
    if (nivel(p) === 'verde') return { min: m, pct: p };
  }
  return null;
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
function pintaZonas(contenedor, total, excluir = []) {
  const lista = ZONAS.filter(z => !excluir.includes(z.id));
  if (contenedor.children.length !== lista.length) {
    contenedor.innerHTML = lista.map(z => `<div class="zona" data-id="${z.id}">
      <div class="zona-fila"><span>${z.nombre}</span><span></span></div>
      <div class="zona-pista"><div class="zona-relleno" style="--v:0"></div></div></div>`).join('');
  }
  requestAnimationFrame(() => {
    [...contenedor.children].forEach(el => {
      const z = ZONAS.find(x => x.id === el.dataset.id);
      const p = pctZona(z, total);
      el.querySelector('.zona-fila span:last-child').textContent = p + ' %';
      const r = el.querySelector('.zona-relleno');
      r.style.setProperty('--c', COLOR[nivel(p)]);
      r.style.setProperty('--v', Math.max(0.03, p / 100));
    });
  });
}

// ---------- 1. Inicio ----------
const mio = GIMNASIOS.find(g => g.mio);
let actual = mio;

function pintaHora() { todos('.hora').forEach(h => { h.textContent = formatoHora(minutosAhora()); }); }

function pintaInicio() {
  pintaHora();
  const p = enDirecto(mio);
  const n = nivel(p);
  $('mi-gimnasio').style.setProperty('--estado', COLOR[n]);
  ambiente(COLOR[n]);
  const chip = $('aviso-mio');
  chip.hidden = !(aviso && aviso.id === mio.id);
  if (!chip.hidden) chip.textContent = `Te avisamos a las ${formatoHora(aviso.min)}`;
  $('estado-mio').textContent = TEXTO_ESTADO[n];
  cuenta($('pct-mini'), p);
  pintaArco($('arco-mini'), p);

  const lista = $('lista');
  if (!lista.children.length) {
    GIMNASIOS.filter(g => !g.mio).forEach((g, i) => {
      const li = document.createElement('li');
      li.className = 'escalona';
      li.style.setProperty('--i', i + 1);
      li.innerHTML = `<button class="fila" data-id="${g.id}"><span class="punto"></span>
        <span class="fila-texto"><b>${g.nombre}</b><span>${g.calle} · ${g.distancia}</span></span>
        <span class="fila-pct"></span></button>`;
      lista.appendChild(li);
    });
  }
  lista.querySelectorAll('.fila').forEach(fila => {
    const g = GIMNASIOS.find(x => x.id === fila.dataset.id);
    const pg = enDirecto(g);
    fila.querySelector('.punto').style.color = COLOR[nivel(pg)];
    fila.querySelector('.fila-pct').textContent = pg + ' %';
  });
}

// ---------- 2. Gimnasio ----------
function pintaDetalle() {
  const g = actual;
  const ahora = minutosAhora();
  const p = enDirecto(g);
  const n = nivel(p);
  $('detalle').style.setProperty('--estado', COLOR[n]);
  ambiente(COLOR[n]);
  $('nombre-detalle').textContent = g.nombre;
  $('calle-detalle').textContent = `${g.calle} · ${g.distancia}`;
  cuenta($('pct-grande'), p);
  $('personas').textContent = `${Math.round(g.aforo * p / 100)} de ${g.aforo} personas`;
  $('pildora').textContent = TEXTO_ESTADO[n];
  pintaArco($('arco-grande'), p);
  pintaZonas($('zonas'), p);

  // Previsión de 17:00 a 22:30
  const barras = $('barras');
  const horas = $('horas');
  const mejor = nivel(p) === 'verde' ? null : mejorHora(g, ahora);
  $('mejor').textContent = mejor ? `Mejor a las ${formatoHora(mejor.min)} · ${mejor.pct} %` : 'Ahora es buen momento';
  pintaBotonAviso(g, mejor);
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
    const esMejor = !!mejor && mejor.min === m;
    b.style.setProperty('--c', COLOR[nivel(v)]);
    b.style.setProperty('--v', Math.max(0.06, v / 100));
    b.classList.toggle('ahora', esAhora);
    b.classList.toggle('mejor', esMejor);
    const h = horas.children[i];
    h.classList.toggle('marca', esAhora || esMejor);
    h.textContent = esAhora ? 'Ahora' : esMejor ? formatoHora(m) : (i % 2 === 0 ? String(m / 60) : '');
  });
  // Que las etiquetas marcadas no se pisen con las vecinas
  [...horas.children].forEach((h, i) => {
    const vecinaMarcada = [i - 1, i + 1].some(j => horas.children[j] && horas.children[j].classList.contains('marca'));
    if (vecinaMarcada && !h.classList.contains('marca')) h.textContent = '';
  });
}


// ---------- Avísame: notificación cuando el gimnasio pase a verde ----------
function pintaBotonAviso(g, mejor) {
  const boton = $('avisame');
  const activo = !!aviso && aviso.id === g.id;
  boton.hidden = !mejor && !activo;
  boton.setAttribute('aria-pressed', activo);
  $('texto-aviso').textContent = activo ? formatoHora(aviso.min) : 'Avísame';
}
let temporizadorToast;
function muestraToast(texto) {
  const t = $('toast');
  t.textContent = texto;
  t.hidden = false;
  clearTimeout(temporizadorToast);
  temporizadorToast = setTimeout(() => { t.hidden = true; }, 2600);
}
$('avisame').addEventListener('click', () => {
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
  pintaDetalle();
});
function compruebaAviso() {
  if (!aviso || !$('notificacion').hidden) return;
  const g = GIMNASIOS.find(x => x.id === aviso.id);
  const p = enDirecto(g);
  if (nivel(p) !== 'verde') return;
  $('noti-titulo').textContent = `${g.nombre} ya está en verde`;
  $('noti-cuerpo').textContent = `${p} % de aforo · Es buen momento para ir`;
  aviso = null;
  setTimeout(() => {
    $('notificacion').hidden = false;
    vibra([20, 60, 20]);
    setTimeout(() => { $('notificacion').hidden = true; }, 7000);
  }, 700);
  pintaPantalla(pantallaActual);
}
$('notificacion').addEventListener('click', () => {
  $('notificacion').hidden = true;
  const id = $('noti-titulo').textContent;
  actual = GIMNASIOS.find(g => id.startsWith(g.nombre)) || mio;
  cierraHojas();
  if (pantallaActual === 'detalle') pintaDetalle(); else irA('detalle');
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
  hoja.classList.remove('abierta');
  void hoja.offsetWidth;
  hoja.classList.add('abierta');
}
function cierraHojas() {
  todos('.hoja').forEach(h => { h.hidden = true; });
  $('velo').hidden = true;
}

// ---------- 3. Entrar: elegir grupo muscular ----------
let elegidos = [];
function preparaGrupos() {
  const total = enDirecto(actual);
  $('grupos').innerHTML = ZONAS.map(z => {
    const p = pctZona(z, total);
    return `<button class="grupo" data-id="${z.id}" aria-pressed="false">
      <span>${z.nombre}</span>
      <span class="grupo-pct"><span class="punto" style="color:${COLOR[nivel(p)]}"></span>${p} %</span></button>`;
  }).join('');
  elegidos = [];
  actualizaBotonEntrada();
}
function actualizaBotonEntrada() {
  const b = $('confirmar-entrada');
  b.disabled = elegidos.length === 0;
  b.textContent = elegidos.length === 0 ? 'Elige al menos uno'
    : `Entrar · ${elegidos.map(id => ZONAS.find(z => z.id === id).nombre).join(' y ')}`;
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
  preparaGrupos();
  abreHoja('hoja-grupos');
});
$('confirmar-entrada').addEventListener('click', () => {
  if (!elegidos.length) return;
  const total = enDirecto(actual);
  dentro = {
    grupos: elegidos.slice(),
    desde: Date.now(),
    minutoEntrada: minutosAhora(),
    zonaPct: Math.round(elegidos.reduce((s, id) => s + pctZona(ZONAS.find(z => z.id === id), total), 0) / elegidos.length),
  };
  vibra([12, 40, 12]);
  cierraHojas();
  irA('dentro');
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
  const total = enDirecto(mio);
  const nombres = dentro.grupos.map(id => ZONAS.find(z => z.id === id).nombre);
  $('hoy-entrenas').textContent = `Hoy: ${nombres.join(' y ')}`;
  $('total-dentro').textContent = `Total ${total} %`;
  $('cronometro').textContent = textoDuracion(Date.now() - dentro.desde);

  const cont = $('mis-zonas');
  if (entrando || cont.children.length !== dentro.grupos.length) {
    cont.innerHTML = dentro.grupos.map((id, i) => {
      const z = ZONAS.find(x => x.id === id);
      return `<div class="mi-zona escalona" style="--i:${i}" data-id="${id}">
        <span class="mi-zona-icono" aria-hidden="true"></span>
        <span class="mi-zona-texto"><b>${z.nombre}</b><span></span></span>
        <span class="mi-zona-pct"></span></div>`;
    }).join('');
  }
  [...cont.children].forEach(el => {
    const z = ZONAS.find(x => x.id === el.dataset.id);
    const p = pctZona(z, total);
    el.querySelector('.mi-zona-icono').style.setProperty('--c', COLOR[nivel(p)]);
    el.querySelector('.mi-zona-icono').style.setProperty('--v', p / 100);
    el.querySelector('.mi-zona-texto span').textContent = TEXTO_ZONA[nivel(p)];
    el.querySelector('.mi-zona-pct').textContent = p + ' %';
  });
  pintaZonas($('zonas-dentro'), total, dentro.grupos);
}
setInterval(() => {
  if (dentro && pantallaActual === 'dentro') $('cronometro').textContent = textoDuracion(Date.now() - dentro.desde);
}, 1000);

// ---------- 5. Salir ----------
$('salir').addEventListener('click', () => {
  if (!dentro) return;
  const seg = Math.floor((Date.now() - dentro.desde) / 1000) + Math.max(0, minutosAhora() - dentro.minutoEntrada) * 60;
  const duracion = Math.max(1, Math.round(seg / 60)) + ' min';
  const nombres = dentro.grupos.map(id => ZONAS.find(z => z.id === id).nombre);
  const antes = enDirecto(mio);
  dentro = null; // al salir dejas de contar en el aforo
  const total = Math.min(antes - 1, enDirecto(mio));
  $('cifra-tiempo').textContent = duracion;
  $('cifra-espera').textContent = '0 min';
  $('texto-salida').textContent = `Has entrenado ${nombres.join(' y ')}. Al salir, el aforo de ${mio.nombre} baja a ${total} %.`;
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
  if (fila) { actual = GIMNASIOS.find(g => g.id === fila.dataset.id); irA('detalle'); }
});
todos('[data-volver]').forEach(b => b.addEventListener('click', () => irA('inicio', true)));
$('velo').addEventListener('click', () => { if (!$('hoja-grupos').hidden) cierraHojas(); });
document.addEventListener('keydown', e => {
  if (e.key !== 'Escape') return;
  if (!$('hoja-grupos').hidden) cierraHojas();
  else if (pantallaActual === 'detalle') irA('inicio', true);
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
document.querySelector('.opciones-hora').addEventListener('click', e => {
  const b = e.target.closest('button');
  if (!b) return;
  horaDemo = b.dataset.hora;
  localStorage.setItem('aforoya-hora', horaDemo);
  marcaHoraElegida();
  vaiven = {};
  pintaPantalla(pantallaActual);
  setTimeout(() => { $('panel-demo').hidden = true; }, 250);
  compruebaAviso();
});
$('reiniciar').addEventListener('click', () => {
  horaDemo = '19:00';
  localStorage.setItem('aforoya-hora', horaDemo);
  dentro = null;
  aviso = null;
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
  compruebaAviso();
  if (!$('hoja-grupos').hidden || !$('hoja-salida').hidden) return;
  pintaPantalla(pantallaActual);
}, 4000);

marcaHoraElegida();
pintaInicio();
