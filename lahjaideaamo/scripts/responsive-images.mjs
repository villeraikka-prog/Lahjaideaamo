import imageVariants from '../responsive-images.js';

const escape = value => String(value).replaceAll('&', '&amp;').replaceAll('"', '&quot;');

// Current guide cards: full-width on narrow phones, compact image beside the
// description above 420px, then the desktop article column. No client JS needed.
export const guideImageSizes = '(max-width: 420px) calc(100vw - 80px), (max-width: 600px) 88px, 220px';

export function responsiveImage(source, sizes = guideImageSizes) {
  const image = imageVariants[source];
  if (!image) return null;
  return {
    src: image.src,
    srcset: image.variants.map(([width, url]) => url + ' ' + width + 'w').join(', '),
    sizes,
    width: image.width,
    height: image.height,
  };
}

export function fillResponsiveImages(html) {
  return html.replace(/<img\b[^>]*>/gi, tag => {
    const source = tag.match(/\bsrc\s*=\s*(["'])(.*?)\1/i)?.[2];
    const image = responsiveImage(source?.replaceAll('&amp;', '&'));
    // Keep existing hero/illustration treatments outside this targeted batch.
    if (!image || !image.src.startsWith('/responsive-')) return tag;
    // Author-provided sizes describe special layouts (e.g. editorial covers).
    const sizes = tag.match(/\bsizes\s*=\s*(["'])(.*?)\1/i)?.[2] || image.sizes;
    const cleaned = tag.replace(/\s(?:src|srcset|sizes|width|height)\s*=\s*(["']).*?\1/gi, '');
    return cleaned.replace(/\s*\/?>(\s*)$/, ' src="' + escape(image.src) + '" srcset="' + escape(image.srcset) +
      '" sizes="' + escape(sizes) + '" width="' + image.width + '" height="' + image.height + '">$1');
  });
}
