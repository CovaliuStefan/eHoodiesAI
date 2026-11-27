import React, { useEffect, useRef, useState } from "react";
import { Link, NavLink, useParams } from "react-router-dom";
import { useSelector, useDispatch } from "react-redux";
import "./header.css";
import categorii from "../../../z_site2/data2/categorii";
import { resetProductsArray } from "../../../redux/Products/products.actions";
import { categoryLabel } from "../../../utils/categoryLabels";
import { getProp } from "../../../utils/query";
import { IconUser, IconHeart, IconCart, IconMenu, IconSearch } from "./icons";
import SearchDialog from "./SearchDialog";
import NavDrawer from "./NavDrawer";

const GENDERS = [
    { key: "man", label: "Men" },
    { key: "woman", label: "Women" },
    { key: "child", label: "Kids" },
];

const mapState = ({ user, cart }) => ({
    currentUser: user.currentUser,
    cartItemsArray: cart.cartItemsArray,
});

function HeaderHome() {
    const { queries } = useParams();
    const dispatch = useDispatch();
    const { currentUser, cartItemsArray } = useSelector(mapState);
    const [genIndex, setGenIndex] = useState(0);
    const [stuck, setStuck] = useState(false);
    const sentinel = useRef(null);
    const searchRef = useRef(null);
    const drawerRef = useRef(null);

    const genKey = GENDERS[genIndex].key;
    const cartCount = currentUser
        ? Object.values(currentUser.cart || {}).reduce((a, b) => a + b, 0)
        : cartItemsArray.reduce((a, b) => a + b.quantity, 0);
    const activeCtgr = getProp(queries, "ctgr");

    // the catalog URL decides which gender tab is on
    useEffect(() => {
        const i = GENDERS.findIndex(g => g.key === getProp(queries, "gen"));
        if (i >= 0) setGenIndex(i);
        dispatch(resetProductsArray());
    }, [queries, dispatch]);

    // header gets a border and shadow once the page has scrolled under it
    useEffect(() => {
        if (!sentinel.current || !("IntersectionObserver" in window)) return;
        const io = new IntersectionObserver(([entry]) => setStuck(!entry.isIntersecting), { threshold: 0 });
        io.observe(sentinel.current);
        return () => io.disconnect();
    }, []);

    const openSearch = () => {
        const dlg = searchRef.current;
        if (!dlg || dlg.open) return;
        dlg.showModal();
        const input = dlg.querySelector("input");
        if (input) input.focus();
    };

    // "/" or Ctrl+K opens the search from anywhere
    useEffect(() => {
        const onKey = (e) => {
            const typing = /^(INPUT|TEXTAREA|SELECT)$/.test(document.activeElement && document.activeElement.tagName) || (document.activeElement && document.activeElement.isContentEditable);
            if ((e.key === "k" && (e.ctrlKey || e.metaKey)) || (e.key === "/" && !typing)) {
                e.preventDefault();
                openSearch();
            }
        };
        document.addEventListener("keydown", onKey);
        return () => document.removeEventListener("keydown", onKey);
    }, []);

    return (
        <>
            <div className="announce"><p>Free delivery on orders over 300 lei</p></div>
            <div ref={sentinel} className="header-sentinel" aria-hidden="true" />
            <header className="site-header" data-stuck={stuck || undefined}>
                <div className="container header-row">
                    <button type="button" className="icon-btn header-menu" aria-label="Open menu" onClick={() => drawerRef.current && drawerRef.current.showModal()}>
                        <IconMenu />
                    </button>

                    <Link to="/" className="logo" aria-label="eHoodies home">eHoodies</Link>

                    <div className="seg header-tabs" role="group" aria-label="Shop for">
                        {GENDERS.map((g, i) => (
                            <button key={g.key} type="button" aria-pressed={genIndex === i} onClick={() => setGenIndex(i)}>{g.label}</button>
                        ))}
                    </div>

                    <button type="button" className="search-trigger" onClick={openSearch} aria-label="Search">
                        <IconSearch />
                        <span>Search brands, categories or products</span>
                        <kbd aria-hidden="true">/</kbd>
                    </button>

                    <div className="header-actions">
                        <Link to="/profile" className="icon-btn" aria-label="Account"><IconUser /></Link>
                        <Link to="/favorites" className="icon-btn" aria-label="Favorites"><IconHeart /></Link>
                        <Link to="/cart" className="icon-btn" aria-label={cartCount ? `Cart, ${cartCount} items` : "Cart"}>
                            <IconCart />
                            {cartCount > 0 && <span className="cart-badge">{cartCount}</span>}
                        </Link>
                    </div>
                </div>

                <nav className="container cat-nav" aria-label="Categories">
                    <ul>
                        {Object.keys(categorii[genIndex].sub_ctgr1).map(key => (
                            <li key={key}>
                                <NavLink to={`/2/products/gen=${genKey}&ctgr=${key}`} className={activeCtgr === key ? "is-active" : ""}
                                    aria-current={activeCtgr === key ? "page" : undefined}>
                                    {categoryLabel(key)}
                                </NavLink>
                            </li>
                        ))}
                    </ul>
                </nav>
            </header>

            <NavDrawer ref={drawerRef} genIndex={genIndex} genKey={genKey} onGender={setGenIndex} cartCount={cartCount} />
            <SearchDialog ref={searchRef} genIndex={genIndex} genKey={genKey} />
        </>
    );
}

export default HeaderHome;
