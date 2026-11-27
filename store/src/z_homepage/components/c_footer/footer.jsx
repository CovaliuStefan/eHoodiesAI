import React from "react";
import { Link } from "react-router-dom";
import "./footer.css";

const COLUMNS = [
  { title: "Shop", links: [
    { to: "/2/products/gen=man&ctgr=imbracaminte", text: "Men" },
    { to: "/2/products/gen=woman&ctgr=imbracaminte", text: "Women" },
    { to: "/2/products/gen=child&ctgr=imbracaminte", text: "Kids" },
    { to: "/2/products/gen=man&ctgr=reduceri", text: "Sale" },
  ] },
  { title: "Account", links: [
    { to: "/profile", text: "Profile and orders" },
    { to: "/favorites", text: "Favorites" },
    { to: "/cart", text: "Cart" },
  ] },
  { title: "Project", links: [
    { href: "https://github.com/CovaliuStefan/eHoodiesAI", text: "Source code on GitHub" },
    { href: "https://docs.stripe.com/testing", text: "Stripe test cards" },
  ] },
];

function Footer() {
  return (
    <footer className="site-footer">
      <div className="container footer-grid">
        <div className="footer-brand">
          <p className="footer-logo">eHoodies</p>
          <p>Hoodies, tees and sneakers for men, women and kids. A full-stack demo store built with React, Firebase and Stripe.</p>
        </div>
        {COLUMNS.map(col => (
          <nav key={col.title} aria-label={col.title}>
            <h2 className="footer-h">{col.title}</h2>
            <ul>
              {col.links.map(l => (
                <li key={l.text}>
                  {l.to
                    ? <Link to={l.to}>{l.text}</Link>
                    : <a href={l.href} target="_blank" rel="noopener noreferrer">{l.text}</a>}
                </li>
              ))}
            </ul>
          </nav>
        ))}
      </div>
      <div className="container footer-bottom">
        <p>&copy; {new Date().getFullYear()} eHoodies. Demo store, no real orders are shipped.</p>
      </div>
    </footer>
  );
}

export default Footer;
