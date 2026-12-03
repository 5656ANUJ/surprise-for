'use client';

export interface KeepsakeCardPayload {
  vibe: string;
  wish: string;
  formattedDate: string;
}

function drawCornerFlourish(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  scaleX: number,
  scaleY: number,
  strokeStyle: string | CanvasGradient
) {
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(scaleX, scaleY);
  ctx.strokeStyle = strokeStyle;
  ctx.lineWidth = 2.2;

  // Outer L filigree
  ctx.beginPath();
  ctx.moveTo(0, 44);
  ctx.quadraticCurveTo(0, 0, 44, 0);
  ctx.stroke();

  // Inner curved petal accent
  ctx.beginPath();
  ctx.moveTo(12, 34);
  ctx.quadraticCurveTo(12, 12, 34, 12);
  ctx.stroke();

  // Small diamond dot
  ctx.fillStyle = strokeStyle;
  ctx.beginPath();
  ctx.moveTo(16, 10);
  ctx.lineTo(20, 16);
  ctx.lineTo(16, 22);
  ctx.lineTo(12, 16);
  ctx.closePath();
  ctx.fill();

  ctx.restore();
}

function wrapTextLines(
  ctx: CanvasRenderingContext2D,
  text: string,
  maxWidth: number
): string[] {
  const paragraphs = text.split(/\n+/);
  const lines: string[] = [];

  for (const para of paragraphs) {
    const words = para.trim().split(/\s+/);
    let currentLine = '';

    for (const word of words) {
      const testLine = currentLine ? `${currentLine} ${word}` : word;
      const metrics = ctx.measureText(testLine);
      if (metrics.width > maxWidth && currentLine) {
        lines.push(currentLine);
        currentLine = word;
      } else {
        currentLine = testLine;
      }
    }
    if (currentLine) {
      lines.push(currentLine);
    }
    lines.push('');
  }

  while (lines.length > 0 && lines[lines.length - 1] === '') {
    lines.pop();
  }
  return lines;
}

export async function downloadWishCardAsPng(payload: KeepsakeCardPayload): Promise<void> {
  if (typeof document === 'undefined') return;

  if (document.fonts?.ready) {
    await document.fonts.ready;
  }

  const width = 1200;
  const height = 1500;
  const canvas = document.createElement('canvas');
  canvas.width = width;
  canvas.height = height;

  const ctx = canvas.getContext('2d');
  if (!ctx) return;

  // 1. Soft Silk Pastel Background
  const bgGrad = ctx.createLinearGradient(0, 0, width, height);
  bgGrad.addColorStop(0, '#fff7fa');
  bgGrad.addColorStop(0.5, '#fcf1f6');
  bgGrad.addColorStop(1, '#f4ecfb');
  ctx.fillStyle = bgGrad;
  ctx.fillRect(0, 0, width, height);

  // Radial silk bloom highlights
  const bloom1 = ctx.createRadialGradient(220, 240, 20, 220, 240, 520);
  bloom1.addColorStop(0, 'rgba(247, 203, 218, 0.42)');
  bloom1.addColorStop(1, 'rgba(247, 203, 218, 0)');
  ctx.fillStyle = bloom1;
  ctx.fillRect(0, 0, width, height);

  const bloom2 = ctx.createRadialGradient(980, 1240, 20, 980, 1240, 560);
  bloom2.addColorStop(0, 'rgba(218, 202, 245, 0.42)');
  bloom2.addColorStop(1, 'rgba(218, 202, 245, 0)');
  ctx.fillStyle = bloom2;
  ctx.fillRect(0, 0, width, height);

  // 2. Rose-Gold Foil Gradient
  const foilGrad = ctx.createLinearGradient(70, 70, width - 70, height - 70);
  foilGrad.addColorStop(0, '#dfa99d');
  foilGrad.addColorStop(0.32, '#b96d76');
  foilGrad.addColorStop(0.65, '#e2b7aa');
  foilGrad.addColorStop(1, '#9d5568');

  // Outer card sheet
  ctx.fillStyle = 'rgba(255, 255, 255, 0.72)';
  ctx.fillRect(68, 68, width - 136, height - 136);

  // Double Rose-Gold Borders
  ctx.strokeStyle = foilGrad;
  ctx.lineWidth = 4;
  ctx.strokeRect(68, 68, width - 136, height - 136);

  ctx.lineWidth = 1.6;
  ctx.strokeRect(92, 92, width - 184, height - 184);

  // Ornate Corner Flourishes
  drawCornerFlourish(ctx, 114, 114, 1, 1, foilGrad);
  drawCornerFlourish(ctx, width - 114, 114, -1, 1, foilGrad);
  drawCornerFlourish(ctx, 114, height - 114, 1, -1, foilGrad);
  drawCornerFlourish(ctx, width - 114, height - 114, -1, -1, foilGrad);

  // Detect loaded display & sans fonts from computed styles
  const computedBodyFont = getComputedStyle(document.body).fontFamily || 'sans-serif';
  const displayFont = '"Playfair Display", Georgia, serif';
  const sansFont = `"Plus Jakarta Sans", ${computedBodyFont}`;

  ctx.textAlign = 'center';

  // 3. Top Kicker
  ctx.font = `600 22px ${sansFont}`;
  ctx.fillStyle = '#9b6a7a';
  ctx.fillText('BIRTHDAY WISH KEEPSAKE', width / 2, 205);

  // 4. Ornate "Pratiksha" Header
  ctx.font = `600 84px ${displayFont}`;
  ctx.fillStyle = '#361f2b';
  ctx.fillText('Pratiksha', width / 2, 308);

  // Subtle decorative divider with diamond center
  ctx.strokeStyle = foilGrad;
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(310, 358);
  ctx.lineTo(568, 358);
  ctx.moveTo(632, 358);
  ctx.lineTo(890, 358);
  ctx.stroke();

  ctx.fillStyle = foilGrad;
  ctx.beginPath();
  ctx.moveTo(width / 2, 346);
  ctx.lineTo(width / 2 + 12, 358);
  ctx.lineTo(width / 2, 370);
  ctx.lineTo(width / 2 - 12, 358);
  ctx.closePath();
  ctx.fill();

  // 5. Vibe Tag Line
  ctx.font = `600 24px ${sansFont}`;
  ctx.fillStyle = '#a45b6c';
  ctx.fillText(`✦   ${payload.vibe}   ✦`, width / 2, 430);

  // 6. Wish Quote Body
  const wishText = `“${payload.wish}”`;
  const wishFontSize = payload.wish.length > 210 ? 34 : payload.wish.length > 120 ? 40 : 46;
  const lineHeight = Math.round(wishFontSize * 1.56);

  ctx.font = `italic 500 ${wishFontSize}px ${displayFont}`;
  ctx.fillStyle = '#361f2b';

  const lines = wrapTextLines(ctx, wishText, 860);
  const maxLines = 11;
  const visibleLines = lines.slice(0, maxLines);
  const totalBlockHeight = visibleLines.length * lineHeight;
  const startY = Math.max(545, 790 - totalBlockHeight / 2);

  visibleLines.forEach((line, idx) => {
    ctx.fillText(line, width / 2, startY + idx * lineHeight);
  });

  // 7. Bottom Keepsake Footer
  ctx.strokeStyle = 'rgba(185, 109, 118, 0.35)';
  ctx.lineWidth = 1.5;
  ctx.beginPath();
  ctx.moveTo(350, 1265);
  ctx.lineTo(850, 1265);
  ctx.stroke();

  ctx.font = `500 22px ${sansFont}`;
  ctx.fillStyle = '#856273';
  ctx.fillText(`Sealed on ${payload.formattedDate}  ·  04 December`, width / 2, 1320);

  ctx.font = `italic 500 24px ${displayFont}`;
  ctx.fillStyle = '#a45b6c';
  ctx.fillText('May this year belong softly and brightly to you.', width / 2, 1368);

  // 8. Export PNG
  const dataUrl = canvas.toDataURL('image/png');
  const link = document.createElement('a');
  link.href = dataUrl;
  link.download = 'pratiksha-birthday-wish.png';
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
}
