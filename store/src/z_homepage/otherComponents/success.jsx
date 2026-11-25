import React, { useEffect } from "react";
import { useSelector, useDispatch } from 'react-redux';
import { Link } from "react-router-dom";
import { handleUpdateCart } from "../../firebase/utils";
import { resetCartArray } from "../../redux/Cart/cart.actions";
import "./statusPage.css";

const mapState = ({ user }) => ({
    currentUser: user.currentUser,
});

function Success() {
    const dispatch = useDispatch();
    const { currentUser } = useSelector(mapState);

    // the order went through, so empty the cart
    useEffect(() => {
        if (currentUser) handleUpdateCart(currentUser, "clearCart", 0);
        else dispatch(resetCartArray());
    }, [dispatch, currentUser]);

    return (
        <div className="statusPage">
            <div className="statusIcon ok">&#10003;</div>
            <h1>Thank you for your order</h1>
            <p>Your payment went through. A receipt was sent to your email{currentUser ? ", and the order is saved in your profile" : ""}.</p>
            <div className="statusActions">
                {currentUser && <Link className="statusBtn" to="/profile">View my orders</Link>}
                <Link className={currentUser ? "statusBtn ghost" : "statusBtn"} to="/">Keep shopping</Link>
            </div>
        </div>
    );
}
export default Success;
