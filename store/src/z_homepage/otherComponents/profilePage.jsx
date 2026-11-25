import React, { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { useSelector, useDispatch } from 'react-redux';
import { logOut } from '../../redux/User/user.actions';
import { getTransactions, resetTransactionsArray } from "../../redux/Transactions/transactions.actions";
import "./profilePage_css.css";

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
    const [showTransactions, setShowTransactions] = useState(true);
    const result = transactionsArray;

    useEffect(() => {
        dispatch(resetTransactionsArray());
        if (currentUser) {
            const filters = {
                "email": { "operator": "==", "value": `${currentUser.email}` }
            };
            currentUser && dispatch(getTransactions(filters, "desc"));
        }
    }, [dispatch, currentUser]);

    return (
        <div className="profilePage">
            <div className="topBar">
                <Link className="backBtn" to="/">
                    <i className="fa fa-chevron-left"></i>
                </Link>
                <p className="username">{currentUser?.displayName}</p>
                {currentUser && (
                    <button className="logoutBtn" onClick={() => logOut()}>
                        Log out
                    </button>
                )}
            </div>

            {result.length ? (
                <p className="toggleTransactions" onClick={() => setShowTransactions(!showTransactions)}>
                    {showTransactions ? "Hide Transactions" : `Show All My ${result.length} Transactions`}
                </p>
            ) : (
                <p className="noTransactions">You have no orders yet. <Link to="/">Start shopping</Link></p>
            )}

            {result.length && showTransactions
                ? result.map((item, index) => {
                    let dateCal = new Date(item.aAaFastDATA.date_numeric).toLocaleDateString("en-US");
                    let dateHour = new Date(item.aAaFastDATA.date_numeric).toLocaleTimeString("en-US");

                    const parentCurrency = item.currency;
                    return (
                        <div key={index} className="transactionCard">
                            <div className="transactionHeader">
                                <p>Transaction #{index + 1}</p>
                                <p className="amount">Total Paid {money(item.amount_total, item.currency)}</p>
                            </div>

                            <div className="transactionDetails">
                                <p>Date: {dateCal}</p>
                                <p>Time: {dateHour}</p>
                            </div>

                            <div className="transactionItems">
                                {item.aAaFastDATA.items.map((item, idx) => (
                                    <div key={idx} className="transactionItem">
                                        <p>{item.itemName} (x{item.quantity})</p>
                                        <p>{money(item.amount_total, parentCurrency)}</p>
                                    </div>
                                ))}
                            </div>
                        </div>
                    );
                })
                : ""}
        </div>
    );
}

export default ProfilePage;
