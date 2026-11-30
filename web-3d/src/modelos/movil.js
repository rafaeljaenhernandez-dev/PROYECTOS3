// Móvil con la pantalla de detalle del MVP de AforoYa (Forma Lavapiés, aforo, zonas y previsión).
import * as THREE from 'three';
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js';
import { redondo } from './texturas.js';

const COLOR = (p) => (p < 0.5 ? '#2fd27a' : p < 0.8 ? '#f5b700' : '#e5484d');
const ESTADO = (p) => (p < 0.5 ? 'Hay sitio' : p < 0.8 ? 'Se llena' : 'Lleno');

export function crearMovil() {
  const grupo = new THREE.Group();
  const W = 540, H = 1120;
  const c = document.createElement('canvas'); c.width = W; c.height = H;
  const tex = new THREE.CanvasTexture(c); tex.colorSpace = THREE.SRGBColorSpace; tex.anisotropy = 8;

  const cuerpo = new THREE.Mesh(new RoundedBoxGeometry(1.12, 2.3, 0.1, 5, 0.16), new THREE.MeshPhysicalMaterial({ color: '#1a1b1f', roughness: 0.35, metalness: 0.6, clearcoat: 0.5, clearcoatRoughness: 0.3 }));
  grupo.add(cuerpo);
  const pantalla = new THREE.Mesh(new THREE.PlaneGeometry(1.04, 2.16), new THREE.MeshBasicMaterial({ map: tex, color: '#d6d6d6' }));
  pantalla.position.z = 0.052; grupo.add(pantalla);
  const isla = new THREE.Mesh(new RoundedBoxGeometry(0.3, 0.08, 0.02, 3, 0.03), new THREE.MeshBasicMaterial({ color: '#000' }));
  isla.position.set(0, 0.99, 0.056); grupo.add(isla);
  for (const [y, h] of [[0.45, 0.22], [0.15, 0.22]]) { const b = new THREE.Mesh(new THREE.BoxGeometry(0.02, h, 0.05), cuerpo.material); b.position.set(-0.57, y, 0); grupo.add(b); }

  let ultimo = '';
  /** personas: aforo actual (de 60); latido: 0..1 para resaltar la actualización */
  function pintar(personas, latido = 0) {
    const clave = personas + ':' + Math.round(latido * 10);
    if (clave === ultimo) return; ultimo = clave;
    const g = c.getContext('2d'), p = personas / 60, col = COLOR(p);
    const fondo = g.createLinearGradient(0, 0, W, H);
    fondo.addColorStop(0, '#103a26'); fondo.addColorStop(0.55, '#0a1d14'); fondo.addColorStop(1, '#2a1512');
    g.fillStyle = fondo; g.fillRect(0, 0, W, H);
    const F = (w, s) => `${w} ${s}px Archivo, system-ui, sans-serif`;
    g.fillStyle = '#f2f4f1'; g.font = F(700, 26); g.textAlign = 'right'; g.fillText('20:30', W - 40, 70); g.textAlign = 'left';
    g.fillStyle = 'rgba(255,255,255,.12)'; g.beginPath(); g.arc(62, 66, 24, 0, 7); g.fill();
    g.strokeStyle = '#f2f4f1'; g.lineWidth = 3; g.beginPath(); g.moveTo(68, 56); g.lineTo(58, 66); g.lineTo(68, 76); g.stroke();
    g.fillStyle = '#f2f4f1'; g.font = F(800, 46); g.fillText('Forma Lavapiés', 40, 150);
    g.fillStyle = 'rgba(242,244,241,.55)'; g.font = F(500, 24); g.fillText('C/ de Argumosa · 400 m', 40, 188);
    // Anillo de aforo
    const cx = 130, cy = 300, r = 82;
    g.lineWidth = 18; g.strokeStyle = 'rgba(255,255,255,.1)'; g.beginPath(); g.arc(cx, cy, r, 0, 7); g.stroke();
    g.strokeStyle = col; g.lineCap = 'round'; g.beginPath(); g.arc(cx, cy, r, -Math.PI / 2, -Math.PI / 2 + Math.PI * 2 * p); g.stroke(); g.lineCap = 'butt';
    if (latido > 0) { g.strokeStyle = col; g.globalAlpha = latido * 0.6; g.lineWidth = 6; g.beginPath(); g.arc(cx, cy, r + 22 * (1 - latido) + 10, 0, 7); g.stroke(); g.globalAlpha = 1; }
    g.fillStyle = '#f2f4f1'; g.font = F(800, 46); g.textAlign = 'center'; g.fillText(`${Math.round(p * 100)} %`, cx, cy + 16); g.textAlign = 'left';
    g.fillStyle = '#2fd27a'; g.beginPath(); g.arc(258, 262, 7, 0, 7); g.fill();
    g.fillStyle = 'rgba(242,244,241,.7)'; g.font = F(500, 22); g.fillText('En directo', 274, 270);
    g.fillStyle = '#f2f4f1'; g.font = F(800, 30); g.fillText(`${personas} de 60 personas`, 250, 314);
    g.fillStyle = col; redondo(g, 250, 336, 150, 44, 14); g.fill();
    g.fillStyle = '#0b1a12'; g.font = F(800, 22); g.textAlign = 'center'; g.fillText(ESTADO(p), 325, 365); g.textAlign = 'left';
    // Zonas
    const zonas = [['Pecho', 0.32], ['Espalda', 0.22], ['Pierna', 0.41], ['Hombro', 0.3], ['Bíceps', 0.38], ['Tríceps', 0.27], ['Core', 0.18], ['Cardio', 0.46]];
    g.fillStyle = 'rgba(255,255,255,.05)'; redondo(g, 28, 420, W - 56, 300, 26); g.fill();
    g.strokeStyle = 'rgba(255,255,255,.1)'; g.lineWidth = 2; redondo(g, 28, 420, W - 56, 300, 26); g.stroke();
    g.fillStyle = '#f2f4f1'; g.font = F(800, 20); g.fillText('POR ZONAS', 54, 462);
    zonas.forEach(([n, v], i) => {
      const x = 54 + (i % 2) * 236, y = 506 + Math.floor(i / 2) * 54;
      g.fillStyle = '#f2f4f1'; g.font = F(600, 21); g.fillText(n, x, y);
      g.fillStyle = 'rgba(242,244,241,.6)'; g.textAlign = 'right'; g.fillText(`${Math.round(v * 100)} %`, x + 200, y); g.textAlign = 'left';
      g.fillStyle = 'rgba(255,255,255,.1)'; g.fillRect(x, y + 12, 200, 6);
      g.fillStyle = COLOR(v); g.fillRect(x, y + 12, 200 * v, 6);
    });
    // Previsión
    g.fillStyle = 'rgba(255,255,255,.05)'; redondo(g, 28, 744, W - 56, 220, 26); g.fill();
    g.fillStyle = '#f2f4f1'; g.font = F(800, 20); g.fillText('PREVISIÓN DE HOY', 54, 786);
    g.fillStyle = '#2fd27a'; g.font = F(700, 19); g.textAlign = 'right'; g.fillText('Ahora: tu mejor hora', W - 54, 786); g.textAlign = 'left';
    const barras = [0.62, 0.72, 0.84, 0.92, 0.9, 0.78, 0.35, 0.3, 0.26, 0.2, 0.14];
    barras.forEach((v, i) => {
      const x = 56 + i * 39, h = v * 110;
      g.fillStyle = COLOR(v); g.globalAlpha = i === 6 ? 1 : 0.55; redondo(g, x, 920 - h, 28, h, 6); g.fill(); g.globalAlpha = 1;
      if (i === 6) { g.strokeStyle = '#fff'; g.lineWidth = 3; redondo(g, x - 3, 917 - h, 34, h + 6, 8); g.stroke(); }
    });
    g.fillStyle = 'rgba(242,244,241,.6)'; g.font = F(600, 18); g.fillText('17', 60, 948); g.fillText('19', 138, 948);
    g.fillStyle = '#f2f4f1'; g.fillText('20:30', 284, 948); g.fillStyle = 'rgba(242,244,241,.6)'; g.fillText('22', 448, 948);
    // Botones
    g.fillStyle = 'rgba(255,255,255,.08)'; redondo(g, 28, 1000, 170, 76, 22); g.fill();
    g.fillStyle = '#f2f4f1'; g.font = F(700, 23); g.fillText('Avísame', 70, 1046);
    g.fillStyle = '#2fd27a'; redondo(g, 214, 1000, W - 242, 76, 22); g.fill();
    g.fillStyle = '#0b1a12'; g.font = F(800, 24); g.fillText('Entrar al gimnasio', 254, 1046);
    tex.needsUpdate = true;
  }
  pintar(21);
  return { grupo, pintar, pantalla };
}
