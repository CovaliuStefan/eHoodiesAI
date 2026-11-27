import React, { useCallback, useEffect, useRef, useState } from "react";
import { Link, useParams } from "react-router-dom";
import "./itemPage.css";
import { useSelector, useDispatch } from 'react-redux';
import { addCartItem } from "../../../redux/Cart/cart.actions";
import { getProducts, getProductsReturn, resetProductsArray } from "../../../redux/Products/products.actions";
import { handleUpdateCart } from "../../../firebase/utils";
import ProductImage from "../../../components/ProductImage";
import ItemCard from "./itemCard";
import { categoryLabel } from "../../../utils/categoryLabels";

const mapState = ({ user, products, cart }) => ({
    currentUser: user.currentUser,
    cartItemsArray: cart.cartItemsArray,
    productsArray: products.productsArray
});

const GEN_NAMES = { man: "Men", woman: "Women", child: "Kids" };

const itemLink = (it) => `/2/item/gen=${it.gen}&category=${it.category[it.category.length - 1]}&name=${it.name}&color=${it.color}&id=${it.id}&groupId=${it.groupId}`;

// "Material: x", "Fit: y" and "Care: z" go to their own accordion, the rest are product features
const splitDetails = (lines = []) => {
    const care = [], features = [];
    lines.forEach(line => (/^(Material|Fit|Care):/.test(line) ? care : features).push(line));
    return { care, features };
};

function ItemPage() {
    const { currentUser, productsArray, cartItemsArray } = useSelector(mapState);
    const dispatch = useDispatch();
    const { queries } = useParams();
    const params = new URLSearchParams(queries);

    const [size, setSize] = useState('');
    const [sizeError, setSizeError] = useState(false);
    const [activeImg, setActiveImg] = useState(0);
    const [justAdded, setJustAdded] = useState(false);
    const [loaded, setLoaded] = useState(false);
    const [related, setRelated] = useState([]);
    const [barVisible, setBarVisible] = useState(false);

    const [recommendations, setRecommendations] = useState([]);
    const [loadingAI, setLoadingAI] = useState(false);
    const [aiStatus, setAiStatus] = useState("");
    const [isCooldown, setIsCooldown] = useState(false);
    const isRequesting = useRef(false);

    const stageRef = useRef(null);
    const buyRef = useRef(null);

    const result = productsArray;
    const mainResult = result.find(item => item.id === params.get("id"));

    const callOpenRouter = async (modelName, messages) => {
        const res = await fetch("/.netlify/functions/ai", {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({ model: modelName, messages })
        });
        if (!res.ok) throw new Error(`Status ${res.status}`);
        return await res.json();
    };

    const handleGenerateAI = async () => {
        if (isRequesting.current || isCooldown || !mainResult) return;

        isRequesting.current = true;
        setLoadingAI(true);
        setRecommendations([]); 

        const mainCat = mainResult.category[0]; 

        let promptInstructions = "";
        if (mainCat === "incaltaminte") {
            promptInstructions = "User is viewing SHOES. Pick 2 IMBRACAMINTE items to complete the set.";
        } else {
            promptInstructions = "User is viewing IMBRACAMINTE. Pick 1 different IMBRACAMINTE and 1 INCALTAMINTE item.";
        }

        // real products (with their real ids) from the database or the local catalog
        let allItemsInventory = [];
        try { allItemsInventory = await getProductsReturn({ primaryInGroup: { operator: "==", value: true } }); }
        catch (e) { allItemsInventory = []; }

        let filteredInventory = allItemsInventory
            .filter(p => p.id !== mainResult.id && p.groupId !== mainResult.groupId)
            .sort(() => 0.5 - Math.random());

        const catalogForAI = filteredInventory.slice(0, 45).map(p => ({ 
            id: p.id, 
            name: p.name, 
            category: p.category.join(" > ") 
        }));


        const models = ["google/gemini-2.0-flash-exp:free", "mistralai/mistral-7b-instruct:free"];
        let aiFoundItems = [];
        let successAI = false;

        for (const model of models) {
            if (successAI) break;
            try {
                setAiStatus(`Styling with ${model.split('/')[1]}...`);
                const messages = [
                    { "role": "system", "content": "You are a Stylist. Create a 3-piece set: 2 Imbracaminte + 1 Incaltaminte. Return ONLY a JSON array of 2 IDs." },
                    { "role": "user", "content": `Item: ${mainResult.name}. Category: ${mainCat}. Instructions: ${promptInstructions} Catalog: ${JSON.stringify(catalogForAI)}` }
                ];

                const data = await callOpenRouter(model, messages);
                const rawText = data.choices?.[0]?.message?.content || "";

                const foundIds = rawText.match(/[a-zA-Z0-9_-]{10,}/g) || [];
                
                aiFoundItems = allItemsInventory.filter(p => foundIds.includes(p.id) && p.id !== mainResult.id);

                if (aiFoundItems.length > 0) successAI = true;
            } catch (e) { console.error("AI Error: ", e.message); }
        }

        let finalOutfit = [...aiFoundItems].slice(0, 2);

        const fillByCategory = (catName, limit) => {
            const currentInOutfit = finalOutfit.filter(item => item.category[0] === catName).length;
            const boostFromCurrentPage = (mainCat === catName ? 1 : 0);
            const needed = limit - (currentInOutfit + boostFromCurrentPage);

            if (needed > 0) {
                for (let i = 0; i < needed; i++) {
                    const item = filteredInventory.find(p => 
                        p.category[0] === catName && !finalOutfit.includes(p)
                    );
                    if (item) finalOutfit.push(item);
                }
            }
        };

        fillByCategory("incaltaminte", 1);
        fillByCategory("imbracaminte", 2);

        while (finalOutfit.length < 2) {
            const extra = filteredInventory.find(p => !finalOutfit.includes(p));
            if (extra) finalOutfit.push(extra); else break;
        }

        setRecommendations(finalOutfit.slice(0, 2));
        setAiStatus(successAI ? "Outfit suggested by the AI." : "Outfit picked from similar items.");
        
        setLoadingAI(false);
        isRequesting.current = false;
        if(successAI) { setIsCooldown(true); setTimeout(() => setIsCooldown(false), 8000); }
    };

    // load the color variants of this product (same groupId)
    useEffect(() => {
        let cancelled = false;
        setLoaded(false);
        dispatch(resetProductsArray());
        const gid = new URLSearchParams(queries).get("groupId");
        if (!gid) { setLoaded(true); return undefined; }
        Promise.resolve(dispatch(getProducts({ "groupId": { "operator": "==", "value": gid } })))
            .finally(() => { if (!cancelled) setLoaded(true); });
        return () => { cancelled = true; };
    }, [queries, dispatch]);

    // a new product (other color) starts with a clean selection
    const currentId = mainResult && mainResult.id;
    useEffect(() => {
        setSize(''); setSizeError(false); setActiveImg(0); setRecommendations([]); setAiStatus(""); setJustAdded(false);
        if (stageRef.current) stageRef.current.scrollTo({ left: 0 });
    }, [currentId]);
    useEffect(() => { window.scrollTo({ top: 0 }); }, [queries]);

    // "more like this": same type of product, other groups
    useEffect(() => {
        if (!mainResult) return undefined;
        let cancelled = false;
        getProductsReturn({
            gen: { operator: "==", value: mainResult.gen },
            category: { operator: "array-contains", value: mainResult.category[mainResult.category.length - 1] },
            primaryInGroup: { operator: "==", value: true },
        }).then(list => {
            if (cancelled) return;
            setRelated((list || []).filter(p => p.groupId !== mainResult.groupId).slice(0, 6));
        }).catch(() => { if (!cancelled) setRelated([]); });
        return () => { cancelled = true; };
    }, [mainResult && mainResult.groupId, mainResult && mainResult.gen]); // eslint-disable-line react-hooks/exhaustive-deps

    // the sticky phone bar shows only while the main button is out of view
    useEffect(() => {
        const el = buyRef.current;
        if (!el || typeof IntersectionObserver === "undefined") return undefined;
        const io = new IntersectionObserver(([entry]) => setBarVisible(!entry.isIntersecting), { threshold: 0 });
        io.observe(el);
        return () => io.disconnect();
    }, [currentId]);

    const inCart = mainResult && (currentUser
        ? !!(currentUser.cart && currentUser.cart[mainResult.id])
        : cartItemsArray.some(e => e.productId === mainResult.id));

    const addToCart = () => {
        if (!size) {
            setSizeError(true);
            document.getElementById("pdp-sizes")?.scrollIntoView({ block: "center", behavior: "smooth" });
            return;
        }
        if (currentUser) handleUpdateCart(currentUser, mainResult.id, 1);
        else dispatch(addCartItem(cartItemsArray, mainResult.id, 1));
        setJustAdded(true);
        setTimeout(() => setJustAdded(false), 4000);
    };

    // gallery: native scroll-snap, the buttons only scroll it
    const slideCount = mainResult && mainResult.image && mainResult.image.length ? mainResult.image.length : 1;
    const goTo = useCallback((index) => {
        const el = stageRef.current;
        if (!el) return;
        const next = (index + slideCount) % slideCount;
        el.scrollTo({ left: next * el.clientWidth, behavior: "smooth" });
    }, [slideCount]);
    const onStageScroll = (e) => {
        const el = e.currentTarget;
        const index = Math.round(el.scrollLeft / el.clientWidth);
        if (index !== activeImg) setActiveImg(index);
    };

    if (!(result.length && mainResult)) {
        if (loaded) {
            return (
                <main className="pdp container pdp-missing">
                    <h1>We couldn't find this product</h1>
                    <p>It may have been removed. Browse the rest of the shop instead.</p>
                    <Link className="btn" to="/">Back to the shop</Link>
                </main>
            );
        }
        return (
            <main className="pdp container" aria-busy="true">
                <div className="pdp-layout">
                    <div className="skeleton pdp-skel-stage" />
                    <div className="pdp-skel-info">
                        <div className="skeleton" style={{ height: 24, width: "30%" }} />
                        <div className="skeleton" style={{ height: 44 }} />
                        <div className="skeleton" style={{ height: 28, width: "25%" }} />
                        <div className="skeleton" style={{ height: 120 }} />
                    </div>
                </div>
            </main>
        );
    }

    const gallery = mainResult.image && mainResult.image.length ? mainResult.image : [null];
    const categoryName = mainResult.category[mainResult.category.length - 1];
    const genName = GEN_NAMES[mainResult.gen] || mainResult.gen;
    const { care, features } = splitDetails(mainResult.details);
    // the original products have no description in the data, so build a plain one from what we know
    const description = mainResult.description
        || `${mainResult.name}, ${mainResult.brand ? `by ${mainResult.brand}, ` : ""}in ${mainResult.colorname || "a classic color"}. Pick your size and it ships the next business day.`;
    const sizes = Object.keys(mainResult.size || {});
    const hasSoldOut = sizes.some(k => !mainResult.size[k]);

    return (
        <main className="pdp container">
            <nav className="pdp-crumbs" aria-label="Breadcrumb">
                <ol>
                    <li><Link to="/">Home</Link></li>
                    <li><Link to={`/2/products/gen=${mainResult.gen}&ctgr=${mainResult.category[0]}`}>{genName}</Link></li>
                    <li><Link to={`/2/products/gen=${mainResult.gen}&ctgr=${mainResult.category[0]}&ctgr2=${mainResult.category[1]}`}>{categoryLabel(mainResult.category[1])}</Link></li>
                    <li aria-current="page">{categoryLabel(categoryName)}</li>
                </ol>
            </nav>

            <div className="pdp-layout">
                <section className="pdp-gallery" aria-label="Product photos">
                    {gallery.length > 1 && (
                        <ul className="pdp-thumbs">
                            {gallery.map((img, index) => (
                                <li key={index}>
                                    <button type="button" className="pdp-thumb" aria-label={`Show photo ${index + 1}`}
                                        aria-current={index === activeImg ? "true" : undefined} onClick={() => goTo(index)}>
                                        <ProductImage item={mainResult} path={img} alt="" loading="lazy" />
                                    </button>
                                </li>
                            ))}
                        </ul>
                    )}
                    <div className="pdp-stage-wrap">
                        <div className="pdp-stage" ref={stageRef} onScroll={onStageScroll} tabIndex={gallery.length > 1 ? 0 : undefined}
                            role={gallery.length > 1 ? "group" : undefined} aria-roledescription={gallery.length > 1 ? "carousel" : undefined}
                            aria-label={gallery.length > 1 ? "Product photos" : undefined}>
                            {gallery.map((img, index) => (
                                <div className="pdp-slide" key={index}>
                                    <ProductImage item={mainResult} path={img} alt={index === 0 ? mainResult.name : `${mainResult.name}, photo ${index + 1}`}
                                        {...(index === 0 ? { fetchpriority: "high" } : { loading: "lazy" })} />
                                </div>
                            ))}
                        </div>
                        {gallery.length > 1 && (<>
                            <button type="button" className="pdp-arrow pdp-arrow--prev" aria-label="Previous photo" onClick={() => goTo(activeImg - 1)}>
                                <svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="M15 5l-7 7 7 7" /></svg>
                            </button>
                            <button type="button" className="pdp-arrow pdp-arrow--next" aria-label="Next photo" onClick={() => goTo(activeImg + 1)}>
                                <svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="M9 5l7 7-7 7" /></svg>
                            </button>
                            <p className="pdp-counter" aria-hidden="true">{activeImg + 1} / {gallery.length}</p>
                        </>)}
                    </div>
                </section>

                <div className="pdp-buybox">
                    <p className="eyebrow">{mainResult.brand}</p>
                    <h1 className="pdp-title">{mainResult.name}</h1>
                    <p className="pdp-price">{mainResult.price} lei</p>

                    <div className="pdp-block">
                        <p className="pdp-label">Color <b>{mainResult.colorname}</b></p>
                        <ul className="pdp-colors">
                            {result.map((item) => (
                                <li key={item.id}>
                                    <Link to={itemLink(item)} title={item.colorname} aria-label={item.colorname}
                                        className="pdp-color" aria-current={item.id === mainResult.id ? "page" : undefined}>
                                        {item.image && item.image.length
                                            ? <ProductImage item={item} path={item.image[0]} alt="" loading="lazy" />
                                            : <span className="pdp-swatch" style={{ backgroundColor: `#${item.color}` }} />}
                                    </Link>
                                </li>
                            ))}
                        </ul>
                    </div>

                    <fieldset className="pdp-block pdp-sizes" id="pdp-sizes" aria-describedby={sizeError ? "pdp-size-error" : undefined}>
                        <legend className="pdp-label">Size {size && <b>{size}</b>}</legend>
                        <div className="pdp-size-grid">
                            {sizes.map((key) => {
                                const available = !!mainResult.size[key];
                                return (
                                    <label key={key} className="pdp-size" data-soldout={available ? undefined : ""}>
                                        <input type="radio" name="size" value={key} checked={size === key} disabled={!available}
                                            onChange={() => { setSize(key); setSizeError(false); }} />
                                        <span>{key}{!available && <span className="sr-only"> (sold out)</span>}</span>
                                    </label>
                                );
                            })}
                        </div>
                        {hasSoldOut && <p className="pdp-hint">Crossed out sizes are sold out.</p>}
                        {sizeError && <p className="pdp-error" id="pdp-size-error" role="alert">Choose a size to add this to your cart.</p>}
                    </fieldset>

                    <div className="pdp-buy" ref={buyRef}>
                        <button type="button" className="btn btn--lg btn--block" onClick={addToCart}>
                            {inCart ? "Add another" : "Add to cart"}
                        </button>
                        <p className="pdp-status" role="status">
                            {justAdded ? "Added to your cart." : inCart ? "This item is in your cart." : ""}
                            {inCart && <> <Link to="/cart">View cart</Link></>}
                        </p>
                    </div>

                    <div className="pdp-accordion">
                        <details open>
                            <summary>Description</summary>
                            <div className="pdp-panel">
                                <p>{description}</p>
                                {features.length > 0 && <ul>{features.map((line, i) => <li key={i}>{line}</li>)}</ul>}
                            </div>
                        </details>
                        {care.length > 0 && (
                            <details>
                                <summary>Material and care</summary>
                                <div className="pdp-panel"><ul>{care.map((line, i) => <li key={i}>{line}</li>)}</ul></div>
                            </details>
                        )}
                        <details>
                            <summary>Delivery and returns</summary>
                            <div className="pdp-panel">
                                <p>Delivery is free on orders over 300 lei, otherwise 15 lei. Orders ship next business day.</p>
                                <p>Not right? Send it back within 30 days for a refund.</p>
                            </div>
                        </details>
                    </div>

                    <section className="pdp-ai" aria-labelledby="pdp-ai-title">
                        <h2 id="pdp-ai-title">AI stylist</h2>
                        <p>Pick two pieces from the shop that go with this one.</p>
                        <button type="button" className="btn btn--ghost" onClick={handleGenerateAI} disabled={loadingAI || isCooldown}>
                            {loadingAI ? "Styling your outfit..." : isCooldown ? "Wait a moment..." : "Complete the outfit"}
                        </button>
                        <p className="pdp-ai-status" role="status">{aiStatus}</p>
                        {loadingAI && (
                            <div className="pdp-ai-results" aria-hidden="true">
                                <div className="skeleton pdp-ai-skel" /><div className="skeleton pdp-ai-skel" />
                            </div>
                        )}
                        {!loadingAI && recommendations.length > 0 && (
                            <ul className="pdp-ai-results">
                                {recommendations.map((rec) => (
                                    <li key={rec.id}>
                                        <Link className="pdp-ai-card lift" to={itemLink(rec)}>
                                            <span className="pdp-ai-img zoom-frame">
                                                <ProductImage item={rec} path={rec.image && rec.image[0]} alt="" loading="lazy" />
                                            </span>
                                            <span className="pdp-ai-name">{rec.name}</span>
                                            <span className="pdp-ai-price">{rec.price} lei</span>
                                        </Link>
                                    </li>
                                ))}
                            </ul>
                        )}
                    </section>
                </div>
            </div>

            {related.length > 0 && (
                <section className="pdp-related" aria-labelledby="pdp-related-title">
                    <h2 id="pdp-related-title">More like this</h2>
                    <div className="pdp-related-grid">
                        {related.map(item => (
                            <ItemCard key={item.id} item={item} currentUser={currentUser}
                                favorite={currentUser?.favorites?.includes(item.id)} />
                        ))}
                    </div>
                </section>
            )}

            <div className={barVisible ? "pdp-bar is-visible" : "pdp-bar"} aria-hidden={!barVisible}>
                <div className="pdp-bar-info">
                    <span className="pdp-bar-name">{mainResult.name}</span>
                    <span className="pdp-bar-price">{mainResult.price} lei{size ? ` · ${size}` : ""}</span>
                </div>
                <button type="button" className="btn" tabIndex={barVisible ? 0 : -1} onClick={addToCart}>
                    {inCart ? "Add another" : "Add to cart"}
                </button>
            </div>
        </main>
    );
}

export default ItemPage;
