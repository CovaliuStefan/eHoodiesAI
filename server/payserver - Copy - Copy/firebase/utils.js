const { initializeApp } =require ('firebase/app');
const { getFirestore, collection, query, where, getDocs, doc, setDoc} =require ('firebase/firestore');
// const {firebaseConfig} =require ('./config');
require('dotenv').config;

const firebaseConfig = {
    apiKey: process.env.FIREBASE_API_KEY,
    authDomain: process.env.FIREBASE_AUTH_DOMAIN,
    projectId: process.env.FIREBASE_PROJECT_ID,
    storageBucket: process.env.FIREBASE_STORAGE_BUCKET,
    messagingSenderId: process.env.FIREBASE_MESSAGING_SENDER_ID,
    appId: process.env.FIREBASE_APP_ID,
    measurementId: process.env.FIREBASE_MEASUREMENT_ID
};
initializeApp(firebaseConfig);

const firestore = getFirestore();

const handleFetchProducts = async(filters) => {
    console.log("HANDLE FETCH PRODUCTS")
    return new Promise((resolve,reject)=>{
        let ref = collection(firestore,"items");
        const queryConstraints = [
            ...filters.id ? [where("id", filters["id"]["operator"], filters["id"]["value"])]: [],
        ]
        if(filters) ref = query(ref, ...queryConstraints)
        getDocs(ref).then(snapshot=>{
            const productsArray = [...snapshot.docs.map(doc =>{
                return {
                    ...doc.data(),
                    documentID: doc.id
                }
            })]
            resolve(productsArray);
        }).catch(err => {
            reject(err);
        })
    })
}

const handleCreateTransaction = async (session,itemsData) => {
    console.log("HANDLE CREATE TRANSACTION")
        if(!session) 
            return('no items or session')
        // let ref = collection(firestore,"transactions",`${session.payment_intent}`);
        await setDoc(doc(firestore, "transactions", `${session.payment_intent}`), {
            "aAaFastDATA":{
                "email":session.customer_details.email,
                "name":session.customer_details.name,
                "postal_code":session.shipping.address.postal_code,
                "city":session.shipping.address.city,
                "country":session.shipping.address.country,
                "amount_subtotal":session.amount_subtotal,
                "amount_total":session.amount_total,
                "payment_method_types":session.payment_method_types,
                "payment_status":session.payment_status,
                "amount_shipping":session.total_details.amount_shipping,
                "items":[...itemsData.map((item,index)=>{
                    return {"itemName":item.description,"quantity":item.quantity,"amount_total":item.amount_total}
                })],
                statusOrder:"placed",
                "date_numeric":Date.now(),
                "date":new Date()
            },
            ...session,
            ...itemsData,
            statusOrder:"placed"
        });
        return(session)
}

const testTransactionCreate = async () => {
        await setDoc(doc(firestore, "transactions", `test`), {
            "aAaFastDATA":{
                "email":"session.customer_details.email",
            },
            statusOrder:"placed"
        });
        return(session)
}

// module.exports = handleFetchProducts;
exports.handleFetchProducts = handleFetchProducts;
exports.handleCreateTransaction = handleCreateTransaction;
exports.testTransactionCreate = testTransactionCreate;


