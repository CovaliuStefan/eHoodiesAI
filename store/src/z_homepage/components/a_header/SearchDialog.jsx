import React, { useEffect, useMemo, useRef, useState } from "react";
import { Link } from "react-router-dom";
import { useDispatch, useSelector } from "react-redux";
import categorii from "../../../z_site2/data2/categorii";
import { categoryLabel } from "../../../utils/categoryLabels";
import { getSearchProducts, resetSearchProductsArray } from "../../../redux/Products/products.actions";
import ProductImage from "../../../components/ProductImage";
import { IconSearch, IconClose } from "./icons";

const RECENT_KEY = "ehoodies.recentSearches";
const readRecent = () => { try { return JSON.parse(localStorage.getItem(RECENT_KEY)) || []; } catch (e) { return []; } };
const writeRecent = (list) => { try { localStorage.setItem(RECENT_KEY, JSON.stringify(list)); } catch (e) { /* private mode */ } };

const productLink = (item) =>
    `/2/item/gen=${item.gen}&category=${item.category[item.category.length - 1]}&name=${item.name}&color=${(item.colors && item.colors[0]) || 'color'}&id=${item.id}&groupId=${item.groupId}`;

// Search overlay built on a native <dialog>: Esc, focus trap and the backdrop come from the browser.
const SearchDialog = React.forwardRef(function SearchDialog({ genIndex, genKey }, ref) {
    const dispatch = useDispatch();
    const results = useSelector(({ products }) => products.searchProductsArray);
    const inputRef = useRef(null);
    const [value, setValue] = useState("");
    const [recent, setRecent] = useState(readRecent);
    const term = value.trim().toLowerCase();

    // Products store their words as keys (brand, color, category names in the database language),
    // so "hoodie" is searched as the category key whose English name matches it.
    const keyword = useMemo(() => {
        if (!term) return "";
        const names = [];
        Object.keys(categorii[genIndex].sub_ctgr1).forEach(top => {
            Object.keys(categorii[genIndex].sub_ctgr1[top]).forEach(group => {
                names.push([group, categoryLabel(group).toLowerCase()]);
                categorii[genIndex].sub_ctgr1[top][group].forEach(leaf => names.push([leaf, categoryLabel(leaf).toLowerCase()]));
            });
        });
        const match = names.find(([, label]) => label === term)
            || names.find(([, label]) => label.startsWith(term))
            || names.find(([, label]) => label.split(" ").some(w => w.startsWith(term)));
        return term.length >= 3 && match ? match[0] : term;
    }, [term, genIndex]);

    // live results, debounced so each key press is not a query
    useEffect(() => {
        if (!keyword) { dispatch(resetSearchProductsArray()); return; }
        const id = setTimeout(() => dispatch(getSearchProducts({ keywords: { operator: ">", value: keyword } })), 300);
        return () => clearTimeout(id);
    }, [keyword, dispatch]);

    // category and sub category names that contain the term
    const categoryHits = useMemo(() => {
        if (!term) return [];
        const hits = [];
        const tree = categorii[genIndex].sub_ctgr1;
        Object.keys(tree).forEach(top => {
            if (categoryLabel(top).toLowerCase().includes(term)) hits.push({ to: `gen=${genKey}&ctgr=${top}`, text: categoryLabel(top) });
            Object.keys(tree[top]).forEach(group => {
                if (group !== top && categoryLabel(group).toLowerCase().includes(term)) {
                    hits.push({ to: `gen=${genKey}&ctgr=${top}&ctgr2=${group}`, text: `${categoryLabel(top)} / ${categoryLabel(group)}` });
                }
            });
        });
        return hits.slice(0, 6);
    }, [term, genIndex, genKey]);

    const popular = useMemo(() => {
        const tree = categorii[genIndex].sub_ctgr1.imbracaminte || {};
        return Object.keys(tree).slice(0, 6).map(group => ({ to: `gen=${genKey}&ctgr=imbracaminte&ctgr2=${group}`, text: categoryLabel(group) }));
    }, [genIndex, genKey]);

    const close = () => ref.current && ref.current.close();

    const remember = (text) => {
        const next = [text, ...recent.filter(r => r !== text)].slice(0, 5);
        setRecent(next);
        writeRecent(next);
    };

    // click on the backdrop (the dialog element itself) closes it
    const onDialogClick = (e) => { if (e.target === ref.current) close(); };

    return (
        <dialog ref={ref} className="search-dialog" closedby="any" aria-label="Search" onClick={onDialogClick}
            onClose={() => setValue("")}>
            <form className="search-form" role="search" onSubmit={(e) => { e.preventDefault(); if (term) remember(value.trim()); }}>
                <IconSearch />
                <input ref={inputRef} className="search-input" type="text" inputMode="search" name="q" autoComplete="off" enterKeyHint="search"
                    placeholder="Search hoodies, brands, categories" aria-label="Search the shop"
                    value={value} onChange={(e) => setValue(e.target.value)} />
                <button type="button" className="icon-btn" aria-label="Close search" onClick={close}><IconClose /></button>
            </form>

            <div className="search-body">
                {!term && (
                    <>
                        {recent.length > 0 && (
                            <section>
                                <h2 className="search-h">Recent</h2>
                                <ul className="search-pills">
                                    {recent.map(r => <li key={r}><button type="button" className="chip" onClick={() => setValue(r)}>{r}</button></li>)}
                                </ul>
                            </section>
                        )}
                        <section>
                            <h2 className="search-h">Popular categories</h2>
                            <ul className="search-pills">
                                {popular.map(p => <li key={p.to}><Link className="chip" to={`/2/products/${p.to}`} onClick={close}>{p.text}</Link></li>)}
                            </ul>
                        </section>
                    </>
                )}

                {term && categoryHits.length > 0 && (
                    <section>
                        <h2 className="search-h">Categories</h2>
                        <ul className="search-list">
                            {categoryHits.map(h => (
                                <li key={h.to}><Link to={`/2/products/${h.to}`} onClick={() => { remember(h.text); close(); }}>{h.text}</Link></li>
                            ))}
                        </ul>
                    </section>
                )}

                {term && (
                    <section aria-live="polite">
                        <h2 className="search-h">Products</h2>
                        {results.length ? (
                            <ul className="search-products">
                                {results.slice(0, 8).map(item => (
                                    <li key={item.id}>
                                        <Link to={productLink(item)} onClick={() => { remember(value.trim()); close(); }}>
                                            <ProductImage item={item} path={item.image && item.image[0]} alt="" className="search-thumb" loading="lazy" />
                                            <span className="search-name">{item.name}</span>
                                            <span className="search-price">{item.price} lei</span>
                                        </Link>
                                    </li>
                                ))}
                            </ul>
                        ) : (
                            <p className="search-empty">{categoryHits.length ? "No products with that word, try a category above." : `Nothing found for "${value.trim()}".`}</p>
                        )}
                    </section>
                )}
            </div>
        </dialog>
    );
});

export default SearchDialog;
