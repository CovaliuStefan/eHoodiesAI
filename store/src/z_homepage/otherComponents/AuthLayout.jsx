import React from "react";
import { Link } from "react-router-dom";
import { IconGoogle } from "./icons";
import { config } from "../../config";
import "./auth.css";

// no caption under the photo, it only sets the mood
const photo = require("../../z_site2/data2/images/hoodie5.jpg");

export function AuthLayout({ title, subtitle, children, footer }) {
    return (
        <div className="auth">
            <aside className="auth__panel">
                <img src={photo} alt="" />
                <Link to="/" className="auth__logo">eHoodies</Link>
                <div className="auth__pitch">
                    <h2>Your cart, favorites and orders in one place.</h2>
                    <p>Sign in once and pick up where you left off on any device.</p>
                </div>
            </aside>
            <main className="auth__main">
                <div className="auth__card">
                    <Link to="/" className="auth__mobile-logo">eHoodies</Link>
                    <div className="auth__head">
                        <h1 className="auth__title">{title}</h1>
                        <p className="auth__sub">{subtitle}</p>
                    </div>
                    {config.firebaseConfigured ? (
                        <>
                            {children}
                            <p className="auth__switch">{footer}</p>
                        </>
                    ) : (
                        <div className="auth__demo" role="status">
                            <p>Accounts are turned off in this demo, there is no database behind it. You can still browse the whole shop, filter products, use the cart and try the checkout.</p>
                            <Link to="/" className="btn btn--block">Go to the shop</Link>
                        </div>
                    )}
                    <Link to="/" className="auth__back">Back to the shop</Link>
                </div>
            </main>
        </div>
    );
}

export function GoogleButton({ onClick, disabled }) {
    return (
        <button type="button" className="btn btn--ghost btn--block auth__google" onClick={onClick} disabled={disabled}>
            <IconGoogle /> Continue with Google
        </button>
    );
}
