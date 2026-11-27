import React, { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { useSelector, useDispatch } from 'react-redux';
import { getProducts, resetProductsArray } from "../../redux/Products/products.actions";
import { resetCartArray, addCartItem } from "../../redux/Cart/cart.actions";
import { handleUpdateCart } from "../../firebase/utils";
import ProductImage from "../../components/ProductImage";
import StripeCheckout from "../../checkout/stripe-checkout/stripe-checkout";
import ConfirmDialog from "./ConfirmDialog";
import { IconBag, IconChevronLeft } from "./icons";
import "./pages.css";
import "./cart.css";

const mapState = ({ user, products, cart }) => ({
    currentUser: user.currentUser,
    productsArray: products.productsArray,
    cartItemsArray: cart.cartItemsArray
});

const SHIPPING = 15;

function CartPage() {
    const dispatch = useDispatch();
    const { currentUser, productsArray, cartItemsArray } = useSelector(mapState);
    const [confirmClear, setConfirmClear] = useState(false);
    // products that never load (a stale id) must not keep the skeleton forever
    const [waited, setWaited] = useState(false);
    useEffect(() => { const t = setTimeout(() => setWaited(true), 3000); return () => clearTimeout(t); }, []);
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

    useEffect(() => {
        dispatch(resetProductsArray());
        const cartIDs = currentUser
            ? Object.keys(currentUser["cart"])
            : cartItemsArray.map(item => item.productId);
        const filters = { "id": { "operator": "in", "value": cartIDs } };
        cartIDs.length && dispatch(getProducts(filters));
    }, [dispatch, cartItemsArray, currentUser]);

    const qtyOf = (item) => {
        if (currentUser) return currentUser.cart[item.id] || 0;
        const found = cartItemsArray.find(it => it.productId === item.id);
        return found ? found.quantity : 0;
    };
    const subtotal = result.reduce((sum, item) => sum + item.price * qtyOf(item), 0);
    const totalQty = result.reduce((sum, item) => sum + qtyOf(item), 0);
    const itemLink = (item) => `/2/item/gen=${item.gen}&category=${item.category[item.category.length - 1]}&name=${item.name}&color=${(item.colors && item.colors[0]) || 'color'}&id=${item.id}&groupId=${item.groupId}`;

    // the cart has ids but the products are still loading
    const cartHasItems = currentUser ? Object.keys(currentUser.cart || {}).length > 0 : cartItemsArray.length > 0;

    return (
        <main className="container page">
            <header className="page__head">
                <div>
                    <Link className="page__back" to="/"><IconChevronLeft /> Continue shopping</Link>
                    <h1 className="page__title">Your cart{totalQty ? ` (${totalQty})` : ""}</h1>
                </div>
            </header>

            {result.length ? (
                <div className="cart">
                    <div className="cart__items">
                        {result.map((item) => {
                            const quantity = qtyOf(item);
                            return (
                                <article key={item.id} className="cart-item">
                                    <Link to={itemLink(item)} className="cart-item__img" aria-label={item.name}>
                                        <ProductImage item={item} path={item.image && item.image[0]} alt="" />
                                    </Link>

                                    <div className="cart-item__body">
                                        <div>
                                            <h2 className="cart-item__name"><Link to={itemLink(item)}>{item.name}</Link></h2>
                                            <p className="cart-item__price">{item.price} lei each</p>
                                        </div>

                                        <div className="cart-item__row">
                                            <div className="qty" role="group" aria-label={`Quantity of ${item.name}`}>
                                                <button type="button" aria-label="Decrease quantity" onClick={() => removeFromCart(currentUser, item.id, -1)}>&minus;</button>
                                                <output aria-live="polite">{quantity}</output>
                                                <button type="button" aria-label="Increase quantity" onClick={() => removeFromCart(currentUser, item.id, 1)}>+</button>
                                            </div>
                                            <p className="cart-item__total">{item.price * quantity} lei</p>
                                            <button type="button" className="cart-item__remove" onClick={() => removeFromCart(currentUser, item.id, 0)}>
                                                Remove<span className="sr-only"> {item.name}</span>
                                            </button>
                                        </div>
                                    </div>
                                </article>
                            );
                        })}
                        <button type="button" className="btn btn--ghost cart__clear" onClick={() => setConfirmClear(true)}>Clear cart</button>
                    </div>

                    <aside className="summary" aria-label="Order summary">
                        <h2 className="summary__title">Order summary</h2>
                        <div className="summary__row"><span>Subtotal</span><span>{subtotal} lei</span></div>
                        <div className="summary__row"><span>Shipping</span><span>{SHIPPING} lei</span></div>
                        <div className="summary__row summary__row--total"><span>Total</span><span>{subtotal + SHIPPING} lei</span></div>
                        <StripeCheckout />
                        {!currentUser && <p className="summary__note"><Link to="/login" state={{ from: "/cart" }}>Sign in</Link> to save your cart and see your orders.</p>}
                        <p className="summary__test">Test mode: pay with card <code>4242 4242 4242 4242</code>, any future date and any CVC.</p>
                    </aside>
                </div>
            ) : cartHasItems && !waited ? (
                <div className="cart" aria-busy="true" aria-label="Loading your cart">
                    <div className="cart__skeleton"><div className="skeleton" /><div className="skeleton" /></div>
                    <div className="skeleton" style={{ height: 320 }} />
                </div>
            ) : (
                <div className="empty">
                    <div className="empty__icon"><IconBag /></div>
                    <p className="empty__title">Your cart is empty</p>
                    <p className="empty__text">Pick a hoodie, tee or pair of sneakers and it will show up here.</p>
                    <Link className="btn" to="/2/products/gen=man&ctgr=imbracaminte">Continue shopping</Link>
                </div>
            )}

            <ConfirmDialog
                open={confirmClear}
                title="Clear your cart?"
                message="All items will be removed. This can't be undone."
                confirmLabel="Clear cart"
                danger
                onCancel={() => setConfirmClear(false)}
                onConfirm={() => { removeFromCart(currentUser, "clearCart", 1); setConfirmClear(false); }}
            />
        </main>
    );
}

export default CartPage;
