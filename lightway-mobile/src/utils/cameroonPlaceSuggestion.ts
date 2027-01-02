const CAMEROON_CITY_NAMES = [
  'Bafoussam', 'Bamenda', 'Bertoua', 'Buea', 'Douala', 'Ebolowa',
  'Garoua', 'Kribi', 'Kumba', 'Limbe', 'Maroua', 'Ngaoundere', 'Yaounde',
];

function normalize(value: string): string {
  return value.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLocaleLowerCase('fr').trim();
}

function editDistance(a: string, b: string): number {
  const row = Array.from({ length: b.length + 1 }, (_, index) => index);
  for (let i = 1; i <= a.length; i += 1) {
    let diagonal = row[0];
    row[0] = i;
    for (let j = 1; j <= b.length; j += 1) {
      const previous = row[j];
      row[j] = Math.min(row[j] + 1, row[j - 1] + 1, diagonal + (a[i - 1] === b[j - 1] ? 0 : 1));
      diagonal = previous;
    }
  }
  return row[b.length];
}

export function suggestCameroonCity(query: string): string | null {
  const clean = normalize(query);
  if (clean.length < 3) return null;
  let best: { name: string; distance: number } | null = null;
  for (const name of CAMEROON_CITY_NAMES) {
    const distance = editDistance(clean, normalize(name));
    if (distance > 2 || distance === 0) continue;
    if (!best || distance < best.distance) best = { name, distance };
  }
  return best?.name ?? null;
}