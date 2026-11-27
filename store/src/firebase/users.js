// The signed in user's profile, cart and favorites (one document per user).
import { doc, getDoc, setDoc, updateDoc, increment, deleteField, arrayRemove, arrayUnion } from 'firebase/firestore';
import { firestore } from './client';

const userRef = (uid) => doc(firestore, 'users', `${uid}`);

// creates the profile the first time someone signs in
export async function handleUserProfile(userAuth, additionalData) {
    if (!userAuth) return;
    const ref = userRef(userAuth.uid);
    const snapshot = await getDoc(ref);

    if (!snapshot.exists()) {
        const { displayName, email, uid } = userAuth;
        try {
            await setDoc(ref, {
                displayName,
                email,
                creationDate: new Date(),
                uid,
                favorites: [],
                cart: {},
                ...additionalData,
            });
            await setDoc(doc(firestore, 'users', `${uid}`, 'moreUserInfo', 'cartItems'), {}, { merge: true });
        } catch (err) {
            console.error('Could not create the user profile:', err);
        }
    }
    return ref;
}

export async function handleFetchCart(userAuth) {
    if (!userAuth) throw new Error('No user');
    return [Object.keys(userAuth.cart), userAuth.cart];
}

// itemId "clearCart" empties the cart, a change of 0 removes the product,
// otherwise the quantity changes by incrementValue (never below 1)
export async function handleUpdateCart(userAuth, itemId, incrementValue) {
    if (!userAuth) return;
    const ref = userRef(userAuth.uid);
    const snapshot = await getDoc(ref);
    if (!snapshot.exists()) return [];

    const data = snapshot.data();
    if (itemId === 'clearCart') {
        await updateDoc(ref, { cart: {} });
    } else if (data.cart[itemId] + incrementValue <= 0 || incrementValue === 0) {
        await updateDoc(ref, { [`cart.${itemId}`]: deleteField() });
    } else {
        await updateDoc(ref, { [`cart.${itemId}`]: increment(incrementValue || 1) });
    }
    return data;
}

export async function handleUpdateFavorites(userAuth, itemId) {
    if (!userAuth) return;
    const isFavorite = userAuth.favorites.includes(itemId);
    await updateDoc(userRef(userAuth.uid), {
        favorites: isFavorite ? arrayRemove(itemId) : arrayUnion(itemId),
    });
    return userAuth;
}
