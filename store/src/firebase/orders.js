// Orders are written by the payment server, the browser only reads its own.
import { collection, query, where, getDocs } from 'firebase/firestore';
import { firestore } from './client';

export async function handleFetchTransactions(filters = {}) {
    const constraints = filters.email
        ? [where('customer_details.email', filters.email.operator, filters.email.value)]
        : [];
    const snapshot = await getDocs(query(collection(firestore, 'transactions'), ...constraints));
    return snapshot.docs.map(d => ({ ...d.data(), documentID: d.id }));
}
