// Catalog access. Reads go to Firestore; if it is not configured, empty or unreachable
// the bundled catalog answers instead, so the shop never loads empty.
import { collection, query, where, getDocs, doc, setDoc } from 'firebase/firestore';
import { firestore } from './client';
import { isFirebaseConfigured } from './config';
import { getDemoProducts } from './demoData';

const FIRESTORE_TIMEOUT = 8000;

// filters look like { gen: { operator: '==', value: 'man' }, ... }
function buildConstraints(filters = {}) {
    const where_ = (field, f) => where(field, f.operator, f.value);
    const plain = ['category', 'gen', 'color', 'brand', 'onSale', 'name', 'id', 'groupId', 'primaryInGroup'];

    return [
        ...plain.filter(key => filters[key]).map(key => where_(key, filters[key])),
        ...(filters.size ? [where(`size.${filters.size.value}`, filters.size.operator, true)] : []),
        ...(filters.keywords ? [where(`keywords.${filters.keywords.value}`, filters.keywords.operator, 0)] : []),
    ];
}

export async function handleFetchProducts(filters = {}) {
    if (!isFirebaseConfigured) return getDemoProducts(filters);

    const timeout = new Promise((_, reject) => setTimeout(() => reject(new Error('firestore timeout')), FIRESTORE_TIMEOUT));
    try {
        const ref = query(collection(firestore, 'items'), ...buildConstraints(filters));
        const snapshot = await Promise.race([getDocs(ref), timeout]);
        const products = snapshot.docs.map(d => ({ ...d.data(), documentID: d.id }));
        return products.length ? products : getDemoProducts(filters);
    } catch (err) {
        console.warn('Firestore unavailable, using the local catalog.', err.message);
        return getDemoProducts(filters);
    }
}

// admin only (the database rules enforce it as well)
export async function createItem(item) {
    try {
        const newDocRef = doc(collection(firestore, 'items'));
        const payload = { ...item, id: newDocRef.id, groupId: item.groupId || newDocRef.id };
        await setDoc(newDocRef, payload);
        return { success: true, id: newDocRef.id };
    } catch (err) {
        console.error('createItem error:', err);
        return { success: false, error: err };
    }
}
