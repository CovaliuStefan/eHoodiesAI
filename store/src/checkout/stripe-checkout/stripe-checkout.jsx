import React, { useEffect, useState } from "react";
import { useSelector } from 'react-redux';
import { useNavigate } from 'react-router-dom';
import { config } from "../../config";
import { createCheckoutSession } from "../../services/paymentApi";
import "./checkout.css";

const mapState = ({ user, cart }) => ({
    currentUser: user.currentUser,
    cartItemsArray: cart.cartItemsArray
});

// guest cart is a list of { productId, quantity }, the API wants { productId: quantity }
const toObject = (arr) => Object.fromEntries(arr.map(item => [item.productId, item.quantity]));

const StripeCheckout = () => {
    const { currentUser, cartItemsArray } = useSelector(mapState);
    const [email, setEmail] = useState('');
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState('');
    const navigate = useNavigate();
    const demo = !config.paymentConfigured;

    useEffect(() => {
        if (currentUser) setEmail(currentUser.email);
    }, [currentUser]);

    async function handleCheckout(e) {
        e.preventDefault();
        setError('');
        const lineItems = currentUser ? currentUser.cart : toObject(cartItemsArray);
        if (!Object.keys(lineItems || {}).length) return setError('Your cart is empty.');

        // demo mode: no payment server, show the confirmation page and charge nothing
        if (demo) { navigate('/success?demo=1'); return; }

        setLoading(true);
        try {
            const { url } = await createCheckoutSession({ lineItems, email });
            if (!url) throw new Error('The payment page could not be created.');
            window.location.assign(url);
        } catch (err) {
            setError(err.message || 'Something went wrong. Please try again.');
            setLoading(false);
        }
    }

    return (
        <form className="checkout-form" onSubmit={handleCheckout} aria-busy={loading}>
            <div className="field">
                <label htmlFor="checkout-email">Email for the receipt</label>
                <input id="checkout-email" className="input" required type="email" autoComplete="email"
                    placeholder="you@example.com" value={email} onChange={e => setEmail(e.target.value)}
                    aria-describedby={error ? "checkout-error" : undefined} />
            </div>
            {demo && <p className="checkout-form__demo">Demo mode: payments are turned off. Checkout only shows the confirmation page, nothing is charged or saved.</p>}
            <button type="submit" className="btn btn--block" disabled={loading} aria-busy={loading}>
                {loading ? 'Redirecting to payment' : demo ? 'Try the demo checkout' : 'Checkout'}
            </button>
            {error && <p id="checkout-error" role="alert" className="checkout-form__error">{error}</p>}
        </form>
    );
};

export default StripeCheckout;
