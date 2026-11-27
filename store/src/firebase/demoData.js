// Local copy of the catalog. It is used when Firestore can't be reached
// (quota exceeded, no network, no config) so the shop never shows up empty.
// The catalog is big, so it is loaded on first use instead of sitting in the main bundle.
let catalogPromise = null;
const loadCatalog = () => {
    if (!catalogPromise) {
        catalogPromise = import('../admin/items.json').then(mod =>
            (mod.default || mod).map((item, i) => ({
                ...item,
                id: item.id || `demo-${i + 1}`,
                documentID: item.id || `demo-${i + 1}`,
            }))
        );
    }
    return catalogPromise;
};

const getValue = (item, path) =>
    path.split('.').reduce((acc, key) => (acc == null ? acc : acc[key]), item);

const matchers = {
    '==': (a, b) => a === b,
    '!=': (a, b) => a !== b,
    '>': (a, b) => a > b,
    '>=': (a, b) => a >= b,
    '<': (a, b) => a < b,
    '<=': (a, b) => a <= b,
    in: (a, b) => Array.isArray(b) && b.includes(a),
    'array-contains': (a, b) => Array.isArray(a) && a.includes(b),
};

const constraintsFrom = (filters = {}) => {
    const list = [];
    const push = (field, f) => f && list.push([field, f.operator, f.value]);
    ['category', 'gen', 'color', 'brand', 'onSale', 'name', 'id', 'groupId', 'primaryInGroup']
        .forEach(key => push(key, filters[key]));
    if (filters.size) list.push([`size.${filters.size.value}`, filters.size.operator, true]);
    if (filters.keywords) list.push([`keywords.${filters.keywords.value}`, filters.keywords.operator, 0]);
    return list;
};

export const getDemoProducts = async (filters) => {
    const constraints = constraintsFrom(filters);
    const catalog = await loadCatalog();
    return catalog.filter(item =>
        constraints.every(([field, op, value]) => {
            const fn = matchers[op];
            const actual = getValue(item, field);
            return fn && actual !== undefined && fn(actual, value);
        })
    );
};
