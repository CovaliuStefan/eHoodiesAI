// Builds src/admin/items.json: the 300 original products (with photos) plus a
// large generated catalog without photos (the UI draws a placeholder for them).
// Run: node scripts/generate-products.js
const fs = require('fs');
const path = require('path');

// --- taxonomy, read from the menu data so every product has a valid category path
let src = fs.readFileSync(path.join(__dirname, '../src/z_site2/data2/categorii.js'), 'utf8');
src = src.replace(/require\([^)]*\)(\.default)?/g, '""').replace('export default categorii;', '').replace(/^const categorii/m, 'var categorii');
const categorii = new Function(src + ';return categorii;')();

// seeded random, so the output is the same on every run
let seed = 20240607;
const rnd = () => { seed = (seed * 1664525 + 1013904223) % 4294967296; return seed / 4294967296; };
const pick = (a) => a[Math.floor(rnd() * a.length)];
const int = (a, b) => a + Math.floor(rnd() * (b - a + 1));
const shuffle = (a) => a.map(v => [rnd(), v]).sort((x, y) => x[0] - y[0]).map(x => x[1]);

const BRANDS = ['adidas', 'jordan', "levi's", 'nike', 'puma', 'reebok', 'tommy hilfiger', 'zara'];
const COLORS = [
  { hex: '000000', name: 'black' }, { hex: '808080', name: 'grey' }, { hex: 'FFFFFF', name: 'white' },
  { hex: 'FF0000', name: 'red' }, { hex: 'FFA500', name: 'orange' }, { hex: '0000FF', name: 'blue' },
];
const STYLES = ['Classic', 'Essential', 'Modern', 'Urban', 'Retro', 'Premium', 'Sport', 'Active', 'Heritage', 'Core', 'Street', 'Everyday'];

const KIDS_OK = () => true;

// price range per top level group
const PRICE = { imbracaminte: [69, 449], incaltaminte: [149, 649], accesorii: [29, 299] };
const GROUP_PRICE_BOOST = { 'geci': 1.5, 'geci femei': 1.5, 'geci copii': 1.3, paltoane: 1.7, costume: 1.8, 'pantofi': 1.2, 'bocanci si cizme': 1.3, 'ceasuri si bijuterii': 1.6 };

const MATERIALS = {
  sweat: ['80% cotton, 20% polyester', '100% organic cotton', '70% cotton, 30% recycled polyester'],
  tricouri: ['100% cotton', '95% cotton, 5% elastane', '60% cotton, 40% polyester'],
  geci: ['100% polyester, padded', 'Nylon shell, recycled fill', 'Cotton blend with quilted lining'],
  paltoane: ['70% wool, 30% polyamide', 'Wool blend, viscose lining'],
  jeans: ['98% cotton, 2% elastane', '100% cotton denim', '92% cotton, 6% polyester, 2% elastane'],
  pantaloni: ['97% cotton, 3% elastane', '65% polyester, 35% viscose', '100% cotton twill'],
  'pulovere si cardigane': ['50% merino wool, 50% acrylic', '100% soft cotton knit'],
  camasi: ['100% cotton poplin', '55% cotton, 45% linen', 'Cotton flannel'],
  lenjerie: ['95% cotton, 5% elastane', '100% combed cotton'],
  costume: ['Wool blend, fully lined', 'Polyester and viscose blend'],
  incaltaminte: ['Leather and rubber sole', 'Textile upper, EVA sole', 'Suede upper, cushioned insole', 'Synthetic leather, rubber outsole'],
  accesorii: ['Genuine leather', 'Canvas and metal hardware', 'Cotton blend', 'Stainless steel and glass'],
};
const FITS = ['Regular fit', 'Relaxed fit', 'Slim fit', 'Oversized fit'];
const CARE = ['Machine wash at 30°C', 'Wash inside out, do not tumble dry', 'Dry clean only', 'Wipe clean with a damp cloth'];
const FEATURES = {
  sweat: ['Kangaroo pocket', 'Ribbed cuffs and hem', 'Soft brushed lining', 'Adjustable drawstring hood'],
  tricouri: ['Breathable fabric', 'Reinforced neckline', 'Tagless label', 'Pre-washed for softness'],
  geci: ['Water resistant finish', 'Zip pockets', 'Elastic cuffs', 'Packable design'],
  paltoane: ['Warm lining', 'Button closure', 'Two side pockets', 'Notched collar'],
  jeans: ['Five pocket design', 'Zip fly', 'Stay-black wash', 'Reinforced seams'],
  pantaloni: ['Elastic waistband', 'Side pockets', 'Tapered leg', 'Stretch comfort'],
  'pulovere si cardigane': ['Ribbed trims', 'Soft hand feel', 'Easy layering piece'],
  camasi: ['Button down collar', 'Chest pocket', 'Curved hem'],
  lenjerie: ['Soft waistband', 'Seamless comfort', 'Multi-pack friendly'],
  costume: ['Structured shoulders', 'Inner pockets', 'Tailored cut'],
  incaltaminte: ['Cushioned insole', 'Non-slip outsole', 'Padded collar', 'Lightweight construction'],
  accesorii: ['Adjustable', 'Durable hardware', 'Gift ready', 'Lightweight'],
};

const topOf = (top) => (top === 'incaltaminte' ? 'incaltaminte' : top === 'accesorii' ? 'accesorii' : 'imbracaminte');
const cleanLeaf = (leaf) => leaf;

function materialFor(top, group) {
  const key = top === 'imbracaminte' ? (MATERIALS[group.replace(/ (femei|copii)$/, '')] ? group.replace(/ (femei|copii)$/, '') : 'tricouri') : top;
  return pick(MATERIALS[key]);
}
function featuresFor(top, group) {
  const key = top === 'imbracaminte' ? (FEATURES[group.replace(/ (femei|copii)$/, '')] ? group.replace(/ (femei|copii)$/, '') : 'tricouri') : top;
  return shuffle(FEATURES[key]).slice(0, 3);
}

// 3 different hoodie photos per color variant, spread over the group
function photosFor(gid) {
  const start = parseInt(gid.slice(-4), 36) % HOODIE_PHOTOS.length;
  return [0, 1, 2].map(k => HOODIE_PHOTOS[(start + k * 3 + out.length) % HOODIE_PHOTOS.length]);
}

function makeSizes() {
  const sizes = { XS: true, S: true, M: true, L: true, XL: true, XXL: true };
  let off = 0;
  Object.keys(sizes).forEach(k => { if (off < 3 && rnd() < 0.15) { sizes[k] = false; off++; } });
  return sizes;
}

const out = [];
let groupCounter = 0;

// The only photos in the project are hoodies, so only hoodies get photos.
const HOODIE_PHOTOS = [...new Set(JSON.parse(fs.readFileSync(path.join(__dirname, 'photo-items.json'), 'utf8')).flatMap(i => i.image))];

function addGroup({ gen, top, group, leaf, forceSale = false }) {
  const topKey = topOf(top);
  const [pmin, pmax] = PRICE[topKey];
  const boost = GROUP_PRICE_BOOST[group] || 1;
  const price = Math.min(799, Math.round(int(pmin, pmax) * boost / 1) );
  const brand = pick(BRANDS);
  const style = pick(STYLES);
  const nColors = int(2, 4);
  const colors = shuffle(COLORS).slice(0, nColors);
  const gid = 'GR_' + (seed.toString(36) + (groupCounter++).toString(36)).slice(-9);
  const onSale = forceSale || rnd() < 0.35;
  const sale = Math.round(price * (0.7 + rnd() * 0.15));
  const material = materialFor(topKey, group);
  // the leaf already says the fit for jeans ("slim fit"), otherwise pick one
  const fit = topKey !== 'imbracaminte' ? null
    : /fit$/.test(leaf) ? leaf[0].toUpperCase() + leaf.slice(1)
    : leaf === 'tapered leg' ? 'Tapered fit' : pick(FITS);
  const AMBIGUOUS = ['slim fit', 'skinny fit', 'tapered leg', 'loose fit'];
  const typeName = AMBIGUOUS.includes(leaf) ? `jeans ${leaf}` : leaf;
  const features = featuresFor(topKey, group);
  const points = int(1, 10);
  const category = [top, group, leaf];

  colors.forEach((c, idx) => {
    const name = `${style} ${brand} ${typeName} ${c.name}`;
    const words = [brand, leaf, group, c.name, style.toLowerCase()];
    const keywords = {};
    words.forEach((w, i) => { keywords[w] = Math.max(1, 10 - i * 2); });
    leaf.split(' ').forEach(w => { if (w.length > 3 && !(w in keywords)) keywords[w] = 3; });
    const description = [
      `${style} ${typeName} from ${brand}, in ${c.name}.`,
      topKey === 'incaltaminte' ? 'Made for all day comfort, from the commute to the weekend.'
        : topKey === 'accesorii' ? 'A small detail that finishes any outfit.'
        : 'An easy piece that works with almost everything in your wardrobe.',
      fit ? `${fit}.` : '',
    ].filter(Boolean).join(' ');
    out.push({
      name, brand, gen, price, sale, onSale, points,
      primaryInGroup: idx === 0, groupId: gid,
      color: c.hex, colorname: c.name,
      category, colors: colors.map(x => x.hex),
      image: group.replace(/ (femei|copii)$/, '') === 'sweat' ? photosFor(gid) : [],
      size: makeSizes(),
      keywords,
      description,
      details: [
        `Material: ${material}`,
        ...(fit ? [`Fit: ${fit}`] : []),
        ...features,
        `Care: ${pick(CARE)}`,
      ],
    });
  });
}

const GROUPS_PER_LEAF = 2;
const seen = new Set();
categorii.forEach(g => {
  const gen = g.category_name;
  if (!['man', 'woman', 'child'].includes(gen)) return;
  ['imbracaminte', 'incaltaminte', 'accesorii'].forEach(top => {
    const tree = g.sub_ctgr1[top];
    if (!tree) return;
    Object.keys(tree).forEach(group => {
      if (group === 'noutati') return; // it only repeats the other groups
      tree[group].forEach(leaf => {
        if (!KIDS_OK(gen, leaf)) return;
        const key = [gen, top, group, leaf].join('|');
        if (seen.has(key)) return;
        seen.add(key);
        for (let i = 0; i < GROUPS_PER_LEAF; i++) addGroup({ gen, top, group, leaf: cleanLeaf(leaf), forceSale: i === 0 });
      });
    });
  });
});

const photoItems = JSON.parse(fs.readFileSync(path.join(__dirname, 'photo-items.json'), 'utf8'));
// original items keep their photo only if it really is a hoodie
const originals = photoItems.map(i => (i.category[1] === 'sweat' ? i : { ...i, image: [] }));
const all = [...originals, ...out];
fs.writeFileSync(path.join(__dirname, '../src/admin/items.json'), JSON.stringify(all));
const groups = new Set(all.filter(i => i.primaryInGroup).map(i => i.groupId)).size;
console.log(`${all.length} products (${groups} groups): ${photoItems.length} originals + ${out.length} generated; ${all.filter(i => i.image.length).length} have photos`);
