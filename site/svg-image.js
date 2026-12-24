const SVG_NS = 'http://www.w3.org/2000/svg';
const XLINK_NS = 'http://www.w3.org/1999/xlink';

/** Extract the first embedded raster image from an SVG wrapper. */
export function svgEmbeddedImage(text) {
  const doc = new DOMParser().parseFromString(text, 'image/svg+xml');
  if (doc.querySelector('parsererror')) {
    throw new Error('The file is not valid SVG.');
  }
  if (doc.documentElement.localName !== 'svg') {
    throw new Error('The file is not an SVG document.');
  }

  const images = Array.from(doc.getElementsByTagNameNS(SVG_NS, 'image'));
  for (const image of images) {
    const href = image.getAttribute('href') ?? image.getAttributeNS(XLINK_NS, 'href');
    if (!href) continue;
    const match = /^data:(image\/(?:png|jpe?g|webp));base64,([\s\S]+)$/i.exec(href.trim());
    if (!match) continue;
    const binary = atob(match[2].replace(/\s+/g, ''));
    const bytes = new Uint8Array(binary.length);
    for (let i = 0; i < binary.length; i++) bytes[i] = binary.charCodeAt(i);
    return { blob: new Blob([bytes], { type: match[1] }), mime: match[1] };
  }
  throw new Error('No embedded PNG, JPEG or WebP image found in this SVG.');
}
