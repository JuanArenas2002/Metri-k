/**
 * Descarga el primer <svg> que cuelgue del contenedor como PNG.
 *
 * Los charts usan tokens CSS (`var(--metrik-*)`) en `fill` y `stroke`.
 * Estos no resuelven en un SVG aislado (fuera del documento), así que
 * inyectamos un `<style>` dentro del SVG clonado con los valores concretos
 * de los tokens para que se rastericen correctamente.
 */

const TOKEN_NAMES = [
  '--metrik-teal-300',
  '--metrik-teal-500',
  '--metrik-teal-600',
  '--metrik-teal-700',
  '--metrik-coral-300',
  '--metrik-coral-500',
  '--metrik-coral-600',
  '--metrik-coral-700',
  '--metrik-amber-500',
  '--metrik-slate-300',
  '--metrik-slate-400',
  '--metrik-slate-500',
  '--metrik-primary',
  '--metrik-fg',
  '--metrik-fg-muted',
  '--metrik-fg-subtle',
  '--metrik-border',
  '--metrik-surface',
];

export async function downloadChartAsPng(container: HTMLElement, filename: string): Promise<void> {
  const svgEl = container.querySelector('svg');
  if (!svgEl) return;

  const cloned = svgEl.cloneNode(true) as SVGSVGElement;
  const { width, height } = svgEl.getBoundingClientRect();
  cloned.setAttribute('xmlns', 'http://www.w3.org/2000/svg');
  cloned.setAttribute('width', String(width));
  cloned.setAttribute('height', String(height));

  // Inyecta los tokens resueltos como CSS vars dentro del SVG.
  const rootStyle = getComputedStyle(document.documentElement);
  const tokens = TOKEN_NAMES.map(
    (n) => `${n}: ${rootStyle.getPropertyValue(n).trim() || '#000'};`,
  ).join(' ');
  const styleEl = document.createElementNS('http://www.w3.org/2000/svg', 'style');
  styleEl.textContent = `svg { ${tokens} font-family: sans-serif; }`;
  cloned.insertBefore(styleEl, cloned.firstChild);

  const xml = new XMLSerializer().serializeToString(cloned);
  const dataUrl = 'data:image/svg+xml;base64,' + btoa(unescape(encodeURIComponent(xml)));

  const img = new Image();
  await new Promise<void>((resolve, reject) => {
    img.onload = () => resolve();
    img.onerror = () => reject(new Error('No se pudo renderizar el SVG'));
    img.src = dataUrl;
  });

  const scale = window.devicePixelRatio || 2;
  const canvas = document.createElement('canvas');
  canvas.width = Math.max(1, Math.round(width * scale));
  canvas.height = Math.max(1, Math.round(height * scale));
  const ctx = canvas.getContext('2d');
  if (!ctx) return;
  ctx.scale(scale, scale);

  // Fondo sólido para evitar transparencia.
  const surface = rootStyle.getPropertyValue('--metrik-surface').trim() || '#ffffff';
  ctx.fillStyle = surface;
  ctx.fillRect(0, 0, width, height);
  ctx.drawImage(img, 0, 0, width, height);

  await new Promise<void>((resolve) => {
    canvas.toBlob((blob) => {
      if (!blob) {
        resolve();
        return;
      }
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = `${filename}.png`;
      a.click();
      URL.revokeObjectURL(url);
      resolve();
    }, 'image/png');
  });
}
