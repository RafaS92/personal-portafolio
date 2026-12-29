export const portraits = Array.from({
  length: 10
}, (_, i) => {
  const number = String(i + 1).padStart(2, '0');
  return [`women-${number}`, `men-${number}`];
}).flat();
export function portraitUrl(id) {
  return require(`./assets/portraits/${id}.svg`).default;
}
