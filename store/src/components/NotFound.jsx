import React from "react";
import { Link } from "react-router-dom";
import "./components.css";

export default function NotFound() {
    return (
        <main className="notice">
            <p className="notice__code" aria-hidden="true">404</p>
            <h1 className="notice__title">This page doesn't exist</h1>
            <p className="notice__text">The link may be old or mistyped. The shop is one click away.</p>
            <Link to="/" className="btn">Back to the shop</Link>
        </main>
    );
}
