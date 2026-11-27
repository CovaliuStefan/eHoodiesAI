// The menu has "virtual" sections (New in, Outfits, Brands, Sale) and a few names that
// differ between genders. This maps what the URL says to what the products really have.

const SHOW_ALL = ['noutati', 'outfituri', 'branduri'];   // no category filter, everything of that gender
const SALE = 'reduceri';                                 // only products on sale
const LEAF_ALIAS = { blugi: 'jeans' };
const GENDER_GROUP = { geci: { woman: 'geci femei', child: 'geci copii' } };

// returns { category: string | null, onSale: boolean }
export function resolveCategory({ gen, ctgr, ctgr2, sub }) {
    const onSale = ctgr === SALE;
    const virtualTop = SHOW_ALL.includes(ctgr) || onSale;

    let category = sub || ctgr2 || ctgr || null;

    if (!sub && ctgr2 && virtualTop) {
        // inside a virtual section the second level is a normal group name
        category = ctgr2 === ctgr || SHOW_ALL.includes(ctgr2) ? null : ctgr2;
    } else if (!sub && !ctgr2 && virtualTop) {
        category = null;
    }
    // a leaf that only repeats its section, or the "new in" group of a normal section, means "everything here"
    if (sub && (SHOW_ALL.includes(sub) || sub === ctgr2)) category = SHOW_ALL.includes(sub) ? null : (ctgr2 || ctgr);
    if (!virtualTop && ctgr2 === 'noutati') category = sub || ctgr;
    if (category && LEAF_ALIAS[category]) category = LEAF_ALIAS[category];
    if (category && GENDER_GROUP[category] && GENDER_GROUP[category][gen]) category = GENDER_GROUP[category][gen];
    if (category === 'sneaker si pantofi sport' || category === 'noutati') category = category === 'noutati' ? null : 'incaltaminte';
    return { category, onSale };
}
