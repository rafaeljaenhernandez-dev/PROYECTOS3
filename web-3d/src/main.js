// AforoYa web3d · arranque: motor de scroll + escena 3D + partes interactivas de la página.
import { WEB3D, clamp } from './web3d.js';
import { crearEscena, hayWebGL, curva, estadoDe } from './escena.js';

const root = document.documentElement;
const fmtHora = (h) => { const hh = Math.floor(h), mm = Math.round((h - hh) * 60) % 60; return `${hh}:${String(mm).padStart(2, '0')}`; };

// ---------- Escena 3D ----------
const lienzo = document.getElementById('escena');
const cargaFuentes = WEB3D.task();
const cargaEscena = WEB3D.task();
(document.fonts ? document.fonts.ready : Promise.resolve()).then(() => cargaFuentes.done());

let escena = null;
if (!root.classList.contains('w3d-lite') && hayWebGL()) {
  try {
    escena = crearEscena({ canvas: lienzo, onProgreso: (p) => cargaEscena.set(p) });
    escena.preparar().catch(() => cargaEscena.done());
  } catch (e) {
    console.warn('[aforoya] sin 3D', e);
    escena = null;
  }
}
if (!escena) { lienzo.remove(); root.classList.add('sin-3d'); cargaEscena.done(); }

// ---------- HUD: hora, aforo y semáforo de la escena ----------
const hud = document.getElementById('hud');
const hudHora = document.getElementById('hud-hora');
const hudPct = document.getElementById('hud-pct');
const hudEstado = document.getElementById('hud-estado');
let ultimoHud = '';
function pintarHud(o) {
  const vis = o.S < 2.85 ? 1 - clamp((o.S - 2.65) / 0.2) : 0;
  hud.style.opacity = vis.toFixed(3);
  hud.style.visibility = vis > 0.01 ? 'visible' : 'hidden';
  const e = estadoDe(o.aforo);
  const clave = fmtHora(o.hora) + Math.round(o.aforo * 100) + e.nombre;
  if (clave === ultimoHud) return;
  ultimoHud = clave;
  hudHora.textContent = fmtHora(o.hora);
  hudPct.textContent = `${Math.round(o.aforo * 100)} %`;
  hudEstado.textContent = e.texto;
  hud.dataset.estado = e.nombre;
}

// Aunque no haya 3D, el HUD sigue la historia con la misma curva
const horaSin3D = (S) => (S < 1 ? 18.25 + 0.75 * S : S < 2 ? 19 + 0.1 * (S - 1) : 19.1 + 1.4 * clamp((S - 2.05) / 0.45));

WEB3D.on('frame', (state, dt, t) => {
  let o;
  if (escena) o = escena.pintar(state.story, dt, t);
  else { const h = horaSin3D(state.story); o = { S: state.story, hora: h, aforo: curva(h) }; }
  pintarHud(o);
  // El color de acento de la página sigue al semáforo de la escena
  let luz = estadoDe(o.aforo).nombre;
  if (o.S >= 2.9) luz = o.luz !== undefined ? ['rojo', 'ambar', 'verde'][Math.round(o.luz)] : 'verde';
  if (root.dataset.luz !== luz) root.dataset.luz = luz;
});

WEB3D.start();

// ---------- Widget: el semáforo a cualquier hora (datos simulados) ----------
const hora = document.getElementById('hora');
const horaTxt = document.getElementById('hora-txt');
const wPct = document.getElementById('w-pct');
const wEstado = document.getElementById('w-estado');
const wPersonas = document.getElementById('w-personas');
const widget = document.querySelector('.widget');
const barras = document.getElementById('barras');
for (let h = 6; h < 24; h++) {
  const b = document.createElement('span');
  b.style.height = `${Math.round(curva(h + 0.5) * 100)}%`;
  b.dataset.h = h;
  barras.appendChild(b);
}
function pintarHora() {
  const h = Number(hora.value), p = curva(h), e = estadoDe(p);
  horaTxt.textContent = fmtHora(h).padStart(5, '0');
  hora.setAttribute('aria-valuetext', `${horaTxt.textContent}, ${Math.round(p * 100)} % de aforo, ${e.texto}`);
  wPct.textContent = Math.round(p * 100);
  wPersonas.textContent = Math.round(p * 60);
  wEstado.textContent = e.texto;
  widget.dataset.estado = e.nombre;
  barras.querySelectorAll('span').forEach((b) => b.classList.toggle('ahora', Number(b.dataset.h) === Math.min(Math.floor(h), 23)));
}
hora.addEventListener('input', pintarHora);
pintarHora();

// ---------- Formulario (back-end simulado: se guarda solo en este navegador) ----------
const form = document.getElementById('formulario');
const formMsg = document.getElementById('form-msg');
form.addEventListener('submit', (e) => {
  e.preventDefault();
  const gym = form.gimnasio.value.trim();
  const mail = form.email.value.trim();
  const mailOk = /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(mail);
  form.gimnasio.setAttribute('aria-invalid', String(!gym));
  form.email.setAttribute('aria-invalid', String(!mailOk));
  formMsg.className = 'form-msg';
  if (!gym) { formMsg.textContent = 'Falta el nombre del gimnasio.'; formMsg.classList.add('error'); form.gimnasio.focus(); return; }
  if (!mailOk) { formMsg.textContent = 'Revisa el email: debe tener la forma nombre@dominio.es.'; formMsg.classList.add('error'); form.email.focus(); return; }
  try {
    const lista = JSON.parse(localStorage.getItem('aforoya-demos') || '[]');
    lista.push({ gym, mail, tipo: form.tipo.value, fecha: new Date().toISOString() });
    localStorage.setItem('aforoya-demos', JSON.stringify(lista));
  } catch { /* sin almacenamiento: no pasa nada */ }
  formMsg.textContent = `Hecho, ${gym}. Esto es un prototipo: tu solicitud se ha guardado solo en este navegador.`;
  formMsg.classList.add('ok');
  form.reset();
});

// Barra con fondo al salir de los capítulos
const nav = document.querySelector('.w3d-nav');
WEB3D.on('frame', () => nav.classList.toggle('con-fondo', WEB3D.state.story >= 5.98 && scrollY > 0));
