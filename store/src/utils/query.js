// The catalog URL looks like /2/products/gen=man&ctgr=imbracaminte&brandCat=nike,puma
// These helpers read and change that string without the substring tricks
// (indexOf("ctgr") also matched "ctgr2" and "sub_ctgr1").

export function parseQuery(q) {
    const out = {};
    if (!q) return out;
    q.split('&').forEach(part => {
        if (!part) return;
        const i = part.indexOf('=');
        if (i < 0) return;
        out[part.slice(0, i)] = part.slice(i + 1);
    });
    return out;
}

export function buildQuery(obj) {
    return Object.keys(obj)
        .filter(k => obj[k] !== undefined && obj[k] !== null && obj[k] !== '')
        .map(k => `${k}=${obj[k]}`)
        .join('&');
}

// returns the value or false, same as the old helper so callers keep working
export function getProp(q, key) {
    const v = parseQuery(q)[key];
    return v === undefined || v === '' ? false : v;
}

export function setProp(q, key, value) {
    return buildQuery({ ...parseQuery(q), [key]: value });
}

// removing a category also drops the levels below it
const CHILDREN = { ctgr: ['ctgr2', 'sub_ctgr1'], ctgr2: ['sub_ctgr1'] };

export function removeProp(q, key) {
    const obj = parseQuery(q);
    [key, ...(CHILDREN[key] || [])].forEach(k => delete obj[k]);
    return buildQuery(obj);
}

// changing a parent category resets the levels below it
export function changeProp(q, key, value) {
    const obj = parseQuery(q);
    (CHILDREN[key] || []).forEach(k => delete obj[k]);
    obj[key] = value;
    return buildQuery(obj);
}

export const addProp = setProp;

export function getList(q, key) {
    const v = getProp(q, key);
    return v ? v.split(',').filter(Boolean) : [];
}

// adds the value to a comma separated list, or removes it if already there
export function toggleListValue(q, key, value) {
    const list = getList(q, key);
    const next = list.includes(value) ? list.filter(x => x !== value) : [...list, value];
    return next.length ? setProp(q, key, next.join(',')) : removeProp(q, key);
}

export const productsUrl = (q) => `/2/products/${q || ''}`;
