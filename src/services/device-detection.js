/** Wählt automatisch eine Glas-Qualität anhand der Geräteleistung. */
export function detectQuality() {
  const nav = navigator;
  if (nav.connection?.saveData) return 'low';
  if (matchMedia('(prefers-reduced-transparency: reduce)').matches) return 'low';
  const cores = nav.hardwareConcurrency || 4;
  const mem = nav.deviceMemory || 4;
  if (cores <= 2 || mem <= 2) return 'low';
  if (cores <= 4 || mem <= 4) return 'medium';
  return 'high';
}
