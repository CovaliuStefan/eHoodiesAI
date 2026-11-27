import React, { useEffect } from "react";
import { Link } from "react-router-dom";
import { useSelector, useDispatch } from 'react-redux';
import { logOut } from '../../redux/User/user.actions';
import { getTransactions, resetTransactionsArray } from "../../redux/Transactions/transactions.actions";
import { IconChevronLeft, IconPackage } from "./icons";
import "./pages.css";
import "./account.css";

const mapState = ({ user, transactions }) => ({
    currentUser: user.currentUser,
    transactionsArray: transactions.transactionsArray
});

// older orders were charged in USD, newer ones in RON
const money = (cents, currency = 'usd') =>
    new Intl.NumberFormat('en', { style: 'currency', currency: currency.toUpperCase() }).format((cents || 0) / 100);

function ProfilePage() {
    const dispatch = useDispatch();
    const { currentUser, transactionsArray } = useSelector(mapState);
    const result = transactionsArray;

    useEffect(() => {
        dispatch(resetTransactionsArray());
        if (currentUser) {
            const filters = {
                "email": { "operator": "==", "value": `${currentUser.email}` }
            };
            dispatch(getTransactions(filters, "desc"));
        }
    }, [dispatch, currentUser]);

    const initial = (currentUser?.displayName || currentUser?.email || "?").trim().charAt(0).toUpperCase();

    return (
        <main className="container page">
            <header className="page__head">
                <div>
                    <Link className="page__back" to="/"><IconChevronLeft /> Back to the shop</Link>
                    <div className="profile">
                        <span className="profile__avatar" aria-hidden="true">{initial}</span>
                        <div>
                            <h1 className="profile__name">{currentUser?.displayName || "My account"}</h1>
                            <p className="profile__email">{currentUser?.email}</p>
                        </div>
                    </div>
                </div>
                {currentUser && (
                    <button type="button" className="btn btn--ghost" onClick={() => logOut()}>Log out</button>
                )}
            </header>

            {result.length ? (
                <section className="orders" aria-labelledby="orders-title">
                    <h2 id="orders-title" className="orders__title">Your orders ({result.length})</h2>
                    {result.map((item, index) => {
                        const when = new Date(item.aAaFastDATA.date_numeric);
                        return (
                            <article key={item.documentID || index} className="order">
                                <div className="order__head">
                                    <h3 className="order__id">Order #{result.length - index}</h3>
                                    <p className="order__total">{money(item.amount_total, item.currency)}</p>
                                </div>
                                <div className="order__meta">
                                    <time dateTime={when.toISOString()}>
                                        {when.toLocaleDateString("en-GB", { day: "numeric", month: "short", year: "numeric" })}, {when.toLocaleTimeString("en-GB", { hour: "2-digit", minute: "2-digit" })}
                                    </time>
                                    <span className="pill">{item.statusOrder || "placed"}</span>
                                </div>
                                <div className="order__items">
                                    {item.aAaFastDATA.items.map((line, idx) => (
                                        <p key={idx} className="order__item">
                                            <span>{line.itemName} &times; {line.quantity}</span>
                                            <span>{money(line.amount_total, item.currency)}</span>
                                        </p>
                                    ))}
                                </div>
                            </article>
                        );
                    })}
                </section>
            ) : (
                <div className="empty">
                    <div className="empty__icon"><IconPackage /></div>
                    <p className="empty__title">No orders yet</p>
                    <p className="empty__text">When you buy something, the order and its receipt will be listed here.</p>
                    <Link className="btn" to="/2/products/gen=man&ctgr=imbracaminte">Start shopping</Link>
                </div>
            )}
        </main>
    );
}

export default ProfilePage;
