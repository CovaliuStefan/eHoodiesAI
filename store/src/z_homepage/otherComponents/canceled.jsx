import React from "react";
import { Link } from "react-router-dom";
import { IconClose } from "./icons";
import "./pages.css";

function Canceled() {
    return (
        <main className="status" role="status">
            <div className="status__icon status__icon--warn"><IconClose /></div>
            <h1 className="status__title">Payment canceled</h1>
            <p className="status__text">You were not charged and your cart is still there.</p>
            <div className="status__actions">
                <Link className="btn" to="/cart">Back to cart</Link>
                <Link className="btn btn--ghost" to="/">Home</Link>
            </div>
        </main>
    );
}
export default Canceled;
