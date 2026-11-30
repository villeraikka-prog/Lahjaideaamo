export function blogSlug(value) {
  const slug = String(value ?? '').normalize('NFC').toLowerCase();
  if (!/^[\p{L}\p{N}]+(?:[-_][\p{L}\p{N}]+)*$/u.test(slug) || Buffer.byteLength(slug) > 200 ||
      /^(con|prn|aux|nul|com[1-9]|lpt[1-9])$/.test(slug)) throw new Error('Invalid blog slug.');
  return slug;
}
