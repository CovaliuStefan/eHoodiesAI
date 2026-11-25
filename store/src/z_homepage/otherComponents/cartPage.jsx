import React, { useEffect } from "react";
import { Link } from "react-router-dom";
import { useSelector, useDispatch } from 'react-redux';
import { getProducts, resetProductsArray } from "../../redux/Products/products.actions";
import { resetCartArray, addCartItem } from "../../redux/Cart/cart.actions";
import { handleUpdateCart } from "../../firebase/utils";
import StripeCheckout from "../../checkout/stripe-checkout/stripe-checkout";
import "./cartPage_css.css";

const mapState = ({ user, products, cart }) => ({
    currentUser: user.currentUser,
    productsArray: products.productsArray,
    cartItemsArray: cart.cartItemsArray
});

// a broken image path should not crash the whole cart page
function cartImage(path) {
    try { return require(`../../z_site2/data2${path}`); }
    catch (e) { return require("../../z_site2/data2/images/hoodie.jpg"); }
}

function CartPage() {
    const dispatch = useDispatch();
    const { currentUser, productsArray, cartItemsArray } = useSelector(mapState);
    const result = productsArray;

    function removeFromCart(currentUser, itemId, quantity) {
        if (itemId === "clearCart" && currentUser)
            handleUpdateCart(currentUser, "clearCart", quantity);
        else if (itemId === "clearCart")
            dispatch(resetCartArray());
        else if (currentUser)
            handleUpdateCart(currentUser, itemId, quantity);
        else
            dispatch(addCartItem(cartItemsArray, itemId, quantity));
    }

    function pretCart(array) {
        let sum = 0;
        for (let i = 0; i < array.length; i++) {
            if (currentUser)
                sum += array[i].price * currentUser.cart[array[i].id];
            else {
                let qu = cartItemsArray.filter(it => it.productId === array[i].id)[0];
                if (qu)
                    sum += array[i].price * qu.quantity;
            }
        }
        return sum;
    }

    useEffect(() => {
        dispatch(resetProductsArray());
        if (!currentUser) {
            const cartIDs = cartItemsArray.map(item => item.productId);
            const filters = { "id": { "operator": "in", "value": cartIDs } };
            cartIDs.length && dispatch(getProducts(filters));
        } else {
            const cartIDs = Object.keys(currentUser["cart"]);
            const filters = { "id": { "operator": "in", "value": cartIDs } };
            cartIDs.length && dispatch(getProducts(filters));
        }
    }, [dispatch, cartItemsArray, currentUser]);

    return (
        <div className="cartPage">
            <div className="top">
                <Link className="back fa fa-chevron-left" to="/"></Link>
                <p className="cartTitle">Cart</p>
                <p className="totalPrice">Total: {result.length ? pretCart(result) : "0"} lei</p>
            </div>

            <div className="checkandclear">
                <StripeCheckout />
                <button className="clearCartBtn" onClick={() => removeFromCart(currentUser, "clearCart", 1)}>Clear Cart</button>
            </div>

            {result.length ? (
                result.map((item, index) => {
                    const itemObject = currentUser ? currentUser.cart[item.id] : cartItemsArray.filter(it => it.productId === item.id)[0];

                    return (
                        <div key={index} className="cartItem">
                            <Link to={`/2/item/gen=${item.gen}&category=${item.category[item.category.length - 1]}&name=${item.name}&color=${item.colors[0] || 'color'}&id=${item.id}&groupId=${item.groupId}`}>
                                <img className="Image" src={cartImage(item.image[0])} alt={item.name} />
                            </Link>

                            <div className="cartDetails">
								<p className="itemName">{item.name}</p>
								<p className="itemPrice">Price: {item.price} lei</p>

								<div className="quantityRemoveContainer">
									<div className="quantityControl">
										<button className="quantityBtn" onClick={() => removeFromCart(currentUser, item.id, -1)}>-</button>
										<p className="quantityText">Qty: {currentUser ? itemObject : itemObject?.quantity}</p>
										<button className="quantityBtn" onClick={() => removeFromCart(currentUser, item.id, 1)}>+</button>
									</div>

									<button className="deleteItem" onClick={() => removeFromCart(currentUser, item.id, 0)}>Remove</button>
								</div>
							</div>


                        </div>
                    );
                })
            ) : (
                <p className="emptyCart">Your cart is empty!</p>
            )}
        </div>
    );
}

export default CartPage;
