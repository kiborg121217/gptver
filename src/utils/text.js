export function normalizeText(value) {
  return String(value || '').replace(/\s+/g, ' ').trim();
}

export function truncateText(value, maxChars) {
  const text = String(value || '');
  if (text.length <= maxChars) return text;
  return `${text.slice(0, maxChars - 1)}…`;
}

export function splitMessage(text, maxChars) {
  const source = String(text || '');
  if (source.length <= maxChars) return [source];

  const chunks = [];
  let rest = source;

  while (rest.length > maxChars) {
    let cut = rest.lastIndexOf('\n', maxChars);
    if (cut < Math.floor(maxChars * 0.6)) cut = rest.lastIndexOf(' ', maxChars);
    if (cut < Math.floor(maxChars * 0.6)) cut = maxChars;

    chunks.push(rest.slice(0, cut).trim());
    rest = rest.slice(cut).trim();
  }

  if (rest) chunks.push(rest);
  return chunks;
}
