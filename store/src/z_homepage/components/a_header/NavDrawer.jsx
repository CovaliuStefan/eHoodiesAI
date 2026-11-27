import React from "react";
import { Link } from "react-router-dom";
import categorii from "../../../z_site2/data2/categorii";
import { categoryLabel } from "../../../utils/categoryLabels";
import { IconClose } from "./icons";

const GENDERS = ["Men", "Women", "Kids"];

// Mobile menu on a native <dialog>, so Esc, focus trap and the backdrop are the browser's job.
const NavDrawer = React.forwardRef(function NavDrawer({ genIndex, genKey, onGender, cartCount }, ref) {
    const close = () => ref.current && ref.current.close();
    const onDialogClick = (e) => { if (e.target === ref.current) close(); };

    return (
        <dialog ref={ref} className="nav-drawer" closedby="any" aria-label="Menu" onClick={onDialogClick}>
            <div className="drawer-top">
                <span className="drawer-title">eHoodies</span>
                <button type="button" className="icon-btn" aria-label="Close menu" onClick={close}><IconClose /></button>
            </div>
            <div className="seg" role="group" aria-label="Shop for">
                {GENDERS.map((label, i) => (
                    <button key={label} type="button" aria-pressed={genIndex === i} onClick={() => onGender(i)}>{label}</button>
                ))}
            </div>
            <nav aria-label="Categories">
                <ul className="drawer-links">
                    {Object.keys(categorii[genIndex].sub_ctgr1).map(key => (
                        <li key={key}><Link to={`/2/products/gen=${genKey}&ctgr=${key}`} onClick={close}>{categoryLabel(key)}</Link></li>
                    ))}
                </ul>
            </nav>
            <ul className="drawer-links drawer-links--small">
                <li><Link to="/profile" onClick={close}>Account</Link></li>
                <li><Link to="/favorites" onClick={close}>Favorites</Link></li>
                <li><Link to="/cart" onClick={close}>Cart{cartCount > 0 ? ` (${cartCount})` : ""}</Link></li>
            </ul>
        </dialog>
    );
});

export default NavDrawer;
