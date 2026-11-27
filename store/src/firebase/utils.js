// Single entry point for the data layer, grouped by what the data is:
//   client.js   Firebase app, auth and Firestore instances
//   products.js catalog reads (with the local fallback)
//   users.js    profile, cart, favorites
//   orders.js   order history
export { auth, firestore, GoogleProvider } from './client';
export { handleFetchProducts, createItem } from './products';
export { handleUserProfile, handleFetchCart, handleUpdateCart, handleUpdateFavorites } from './users';
export { handleFetchTransactions } from './orders';
