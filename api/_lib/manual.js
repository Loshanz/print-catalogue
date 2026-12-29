// Designs without an API: every picture in these folders becomes a design, named after the file.
import { readdirSync } from 'node:fs';
import { join } from 'node:path';
import { POKEDEX } from './pokedex.js';

const FOLDERS = [
  { dir: 'cups', cat: 'cups', tag: 'Cup Pokemon', suffix: 'Chill Cup' },
  { dir: 'teapots', cat: 'cups', tag: 'Teapot Pokemon', suffix: 'Teapot' },
  { dir: 'knitted-keychains', cat: 'keychains', tag: 'Knitted keychain' },
  { dir: 'acrylic-keychains', cat: 'keychains', tag: 'Acrylic keychain' },
];
const REGIONS = [/\balola(n)?\b/, /\bgalar(ian)?\b/, /\bhisui(an)?\b/, /\bpaldea(n)?\b/];

const norm = s => s.toLowerCase().replace(/♀/g, ' f ').replace(/♂/g, ' m ')
  .normalize('NFD').replace(/\p{M}|['’.:]/gu, '').replace(/[^a-z0-9]+/g, ' ').trim();
// Longest names first, so "Mime Jr." or "Porygon Z" win over shorter names
const DEX = [...POKEDEX, 'Browt', 'Pombon', 'Gecqua']
  .map((n, i) => [` ${norm(n)} `, i + 1]).sort((a, b) => b[0].length - a[0].length);

// "Alolan-Vulpix-in-the-chill-cup-1" -> "Alolan Vulpix": drop everything from the description onwards
const pokemonName = base => base.replace(/[-_]+/g, ' ')
  .replace(/\s*\b(in the chill cup|chill cup|teapot|3d print)\b.*$/i, '')
  .replace(/\s*\bfemale$/i, '♀').replace(/\s*\bmale$/i, '♂')
  .replace(/(^|\s)\p{Ll}/gu, c => c.toUpperCase()).trim();

// [Pokédex number, 0 = original form or 1-4 = regional variant]
function order(name) {
  const n = ` ${norm(name)} `;
  const hit = DEX.find(([p]) => n.includes(p));
  if (!hit) console.warn('No Pokédex match, sorted to the end:', name);
  return [hit ? hit[1] : 9999, REGIONS.findIndex(r => r.test(n)) + 1];
}

export function loadManual() {
  return FOLDERS.flatMap(({ dir, cat, tag, suffix }) => {
    let files = [];
    try { files = readdirSync(join(process.cwd(), 'public', 'designs', dir)); } catch {}
    return files.filter(f => /\.(jpe?g|png|webp|gif)$/i.test(f)).map(f => {
      const base = f.replace(/\.[^.]+$/, '');
      const name = suffix ? `${pokemonName(base)} ${suffix}` : base.replace(/_/g, ' ').trim();
      return {
        id: `own-${dir}-${f}`, source: 'own', cat, name, tags: [tag],
        image: `/designs/${dir}/${encodeURIComponent(f)}`,
        ...(cat === 'cups' && { order: order(name) }),
      };
    });
  });
}
