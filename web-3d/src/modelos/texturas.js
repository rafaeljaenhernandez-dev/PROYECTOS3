// Texturas hechas con <canvas>: no se descarga ninguna imagen.
import * as THREE from 'three';

export function lienzo(w, h, pintar) {
  const c = document.createElement('canvas');
  c.width = w; c.height = h;
  pintar(c.getContext('2d'), w, h);
  const t = new THREE.CanvasTexture(c);
  t.colorSpace = THREE.SRGBColorSpace;
  t.anisotropy = 8;
  return t;
}

export function redondo(g, x, y, w, h, r) {
  g.beginPath();
  g.moveTo(x + r, y);
  g.arcTo(x + w, y, x + w, y + h, r); g.arcTo(x + w, y + h, x, y + h, r);
  g.arcTo(x, y + h, x, y, r); g.arcTo(x, y, x + w, y, r);
  g.closePath();
}

export const brillo = lienzo(128, 128, (g) => {
  const r = g.createRadialGradient(64, 64, 0, 64, 64, 64);
  r.addColorStop(0, 'rgba(255,255,255,0.7)');
  r.addColorStop(0.25, 'rgba(255,255,255,0.3)');
  r.addColorStop(1, 'rgba(255,255,255,0)');
  g.fillStyle = r; g.fillRect(0, 0, 128, 128);
});

// --- Lente del semáforo: apagada (rejilla de LED) o encendida con cara ---------
function rejillaLed(g, s, color, alfa) {
  g.fillStyle = color;
  const paso = s / 19;
  for (let y = paso / 2; y < s; y += paso) for (let x = paso / 2; x < s; x += paso) {
    if (Math.hypot(x - s / 2, y - s / 2) > s / 2 - paso * 0.6) continue;
    g.globalAlpha = alfa; g.beginPath(); g.arc(x, y, paso * 0.32, 0, 7); g.fill();
  }
  g.globalAlpha = 1;
}

export function lenteApagada() {
  return lienzo(256, 256, (g, s) => {
    const r = g.createRadialGradient(s * 0.4, s * 0.35, 4, s / 2, s / 2, s / 2);
    r.addColorStop(0, '#2c2d31'); r.addColorStop(1, '#0f1012');
    g.fillStyle = r; g.beginPath(); g.arc(s / 2, s / 2, s / 2, 0, 7); g.fill();
    rejillaLed(g, s, '#000', 0.55);
  });
}

/** cara: 'enfado' (rojo), 'duda' (ámbar), 'feliz' (verde) */
export function lenteCara(base, claro, tinta, cara) {
  return lienzo(256, 256, (g, s) => {
    const c = s / 2;
    const r = g.createRadialGradient(c * 0.8, c * 0.7, 6, c, c, c);
    r.addColorStop(0, claro); r.addColorStop(0.75, base); r.addColorStop(1, tinta);
    g.fillStyle = r; g.beginPath(); g.arc(c, c, c, 0, 7); g.fill();
    rejillaLed(g, s, '#ffffff', 0.18);
    g.strokeStyle = tinta; g.fillStyle = tinta; g.lineCap = 'round'; g.lineJoin = 'round';
    const ojo = (x, y, rx, ry) => { g.beginPath(); g.ellipse(x, y, rx, ry, 0, 0, 7); g.fill(); };
    const blanco = (x, y) => { g.fillStyle = 'rgba(255,255,255,.85)'; g.beginPath(); g.arc(x, y, 4, 0, 7); g.fill(); g.fillStyle = tinta; };
    if (cara === 'enfado') {
      g.lineWidth = 11;
      g.beginPath(); g.moveTo(70, 86); g.lineTo(112, 106); g.stroke();
      g.beginPath(); g.moveTo(186, 86); g.lineTo(144, 106); g.stroke();
      ojo(98, 126, 12, 15); ojo(158, 126, 12, 15); blanco(102, 120); blanco(162, 120);
      g.lineWidth = 10; g.beginPath(); g.arc(c, 205, 42, 1.22 * Math.PI, 1.78 * Math.PI); g.stroke();
    } else if (cara === 'duda') {
      g.lineWidth = 9;
      g.beginPath(); g.moveTo(78, 92); g.quadraticCurveTo(98, 80, 118, 90); g.stroke();
      g.beginPath(); g.moveTo(140, 82); g.quadraticCurveTo(162, 66, 184, 80); g.stroke();
      ojo(102, 120, 11, 14); ojo(160, 116, 11, 14); blanco(106, 112); blanco(164, 108);
      g.lineWidth = 9; g.beginPath(); g.moveTo(104, 176); g.quadraticCurveTo(134, 186, 160, 168); g.stroke();
    } else {
      g.lineWidth = 9;
      g.beginPath(); g.arc(98, 120, 16, 1.1 * Math.PI, 1.9 * Math.PI); g.stroke();
      g.beginPath(); g.arc(158, 120, 16, 1.1 * Math.PI, 1.9 * Math.PI); g.stroke();
      g.beginPath(); g.moveTo(80, 150); g.quadraticCurveTo(c, 232, 176, 150); g.closePath(); g.fill();
      g.fillStyle = '#ff8a8a'; g.beginPath(); g.ellipse(c, 192, 24, 12, 0, 0, 7); g.fill();
    }
  });
}

/** Bocadillo con texto (para el semáforo). */
export function bocadillo(texto, color) {
  return lienzo(512, 300, (g) => {
    g.fillStyle = '#ffffff';
    redondo(g, 20, 20, 470, 200, 100); g.fill();
    g.beginPath(); g.moveTo(110, 200); g.lineTo(70, 290); g.lineTo(190, 210); g.closePath(); g.fill();
    let tam = 96;
    do { g.font = `900 ${tam}px Archivo, system-ui, sans-serif`; tam -= 4; } while (g.measureText(texto).width > 390 && tam > 40);
    g.fillStyle = color; g.textAlign = 'center'; g.textBaseline = 'middle';
    g.fillText(texto, 255, 124);
  });
}

// --- Gimnasio -----------------------------------------------------------------
export const sueloCaucho = (() => {
  const t = lienzo(512, 512, (g, s) => {
    g.fillStyle = '#1d2024'; g.fillRect(0, 0, s, s);
    for (let i = 0; i < 9000; i++) {                       // granulado EPDM
      g.fillStyle = Math.random() < 0.08 ? 'rgba(47,210,122,.35)' : `rgba(255,255,255,${Math.random() * 0.06})`;
      g.fillRect(Math.random() * s, Math.random() * s, 2, 2);
    }
    g.strokeStyle = 'rgba(0,0,0,.6)'; g.lineWidth = 3;
    g.strokeRect(0, 0, s / 2, s / 2); g.strokeRect(s / 2, 0, s / 2, s / 2); g.strokeRect(0, s / 2, s / 2, s / 2); g.strokeRect(s / 2, s / 2, s / 2, s / 2);
  });
  t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(7, 6);
  return t;
})();

export const tarima = (() => {
  const t = lienzo(256, 256, (g, s) => {
    for (let i = 0; i < 8; i++) {
      g.fillStyle = i % 2 ? '#7a5634' : '#8a6340'; g.fillRect(0, i * 32, s, 32);
      g.fillStyle = 'rgba(0,0,0,.25)'; g.fillRect(0, i * 32 + 30, s, 2);
      for (let k = 0; k < 40; k++) { g.fillStyle = 'rgba(0,0,0,.06)'; g.fillRect(Math.random() * s, i * 32 + Math.random() * 30, 30 + Math.random() * 60, 1); }
    }
  });
  t.wrapS = t.wrapT = THREE.RepeatWrapping;
  return t;
})();

export const acera = (() => {
  const t = lienzo(256, 256, (g, s) => {
    g.fillStyle = '#5a5a5e'; g.fillRect(0, 0, s, s);
    for (let i = 0; i < 4000; i++) { g.fillStyle = `rgba(${Math.random() < 0.5 ? '0,0,0' : '255,255,255'},${Math.random() * 0.08})`; g.fillRect(Math.random() * s, Math.random() * s, 2, 2); }
    g.strokeStyle = 'rgba(0,0,0,.35)'; g.lineWidth = 2;
    for (let i = 0; i <= 4; i++) { g.beginPath(); g.moveTo(i * 64, 0); g.lineTo(i * 64, s); g.stroke(); g.beginPath(); g.moveTo(0, i * 64); g.lineTo(s, i * 64); g.stroke(); }
  });
  t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(11, 4.5);
  return t;
})();

export const asfalto = (() => {
  const t = lienzo(512, 512, (g, s) => {
    g.fillStyle = '#1b1b1e'; g.fillRect(0, 0, s, s);
    for (let i = 0; i < 16000; i++) { g.fillStyle = `rgba(255,255,255,${Math.random() * 0.05})`; g.fillRect(Math.random() * s, Math.random() * s, 1.5, 1.5); }
  });
  t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(40, 40);
  return t;
})();

/** Letrero retroiluminado. */
export function letrero(texto) {
  return lienzo(1536, 220, (g, w, h) => {
    g.fillStyle = '#141519'; g.fillRect(0, 0, w, h);
    g.font = '900 136px Archivo, system-ui, sans-serif'; g.textAlign = 'center'; g.textBaseline = 'middle';
    g.shadowColor = 'rgba(255,255,255,.9)'; g.shadowBlur = 30; g.fillStyle = '#ffffff';
    g.fillText(texto, w / 2 + 40, h / 2 + 6);
    const ancho = g.measureText(texto).width;
    g.shadowColor = '#2fd27a'; g.fillStyle = '#2fd27a';
    g.beginPath(); g.arc(w / 2 - ancho / 2 - 40, h / 2, 26, 0, 7); g.fill();
  });
}

/** Rótulo de pared con la marca del gimnasio. */
export const rotuloPared = lienzo(1024, 256, (g, w, h) => {
  g.fillStyle = '#16181b'; g.fillRect(0, 0, w, h);
  g.fillStyle = '#2fd27a'; g.fillRect(0, h - 26, w, 26);
  g.font = 'italic 900 150px Archivo, system-ui'; g.fillStyle = '#f2f2ee'; g.textBaseline = 'middle';
  g.fillText('FORMA', 60, h / 2 - 6);
  g.font = '500 40px Archivo, system-ui'; g.fillStyle = 'rgba(242,242,238,.65)';
  g.fillText('LAVAPIÉS · ENTRENA SIN ESPERAS', 580, h / 2 - 6);
});

export const consolaCinta = lienzo(128, 64, (g, w, h) => {
  g.fillStyle = '#0b0d10'; g.fillRect(0, 0, w, h);
  g.fillStyle = '#3ad1ff'; g.font = '700 22px monospace'; g.fillText('8.5', 12, 30);
  g.fillStyle = 'rgba(58,209,255,.5)'; for (let i = 0; i < 12; i++) g.fillRect(12 + i * 9, 50 - Math.random() * 14, 6, 4 + Math.random() * 10);
});

/** Ventanas de edificio para la ciudad (se repite; el borde es oscuro para los tejados). */
export const ventanas = (() => {
  const t = lienzo(512, 512, (g, s) => {
    g.fillStyle = '#17181c'; g.fillRect(0, 0, s, s);
    const n = 8, p = s / n;
    for (let y = 0; y < n; y++) for (let x = 0; x < n; x++) {
      const lit = Math.random();
      g.fillStyle = lit < 0.32 ? (Math.random() < 0.5 ? '#ffd59a' : '#fff1d6') : lit < 0.42 ? '#9fb8d6' : '#23252b';
      g.globalAlpha = lit < 0.32 ? 0.95 : 0.8;
      g.fillRect(x * p + p * 0.2, y * p + p * 0.18, p * 0.6, p * 0.62);
      g.globalAlpha = 1;
    }
    g.fillStyle = '#17181c'; g.fillRect(0, 0, 6, 6);
  });
  t.wrapS = t.wrapT = THREE.RepeatWrapping;
  return t;
})();
