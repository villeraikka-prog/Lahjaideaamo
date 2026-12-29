/* Loaded only when a visitor asks to download their card. No input is sent out. */
const MM_TO_PT = 72 / 25.4;
export const rasterSize = Object.freeze({ width: 1776, height: 2520 }); // 4.48 MP, about 305 dpi.
const encoder = new TextEncoder();
const number = value => Number(value.toFixed(5)).toString();

function joinBytes(parts) {
  const result = new Uint8Array(parts.reduce((sum, part) => sum + part.length, 0));
  let offset = 0;
  for (const part of parts) { result.set(part, offset); offset += part.length; }
  return result;
}

export function jpegToPdf(jpeg, width = rasterSize.width, height = rasterSize.height, fullPage = false) {
  if (!(jpeg instanceof Uint8Array) || jpeg[0] !== 0xff || jpeg[1] !== 0xd8 ||
      !Number.isInteger(width) || !Number.isInteger(height) || width < 1 || height < 1) {
    throw new TypeError('Kortin kuvatiedosto ei valmistunut.');
  }
  const x = fullPage ? 0 : 31 * MM_TO_PT, y = fullPage ? 0 : 43.5 * MM_TO_PT;
  const w = (fullPage ? 210 : 148) * MM_TO_PT, h = (fullPage ? 297 : 210) * MM_TO_PT;
  const marks = [];
  if (!fullPage) for (const [cx, cy, dx, dy] of [[x, y, -1, -1], [x + w, y, 1, -1],
    [x, y + h, -1, 1], [x + w, y + h, 1, 1]]) {
    marks.push(`${number(cx + dx * 2 * MM_TO_PT)} ${number(cy)} m ${number(cx + dx * 5 * MM_TO_PT)} ${number(cy)} l`);
    marks.push(`${number(cx)} ${number(cy + dy * 2 * MM_TO_PT)} m ${number(cx)} ${number(cy + dy * 5 * MM_TO_PT)} l`);
  }
  const content = encoder.encode(`q\n${number(w)} 0 0 ${number(h)} ${number(x)} ${number(y)} cm\n/Im0 Do\nQ\nq\n0.55 G\n0.3 w\n${marks.join('\n')}\nS\nQ\n`);
  const stream = (dictionary, bytes) => joinBytes([
    encoder.encode(`<< ${dictionary} /Length ${bytes.length} >>\nstream\n`), bytes, encoder.encode('\nendstream')
  ]);
  const objects = [
    encoder.encode('<< /Type /Catalog /Pages 2 0 R >>'),
    encoder.encode('<< /Type /Pages /Kids [3 0 R] /Count 1 >>'),
    encoder.encode(`<< /Type /Page /Parent 2 0 R /MediaBox [0 0 ${number(210 * MM_TO_PT)} ${number(297 * MM_TO_PT)}] /Resources << /XObject << /Im0 4 0 R >> >> /Contents 5 0 R >>`),
    stream(`/Type /XObject /Subtype /Image /Width ${width} /Height ${height} /ColorSpace /DeviceRGB /BitsPerComponent 8 /Filter /DCTDecode`, jpeg),
    stream('', content)
  ];
  const parts = [joinBytes([encoder.encode('%PDF-1.4\n%'), new Uint8Array([0xe2, 0xe3, 0xcf, 0xd3]), encoder.encode('\n')])];
  const offsets = [0];
  let length = parts[0].length;
  objects.forEach((object, index) => {
    offsets.push(length);
    const bytes = joinBytes([encoder.encode(`${index + 1} 0 obj\n`), object, encoder.encode('\nendobj\n')]);
    parts.push(bytes);
    length += bytes.length;
  });
  parts.push(encoder.encode(`xref\n0 ${objects.length + 1}\n0000000000 65535 f \n${offsets.slice(1).map(offset => String(offset).padStart(10, '0') + ' 00000 n \n').join('')}trailer\n<< /Size ${objects.length + 1} /Root 1 0 R >>\nstartxref\n${length}\n%%EOF\n`));
  return joinBytes(parts);
}

function withinTime(promise, message, milliseconds = 12000) {
  let timer;
  return Promise.race([promise, new Promise((_, reject) => {
    timer = setTimeout(() => reject(new Error(message)), milliseconds);
  })]).finally(() => clearTimeout(timer));
}

async function artworkFor(file) {
  const image = new Image();
  const ready = new Promise((resolve, reject) => {
    image.onload = () => resolve(image);
    image.onerror = () => reject(new Error('Korttipohjaa ei saatu ladattua.'));
  });
  image.src = new URL(file, import.meta.url).href;
  return withinTime(ready, 'Korttipohjan lataus kesti liian kauan.');
}

export function canvasBlob(canvas, type) {
  return withinTime(new Promise((resolve, reject) => {
    canvas.toBlob(blob => blob && blob.type === type ? resolve(blob) : reject(new Error('Kuvatiedoston luonti ei onnistunut.')), type, 0.96);
  }), 'Korttitiedoston luonti kesti liian kauan.');
}

function drawText(context, text, { x, y, size, weight = 400, leading = 1.4, color = '#202743', spacing = 0 }, family) {
  const scale = 12;
  context.font = `${weight} ${size * scale}px ${family}`;
  context.fillStyle = color;
  context.textBaseline = 'alphabetic';
  context.textAlign = 'left';
  context.direction = 'ltr';
  const metrics = context.measureText('Mg');
  const ascent = metrics.fontBoundingBoxAscent ?? metrics.actualBoundingBoxAscent;
  const descent = metrics.fontBoundingBoxDescent ?? metrics.actualBoundingBoxDescent;
  const baseline = y * scale + (size * leading * scale - ascent - descent) / 2 + ascent;
  if ('letterSpacing' in context) {
    context.letterSpacing = `${spacing * scale}px`;
    context.fillText(text, x * scale, baseline);
    context.letterSpacing = '0px';
  } else if (spacing) {
    // Only the fixed Latin heading uses tracking; personal text keeps native shaping.
    let cursor = x * scale;
    for (const letter of text) {
      context.fillText(letter, cursor, baseline);
      cursor += context.measureText(letter).width + spacing * scale;
    }
  } else context.fillText(text, x * scale, baseline);
}

function drawCard(context, image, layout, template, family, pt) {
  context.fillStyle = '#fff';
  context.fillRect(0, 0, rasterSize.width, rasterSize.height);
  context.drawImage(image, 0, 0, rasterSize.width, rasterSize.height);
  if (!template.illustratedHeading) {
    drawText(context, template.occasion, { x: 16, y: 20.276, size: pt(10) }, family);
    drawText(context, 'Lahjakortti', { x: 16, y: 20.276 + pt(10) * 1.4 + 8, size: pt(30), weight: 700, leading: 1.1, spacing: -pt(30) * 0.035 }, family);
  }
  for (const [text, x, y] of [['Lahja', 16, 74], ['Viesti ja päiväehdotus', 16, 104], ['Saajalle', 16, 170], ['Lahjan antaja', 80, 170]]) {
    drawText(context, text, { x, y, size: pt(9), weight: 700 }, family);
  }
  for (const field of Object.values(layout.fields)) {
    field.lines.forEach((line, index) => drawText(context, line, { ...field, y: field.y + index * field.size * field.leading }, family));
  }
  context.strokeStyle = '#b7bed1';
  context.lineWidth = 0.2 * 12;
  const line = (x, y, width) => {
    context.beginPath(); context.moveTo(x * 12, y * 12); context.lineTo((x + width) * 12, y * 12); context.stroke();
  };
  if (!layout.content.gift) line(16, layout.fields.gift.y + 13.6, 116);
  if (!layout.content.message) for (let index = 1; index <= 4; index++) line(16, 104 + pt(9) * 1.4 + index * 12, 116);
  for (const name of ['to', 'from']) if (!layout.content[name]) line(layout.fields[name].x, layout.fields[name].y + 12, 52);
  drawText(context, 'lahjaideaamo.fi', { x: 16, y: 202.5 - pt(7) * 1.4 / 2, size: pt(7), color: '#596175' }, family);
}

export async function generateVoucher(snapshot, format) {
  const api = window.LahjaVoucherLayout;
  if (!api || !Object.hasOwn(api.templates, snapshot.template) || !['pdf', 'png'].includes(format)) {
    throw new Error('Kortin ilmettä tai tiedostomuotoa ei tunnistettu.');
  }
  api.validateInputs(snapshot.inputs);
  if (document.fonts) await withinTime(document.fonts.ready, 'Kirjasimen lataus kesti liian kauan.');
  const image = await artworkFor(api.templates[snapshot.template].artwork);
  const canvas = document.createElement('canvas');
  canvas.width = rasterSize.width;
  canvas.height = rasterSize.height;
  try {
    const context = canvas.getContext('2d', { alpha: false });
    if (!context) throw new Error('Selain ei tue kortin kuvan muodostamista.');
    const family = snapshot.fontFamily || 'Manrope, sans-serif';
    const layout = api.createLayout(snapshot.inputs, api.canvasMeasure(context, family));
    drawCard(context, image, layout, api.templates[snapshot.template], family, api.pt);
    const raster = await canvasBlob(canvas, format === 'pdf' ? 'image/jpeg' : 'image/png');
    const blob = format === 'pdf' ? new Blob([jpegToPdf(new Uint8Array(await raster.arrayBuffer()))], { type: 'application/pdf' }) : raster;
    return { blob, filename: `lahjakortti-${snapshot.template}.${format}`, format, template: snapshot.template };
  } finally {
    // Release the large pixel buffer after the file has been encoded.
    canvas.width = 1;
    canvas.height = 1;
  }
}
