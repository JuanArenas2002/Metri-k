/**
 * Descarga el primer <svg> que cuelgue del contenedor como PNG.
 *
 * Los charts colorean con tokens CSS (`var(--chart-N)`, `var(--metrik-*)`,
 * `var(--color-*)`). Estos NO resuelven en un SVG aislado (fuera del documento),
 * así que recorremos el SVG clonado y reemplazamos cada `var(...)` en
 * fill/stroke/stop-color/style por su color CONCRETO antes de rasterizar.
 */

const COLOR_ATTRS = ['fill', 'stroke', 'stop-color', 'flood-color', 'color'];

/** Resuelve cualquier valor con `var()` a su rgb() concreto vía elemento sonda. */
function makeColorResolver() {
  const probe = document.createElement('span');
  probe.style.cssText = 'position:absolute;width:0;height:0;visibility:hidden;pointer-events:none';
  document.body.appendChild(probe);
  const cache = new Map<string, string>();
  return {
    resolve(value: string): string {
      if (!value || !value.includes('var(')) return value;
      const hit = cache.get(value);
      if (hit) return hit;
      probe.style.color = '';
      probe.style.color = value;
      const out = getComputedStyle(probe).color || value;
      cache.set(value, out);
      return out;
    },
    dispose() {
      probe.remove();
    },
  };
}

export async function downloadChartAsPng(container: HTMLElement, filename: string): Promise<void> {
  const svgEl = container.querySelector('svg');
  if (!svgEl) return;

  const cloned = svgEl.cloneNode(true) as SVGSVGElement;
  const { width, height } = svgEl.getBoundingClientRect();
  cloned.setAttribute('xmlns', 'http://www.w3.org/2000/svg');
  cloned.setAttribute('width', String(width));
  cloned.setAttribute('height', String(height));

  // Sustituye cualquier var() por su color concreto (los tokens del documento
  // no existen dentro del SVG aislado al rasterizar).
  const resolver = makeColorResolver();
  for (const el of [cloned, ...cloned.querySelectorAll<SVGElement>('*')]) {
    for (const attr of COLOR_ATTRS) {
      const a = el.getAttribute(attr);
      if (a && a.includes('var(')) el.setAttribute(attr, resolver.resolve(a));
    }
    const style = el.getAttribute('style');
    if (style && style.includes('var(')) {
      el.setAttribute('style', style.replace(/var\([^)]*\)/g, (m) => resolver.resolve(m)));
    }
  }
  resolver.dispose();

  const styleEl = document.createElementNS('http://www.w3.org/2000/svg', 'style');
  styleEl.textContent = 'svg { font-family: sans-serif; }';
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
  const surface =
    getComputedStyle(document.documentElement).getPropertyValue('--metrik-surface').trim() || '#ffffff';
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
