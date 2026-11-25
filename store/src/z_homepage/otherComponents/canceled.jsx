import React from "react";
import { Link } from "react-router-dom";
import "./statusPage.css";

function Canceled() {
    return (
        <div className="statusPage">
            <div className="statusIcon no">&times;</div>
            <h1>Payment canceled</h1>
            <p>You were not charged and your cart is still there.</p>
            <div className="statusActions">
                <Link className="statusBtn" to="/cart">Back to cart</Link>
                <Link className="statusBtn ghost" to="/">Home</Link>
            </div>
        </div>
    );
}
export default Canceled;
