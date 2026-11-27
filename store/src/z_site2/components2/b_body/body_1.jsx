import React, { useEffect, useMemo, useState } from "react";
import { useParams, useLocation, Link, Outlet, useNavigate } from "react-router-dom";
import Items from "./Items";
import "./catalog.css";
import "./popoverSupport";
import categorii from "../../data2/categorii";
import FilterPopover from "./FilterPopover";
import SortMenu, { currentSort } from "./SortMenu";
import { SizeOptions, SizeReset } from "./filters/Size";
import { ColorOptions, ColorReset, COLORS } from "./filters/Color";
import { BrandOptions, BrandReset, brandLabel } from "./filters/Brand";
import { PriceOptions, PriceReset } from "./filters/Pret";
import { IconClose, IconChevronRight } from "./icons";
import { getProp, setProp, removeProp, changeProp, getList, toggleListValue } from "../../../utils/query";
import { categoryLabel } from "../../../utils/categoryLabels";

const GENDERS = { man: { index: 0, label: "Men" }, woman: { index: 1, label: "Women" }, child: { index: 2, label: "Kids" } };
const FILTER_KEYS = ["sizeCat", "colorCat", "brandCat", "priceCat", "saleCat"];
const url = (q) => `/2/products/${q}`;

function Body1() {
    const { queries } = useParams();
    const { pathname } = useLocation();
    const navigate = useNavigate();
    const onProducts = pathname.includes("/products/");
    const [status, setStatus] = useState({ loading: true, count: 0 });

    const gen = getProp(queries, "gen") || "man";
    const group = categorii[(GENDERS[gen] || GENDERS.man).index];
    const ctgr = getProp(queries, "ctgr");
    const ctgr2 = getProp(queries, "ctgr2");
    const sub = getProp(queries, "sub_ctgr1");

    useEffect(() => { if (onProducts) window.scrollTo({ top: 0 }); }, [onProducts, ctgr, ctgr2, gen]);

    // the list shown on the left (and as a scrolling row on small screens)
    const groups = useMemo(() => {
        const tree = group.sub_ctgr1[ctgr];
        const collection = group.collections[ctgr];
        const keys = tree ? Object.keys(tree) : collection ? collection.items : [];
        return keys.map((key) => {
            const active = ctgr2 === key;
            return {
                key,
                label: categoryLabel(key),
                active,
                to: url(active ? removeProp(queries, "ctgr2") : changeProp(queries, "ctgr2", key)),
                children: tree && active
                    ? tree[key].map((leaf) => ({
                        key: leaf,
                        label: categoryLabel(leaf),
                        active: sub === leaf,
                        to: url(sub === leaf ? removeProp(queries, "sub_ctgr1") : setProp(queries, "sub_ctgr1", leaf)),
                    }))
                    : [],
            };
        });
    }, [group, ctgr, ctgr2, sub, queries]);

    // breadcrumb: Home / Men / Clothing / Sweatshirts / Hoodies
    const crumbs = [{ label: "Home", to: "/" }];
    crumbs.push({ label: (GENDERS[gen] || GENDERS.man).label, to: url(`gen=${gen}&ctgr=noutati`) });
    if (ctgr && ctgr !== "noutati") crumbs.push({ label: categoryLabel(ctgr), to: url(removeProp(queries, "ctgr2")) });
    if (ctgr2) crumbs.push({ label: categoryLabel(ctgr2), to: url(removeProp(queries, "sub_ctgr1")) });
    if (sub) crumbs.push({ label: categoryLabel(sub), to: url(queries) });
    const title = crumbs.length > 2 ? crumbs[crumbs.length - 1].label : (ctgr === "noutati" ? "New in" : (GENDERS[gen] || GENDERS.man).label);

    // active filters, shown as removable chips
    const colorName = Object.fromEntries(COLORS.map((c) => [c.hex, c.name]));
    const sizes = getList(queries, "sizeCat");
    const colors = getList(queries, "colorCat");
    const brands = getList(queries, "brandCat");
    const price = getProp(queries, "priceCat");
    const sale = !!getProp(queries, "saleCat");
    const chips = [
        ...sizes.map((v) => ({ label: `Size ${v}`, to: toggleListValue(queries, "sizeCat", v) })),
        ...colors.map((v) => ({ label: colorName[v] || v, to: toggleListValue(queries, "colorCat", v) })),
        ...brands.map((v) => ({ label: brandLabel(v), to: toggleListValue(queries, "brandCat", v) })),
        ...(price ? [{ label: `${price.replace(":", " – ")} lei`, to: removeProp(queries, "priceCat") }] : []),
        ...(sale ? [{ label: "On sale", to: removeProp(queries, "saleCat") }] : []),
    ];
    const clearAll = FILTER_KEYS.reduce((q, k) => removeProp(q, k), queries);
    const closePrice = () => { try { document.getElementById("filter-price").hidePopover(); } catch (e) { /* closed */ } };

    if (!onProducts) return <Outlet />;

    return (
        <main className="cx-page container">
            <nav className="cx-crumbs" aria-label="Breadcrumb">
                <ol>
                    {crumbs.map((c, i) => (
                        <li key={i}>
                            {i < crumbs.length - 1 ? <Link to={c.to}>{c.label}</Link> : <span aria-current="page">{c.label}</span>}
                            {i < crumbs.length - 1 && <IconChevronRight width="14" height="14" />}
                        </li>
                    ))}
                </ol>
            </nav>

            <div className="cx-layout">
                <aside className="cx-side" aria-label="Categories">
                    <h2 className="eyebrow">Categories</h2>
                    <ul>
                        {groups.map((g) => (
                            <li key={g.key}>
                                <Link to={g.to} className={g.active ? "cx-cat is-active" : "cx-cat"} aria-current={g.active ? "true" : undefined}>{g.label}</Link>
                                {g.children.length > 0 && (
                                    <ul className="cx-subs">
                                        {g.children.map((c) => (
                                            <li key={c.key}><Link to={c.to} className={c.active ? "cx-cat is-active" : "cx-cat"} aria-current={c.active ? "true" : undefined}>{c.label}</Link></li>
                                        ))}
                                    </ul>
                                )}
                            </li>
                        ))}
                    </ul>
                </aside>

                <section className="cx-main" aria-labelledby="cx-title">
                    {/* small screens: the same categories as a scrolling row */}
                    {groups.length > 0 && (
                        <div className="cx-cats-row" role="list" aria-label="Categories">
                            {groups.map((g) => <Link role="listitem" key={g.key} to={g.to} className={g.active ? "chip is-active" : "chip"}>{g.label}</Link>)}
                            {groups.filter((g) => g.active).flatMap((g) => g.children).map((c) => (
                                <Link role="listitem" key={c.key} to={c.to} className={c.active ? "chip is-active cx-leaf" : "chip cx-leaf"}>{c.label}</Link>
                            ))}
                        </div>
                    )}

                    <header className="cx-head">
                        <div>
                            <h1 id="cx-title">{title}</h1>
                            <p className="cx-total" aria-live="polite">{status.loading ? "Loading…" : `${status.count} product${status.count === 1 ? "" : "s"}`}</p>
                        </div>
                        <SortMenu queries={queries} />
                    </header>

                    <div className="cx-filters" role="toolbar" aria-label="Filters">
                        <FilterPopover id="filter-size" label="Size" count={sizes.length} footer={<SizeReset />}><SizeOptions /></FilterPopover>
                        <FilterPopover id="filter-color" label="Color" count={colors.length} footer={<ColorReset />}><ColorOptions /></FilterPopover>
                        <FilterPopover id="filter-brand" label="Brand" count={brands.length} footer={<BrandReset />}><BrandOptions /></FilterPopover>
                        <FilterPopover id="filter-price" label="Price" count={price ? 1 : 0} footer={<PriceReset />}><PriceOptions onApplied={closePrice} /></FilterPopover>
                        <button type="button" className="chip" aria-pressed={sale}
                            onClick={() => navigate(url(sale ? removeProp(queries, "saleCat") : setProp(queries, "saleCat", "true")))}>On sale</button>
                    </div>

                    {chips.length > 0 && (
                        <div className="cx-applied" aria-label="Active filters">
                            {chips.map((c) => (
                                <Link key={c.label} className="cx-applied-chip" to={url(c.to)} aria-label={`Remove filter ${c.label}`}>
                                    {c.label}<IconClose width="14" height="14" />
                                </Link>
                            ))}
                            <Link className="cx-clear" to={url(clearAll)}>Clear all</Link>
                        </div>
                    )}

                    <Items queries={queries} sort={currentSort(queries)} onStatus={setStatus} />
                </section>
            </div>
        </main>
    );
}

export default Body1;
