import { rasterSize } from '../tulostettava-lahjakortti/lahjakortti-export.mjs';

const ink = '#202743';
const schemes = {
  juhla: ['#373cba', '#fff9ee', '#ffe59b'],
  retki: ['#215f57', '#f7fbf4', '#b9dfcd'],
  taivas: ['#504198', '#fbf9ff', '#ded8ff']
};
const family = 'Manrope, sans-serif';
const artwork = new Map();

export async function loadArt(theme) {
  if (!artwork.has(theme)) {
    const image = new Image();
    image.src = new URL(theme + '.svg', import.meta.url).href;
    artwork.set(theme, image.decode().then(() => image).catch(error => {
      artwork.delete(theme);
      throw error;
    }));
  }
  return artwork.get(theme);
}

// Work in mm on the same A5 surface as the single-gift card. The displayed
// canvas is also the print source and the actual PNG / PDF artwork.
export function paint(canvas, art, {theme, names, message, choices}) {
  const { fitText, pt } = window.LahjaVoucherLayout;
  const [accent, paper, tint] = schemes[theme];
  const ctx = canvas.getContext('2d', {alpha: false});
  const scale = rasterSize.width / 148;
  ctx.setTransform(scale, 0, 0, scale, 0, 0);
  ctx.fillStyle = paper;
  ctx.fillRect(0, 0, 148, 210);
  ctx.drawImage(art, 0, 0, 148, 54);
  ctx.textBaseline = 'middle';
  const font = (size, weight) => { ctx.font = weight + ' ' + size * scale + 'px ' + family; };
  const measure = (str, size, weight) => {
    font(size, weight);
    return ctx.measureText(str).width / scale;
  };
  function text(str, x, y, size, weight, color = ink) {
    ctx.save();
    ctx.resetTransform();
    font(size, weight);
    ctx.fillStyle = color;
    ctx.fillText(str, x * scale, y * scale);
    ctx.restore();
  }
  function fitted(value, x, center, width, height, size, weight) {
    const box = fitText(value.trim().replace(/\s+/gu, ' '), {
      size: pt(size), minimum: pt(8), width, height, leading: 1.28, weight
    }, measure);
    const step = box.size * box.leading;
    box.lines.forEach((line, i) => text(line, x, center + (i - (box.lines.length - 1) / 2) * step, box.size, weight));
  }
  function rule(x, y, end, dotted = false) {
    ctx.strokeStyle = '#9295aa';
    ctx.lineWidth = 0.24;
    ctx.setLineDash(dotted ? [1.4, 1.1] : []);
    ctx.beginPath();
    ctx.moveTo(x, y);
    ctx.lineTo(end, y);
    ctx.stroke();
    ctx.setLineDash([]);
  }
  const header = theme === 'taivas' ? '#fffcec' : ink;
  text('Lahjakortti', 12, 12, 4.1, 650, header);
  text('Sinä päätät!', 11.5, 27, 10.1, 800, header);
  text('Valitse yksi kolmesta.', 12, 41, 4.5, 560, header);
  choices.forEach((choice, i) => {
    const y = 71 + 32 * i;
    ctx.fillStyle = tint;
    ctx.beginPath();
    ctx.arc(18, y, 6, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = accent;
    ctx.lineWidth = 0.55;
    ctx.beginPath();
    ctx.arc(18, y, 4.2, 0, Math.PI * 2);
    ctx.stroke();
    if (choice.trim()) fitted(choice, 29, y, 107, 26, 13, 600);
    else rule(29, y + 3, 136);
    if (i < 2) rule(12, y + 16, 136, true);
  });
  rule(12, 151, 136);
  fitted(message, 12, 164, 124, 19, 11.5, 500);
  names.forEach((name, i) => {
    const x = 12 + i * 65;
    text(i ? 'Lahjan antaa' : 'Saajalle', x, 181, 3.35, 750, accent);
    if (name.trim()) fitted(name, x, 192, 59, 15, 11, 600);
    else rule(x, 195, x + 58);
  });
  text('lahjaideaamo.fi', 12, 204, 2.45, 500, '#525b71');
  ctx.strokeStyle = '#b7bed1';
  ctx.lineWidth = 0.22;
  ctx.strokeRect(0.11, 0.11, 147.78, 209.78);
  canvas.setAttribute('aria-label', ['Sinä päätät! Valitse yksi kolmesta.', names[0], ...choices, message, names[1]].filter(Boolean).join(' '));
}
