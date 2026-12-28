// Decides which tags each design gets. Edit the lists below to change the results.
const range = (a, b) => Array.from({ length: b - a + 1 }, (_, i) => a + i);

const GEN_END = [151, 251, 386, 493, 649, 721, 809, 905, 1025]; // last Pokédex number of Gen 1 to Gen 9
const EEVEE = new Set([133, 134, 135, 136, 196, 197, 470, 471, 700]);

// First-stage starters; each evolution line is the base number plus the next two
const STARTER_BASES = [1, 4, 7, 152, 155, 158, 252, 255, 258, 387, 390, 393, 495, 498, 501, 650, 653, 656, 722, 725, 728, 810, 813, 816, 906, 909, 912];
const STARTERS = new Set(STARTER_BASES.flatMap(n => [n, n + 1, n + 2]));
// Final evolutions by name, so Mega designs without a number still get the Starter tag
const STARTER_FINALS = ['venusaur', 'charizard', 'blastoise', 'meganium', 'typhlosion', 'feraligatr', 'sceptile', 'blaziken', 'swampert',
  'torterra', 'infernape', 'empoleon', 'serperior', 'emboar', 'samurott', 'chesnaught', 'delphox', 'greninja',
  'decidueye', 'incineroar', 'primarina', 'rillaboom', 'cinderace', 'inteleon', 'meowscarada', 'skeledirge', 'quaquaval'];

// Legendary + mythical + ultra beast, by Pokédex number (Paradox Pokémon are not included)
const LEGENDARY = new Set([
  144, 145, 146, 150, 151, 243, 244, 245, 249, 250, 251,
  ...range(377, 386), ...range(480, 494), ...range(638, 649), ...range(716, 721),
  772, 773, ...range(785, 809), ...range(888, 898), 905,
  1001, 1002, 1003, 1004, 1007, 1008, 1014, 1015, 1016, 1017, 1024, 1025,
]);

const NOT_BALLS = []; // names (or parts of names) of designs that should NOT get the Pokeball tag

// Tag -> words in the design's name (not case sensitive). A design gets the tag if its name contains any of them.
const WORD_TAGS = {
  'Classic Pokeball': [
    'poke ball', 'pokeball', 'poké ball', 'pokéball', 'great ball', 'ultra ball', 'master ball', 'premier ball', 'luxury ball',
    'timer ball', 'net ball', 'dive ball', 'nest ball', 'repeat ball', 'quick ball', 'dusk ball', 'heal ball', 'cherish ball',
    'level ball', 'lure ball', 'moon ball', 'friend ball', 'love ball', 'heavy ball', 'fast ball', 'park ball', 'sport ball',
    'safari ball', 'dream ball', 'beast ball', 'strange ball', 'feather ball', 'wing ball', 'jet ball', 'leaden ball',
    'gigaton ball', 'origin ball', 'openable', 'knitted', 'tera orb',
  ],
  'Poncho Pokeball': ['poncho'],
  'Gen 1 Pokeball': ['missingno', 'missigno', 'missing no'],
  'Videogame/anime Pokeball': ['korok', 'pochita', 'totoro', 'kirby', 'iron man', 'captain america'],
  'One Piece Pokeball': ['one piece', 'luffy', 'zoro', 'buggy'],
  'Eeveelution Pokeball': ['eevee', 'vaporeon', 'jolteon', 'flareon', 'espeon', 'umbreon', 'leafeon', 'glaceon', 'sylveon'],
  'Gen 10 Pokeball': ['browt', 'pombon', 'geqcua', 'gecqua'],
  'Starter Pokeball': ['browt', 'pombon', 'geqcua', 'gecqua', ...STARTER_FINALS],
  'Legendary Pokeball': [], // add names here for legendary designs that have no number
};
// Designs that get ONLY these tags (plus Pokeball), whatever their number or name would normally give them
const ONLY_TAGS = [
  { words: ['brook', 'chopper', 'usopp', 'franky'], tags: ['One Piece Pokeball'] },
  { words: ['kurama'], tags: ['Videogame/anime Pokeball'] },
];
// Words that must NOT trigger a tag even when they contain one of its words ("zoroark" contains "zoro")
const NEVER = { 'One Piece Pokeball': ['zoroark'] };
export function tagsFor(item) {
  const name = item.name.toLowerCase();
  const only = ONLY_TAGS.find(o => o.words.some(w => name.includes(w)));
  if (only) return ['Pokeball', ...only.tags];
  const m = /(?<!\d)(\d{3,4})(?!\d)/.exec(item.name);
  const num = item.dex ?? (m ? +m[1] : null);
  const tags = new Set();
  if (!NOT_BALLS.some(s => name.includes(s.toLowerCase()))) tags.add('Pokeball');
  if (num) {
    const g = GEN_END.findIndex(end => num <= end);
    if (g >= 0) tags.add(`Gen ${g + 1} Pokeball`);
    if (STARTERS.has(num)) tags.add('Starter Pokeball');
    if (EEVEE.has(num)) tags.add('Eeveelution Pokeball');
    if (LEGENDARY.has(num)) tags.add('Legendary Pokeball');
  }
  if (/\bmega\b/.test(name)) tags.add('Mega evolution Pokeball');
    // Classic: anything with the word "team" in the name, plus these standalone ball names
  if (/\b(team|clone ball|dark ball|gs ball|unite ball)\b/.test(name)) tags.add('Classic Pokeball');
  for (const [tag, words] of Object.entries(WORD_TAGS)) {
    if (NEVER[tag]?.some(w => name.includes(w))) continue;
    if (words.some(w => name.includes(w))) tags.add(tag);
  }
  // Fallback: if nothing above gave a generation, use the one CPL3D supplies (covers new generations automatically)
  if (![...tags].some(t => t.startsWith('Gen '))) {
    const cg = Number(item.gen);
    if (cg >= 1 && cg <= 10) tags.add(`Gen ${cg} Pokeball`);
  }
  return [...tags];
}
