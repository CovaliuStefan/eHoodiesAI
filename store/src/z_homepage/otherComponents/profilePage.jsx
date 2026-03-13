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
                <p className="noTransactions">Buy Something</p>
            )}

            {result.length && showTransactions
                ? result.map((item, index) => {
                    let dateCal = new Date(item.aAaFastDATA.date_numeric).toLocaleDateString("en-US");
                    let dateHour = new Date(item.aAaFastDATA.date_numeric).toLocaleTimeString("en-US");

                    return (
                        <div key={index} className="transactionCard">
                            <div className="transactionHeader">
                                <p>Transaction #{index + 1}</p>
                                <p className="amount">Total Paid {item.amount_total / 100}$</p>
                            </div>

                            <div className="transactionDetails">
                                <p>Date: {dateCal}</p>
                                <p>Time: {dateHour}</p>
                            </div>

                            <div className="transactionItems">
                                {item.aAaFastDATA.items.map((item, idx) => (
                                    <div key={idx} className="transactionItem">
                                        <p>{item.itemName} (x{item.quantity})</p>
                                        <p>{item.amount_total / 100}$</p>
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
