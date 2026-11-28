import React, { useEffect, useRef } from "react";
import { useSelector, useDispatch } from 'react-redux';
import { Link, useSearchParams } from "react-router-dom";
import { handleUpdateCart } from "../../firebase/utils";
import { resetCartArray } from "../../redux/Cart/cart.actions";
import useOrderStatus from "../../hooks/useOrderStatus";
import { config } from "../../config";
import { IconCheck, IconAlert, IconSpinner } from "./icons";
import "./pages.css";

const mapState = ({ user }) => ({
    currentUser: user.currentUser,
});

const money = (cents, currency = 'ron') =>
    new Intl.NumberFormat('en', { style: 'currency', currency: currency.toUpperCase() }).format((cents || 0) / 100);

function Success() {
    const dispatch = useDispatch();
    const { currentUser } = useSelector(mapState);
    const [params] = useSearchParams();
    const { state, order } = useOrderStatus(params.get("session_id"));
    const cleared = useRef(false);
    // demo mode (no payment server): checkout sends visitors here with ?demo=1
    const demo = params.get("demo") === "1" && !config.paymentConfigured;

    // the cart is emptied only after the server confirmed the payment (or in the demo), once
    useEffect(() => {
        if ((state !== "paid" && !demo) || cleared.current) return;
        if (currentUser) { handleUpdateCart(currentUser, "clearCart", 0); cleared.current = true; }
        else if (currentUser === null) { dispatch(resetCartArray()); cleared.current = true; }
    }, [state, demo, currentUser, dispatch]);

    if (demo) {
        return (
            <main className="status" role="status">
                <div className="status__icon status__icon--ok"><IconCheck /></div>
                <h1 className="status__title">This is where your order confirmation appears</h1>
                <p className="status__text">
                    The shop is running as a demo, so no payment was taken and no order was saved.
                    With a payment server connected, this page confirms the payment with Stripe before it empties your cart.
                </p>
                <div className="status__actions">
                    <Link className="btn" to="/">Keep shopping</Link>
                </div>
            </main>
        );
    }

    if (state === "checking") {
        return (
            <main className="status" role="status" aria-live="polite">
                <div className="status__icon status__icon--wait"><IconSpinner /></div>
                <h1 className="status__title">Confirming your payment</h1>
                <p className="status__text">One moment, we are checking with the payment provider.</p>
            </main>
        );
    }

    if (state === "paid") {
        return (
            <main className="status" role="status">
                <div className="status__icon status__icon--ok"><IconCheck /></div>
                <h1 className="status__title">Thank you for your order</h1>
                <p className="status__text">
                    Payment of <b>{money(order.amountTotal, order.currency)}</b> confirmed
                    {order.email ? <> for <b>{order.email}</b></> : null}. A receipt was sent to your email
                    {currentUser ? ", and the order is saved in your profile" : ""}.
                </p>
                <div className="status__actions">
                    {currentUser && <Link className="btn" to="/profile">View my orders</Link>}
                    <Link className={currentUser ? "btn btn--ghost" : "btn"} to="/">Keep shopping</Link>
                </div>
            </main>
        );
    }

    const message = {
        unpaid: ["Payment not completed", "We have not received the payment yet. Your cart is still saved."],
        invalid: ["No order to show", "This page needs a valid payment link. Open it from the checkout."],
        error: ["We could not confirm the payment", "The server did not answer. If you were charged, you will get a receipt by email."],
    }[state];

    return (
        <main className="status" role="alert">
            <div className="status__icon status__icon--warn"><IconAlert /></div>
            <h1 className="status__title">{message[0]}</h1>
            <p className="status__text">{message[1]}</p>
            <div className="status__actions">
                <Link className="btn" to="/cart">Back to cart</Link>
                <Link className="btn btn--ghost" to="/">Home</Link>
            </div>
        </main>
    );
}
export default Success;
