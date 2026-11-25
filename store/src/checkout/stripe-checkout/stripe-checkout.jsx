import React, { useEffect, useState } from "react";
import { useStripe } from "@stripe/react-stripe-js";
import { fetchFromAPI } from "../../helpers";
import {useSelector} from 'react-redux';
import "./stripe-checkout_css.css";

const mapState = ({user, cart}) =>({
    currentUser: user.currentUser,
    cartItemsArray: cart.cartItemsArray
});

const StripeCheckout=()=>{
    const [email,setEmail]=useState('');
    const {currentUser, cartItemsArray} = useSelector(mapState);
    const stripe = useStripe();

    const [showLoading,setShowLoading] = useState(0);
    const [error,setError] = useState('');

    function toObject(arr) {
        var rv = {};
        for (var i = 0; i < arr.length; ++i)
          rv[arr[i].productId] = arr[i].quantity;
        return rv;
      }

    async function handleGuestCheckout(e){
        e.preventDefault();
        setError('');
        const line_items = currentUser ? currentUser["cart"] : toObject(cartItemsArray)

        if(!Object.keys(line_items || {}).length) return setError('Your cart is empty.');
        if(!stripe) return setError('Payments could not be loaded. Disable your ad blocker and refresh.');

        setShowLoading(1);
        try {
            const { sessionId } = await fetchFromAPI('.netlify/functions/create-checkout-session',{
                body: { line_items, customer_email: email, origin: window.location.origin },
            });
            const { error } = await stripe.redirectToCheckout({ sessionId });
            if(error) throw new Error(error.message);
        } catch(err) {
            setError(err.message || 'Something went wrong. Please try again.');
            setShowLoading(0);
        }
    }

    useEffect(()=>{
        if(currentUser)
        setEmail(currentUser.email)
    },[currentUser])

    return (
        <form className="stripeCheckout" onSubmit={(e)=>handleGuestCheckout(e)}>
            {showLoading?<div className="loading">
                <div className="lds-roller"><div></div><div></div><div></div><div></div><div></div><div></div><div></div><div></div></div>
            </div>:''}
            <div className="email">
                <input required type='email' onChange={e => setEmail(e.target.value)} placeholder='Email' value={email} className="emailInput"/>
            </div>
            <div className="checkout">
                <button type="submit" className="submitButton">
                    Checkout
                </button>
            </div>
            {error && <p role="alert" style={{color:'#b00020',fontSize:'0.9rem',marginTop:10}}>{error}</p>}
        </form>
    )
}

export default StripeCheckout