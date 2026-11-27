// Display names for the category keys. The keys (Romanian) stay in the URL and the database,
// only what the visitor reads is translated.
const LABELS = {
  noutati: 'New in', outfituri: 'Outfits', imbracaminte: 'Clothing', incaltaminte: 'Footwear', accesorii: 'Accessories',
  branduri: 'Brands', reduceri: 'Sale',
  geci: 'Jackets', 'geci femei': 'Jackets', 'geci copii': 'Jackets', paltoane: 'Coats', sweat: 'Sweatshirts', tricouri: 'T-shirts',
  blugi: 'Jeans', jeans: 'Jeans', pantaloni: 'Trousers', pulovere: 'Sweaters', cardigane: 'Cardigans',
  'pulovere si cardigane': 'Sweaters & cardigans', camasi: 'Shirts', 'pantaloni scurti': 'Shorts', lenjerie: 'Underwear', costume: 'Suits',
  'geci de piele': 'Leather jackets', 'geci de iarna': 'Winter jackets', 'geci bomber': 'Bomber jackets', 'geci de blugi': 'Denim jackets',
  'paltoane de iarna': 'Winter coats', 'paltoane scurte': 'Short coats', trenciuri: 'Trench coats',
  hanorace: 'Hoodies', 'hanorace cu fermoar': 'Zip hoodies', sweatshirt: 'Sweatshirts',
  'tricouri cu maneca lunga': 'Long sleeve tees', 'tricouri polo': 'Polo shirts', 'tank tops': 'Tank tops',
  'slim fit': 'Slim fit', 'skinny fit': 'Skinny fit', 'tapered leg': 'Tapered leg', 'loose fit': 'Loose fit', 'jeans shorts': 'Denim shorts',
  'pantaloni chino': 'Chinos', 'pantaloni de trening': 'Joggers', 'pantaloni cargo': 'Cargo trousers', 'pantaloni lungi': 'Long trousers',
  'camasi casual': 'Casual shirts', 'camasi business': 'Business shirts', 'camasi in carouri': 'Checked shirts', 'camasi de blugi': 'Denim shirts',
  chiloti: 'Briefs', sosete: 'Socks', 'lenjerie de noapte': 'Nightwear', 'camasi de corp': 'Undershirts', halate: 'Robes',
  sacouri: 'Blazers', 'pantaloni de costum': 'Suit trousers', 'sacouri de costum': 'Suit jackets', 'veste de costum': 'Waistcoats',
  'sneaker si pantofi sport': 'Sneakers & trainers', 'bocanci si cizme': 'Boots', pantofi: 'Shoes', 'slapi si sandale': 'Sandals & slides',
  cizme: 'Boots', 'bocanci cu sireturi': 'Lace-up boots', boots: 'Ankle boots', sneaker: 'Sneakers', 'sneaker low': 'Low sneakers',
  'sneaker high': 'High sneakers', 'slip-ons': 'Slip-ons', tenisi: 'Trainers', 'pantofi loafer': 'Loafers', 'pantofi business': 'Business shoes',
  'pantofi casual cu sireturi': 'Casual lace-ups', 'pantofi sport cu sireturi': 'Lace-up trainers', 'pantofi sport': 'Sport shoes',
  'incaltaminte outdoor': 'Outdoor shoes', 'pantofi sport de alergat': 'Running shoes', 'pantofi sport de interior': 'Indoor shoes',
  'flip-flops': 'Flip-flops', sandale: 'Sandals', slapi: 'Slides', 'papuci de casa': 'Slippers',
  curele: 'Belts', 'curele din piele': 'Leather belts', 'curele casual': 'Casual belts', 'sepci si cacioli': 'Caps & hats', 'sepci si caciuli': 'Caps & hats',
  caciuli: 'Beanies', sepci: 'Caps', 'genti si rucsacuri': 'Bags & backpacks', genti: 'Bags', rucsacuri: 'Backpacks',
  'ceasuri si bijuterii': 'Watches & jewellery', ceasuri: 'Watches', lanturi: 'Chains', bratari: 'Bracelets',
  'fulare si esarfe': 'Scarves', fulare: 'Scarves', esarfe: 'Scarves', portofele: 'Wallets', manusi: 'Gloves',
  'cravate si accesorii': 'Ties & accessories', cravate: 'Ties', papioane: 'Bow ties', ochelari: 'Sunglasses', 'ochelari de soare': 'Sunglasses',
};

const capitalize = (s) => (s ? s.charAt(0).toUpperCase() + s.slice(1) : s);

export function categoryLabel(key) {
  if (!key) return '';
  const k = String(key);
  return LABELS[k] || capitalize(k);
}
