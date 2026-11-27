import React, { useEffect, useState } from "react";
import { useNavigate, useParams } from "react-router-dom";
import { getProp, setProp, removeProp, productsUrl } from "../../../../utils/query";

export const PRICE_MIN = 0;
export const PRICE_MAX = 800;
const STEP = 10;

const clamp = (v) => Math.min(PRICE_MAX, Math.max(PRICE_MIN, Number(v) || 0));

// two native range inputs on one track; the fill between the thumbs is drawn with custom properties
export function PriceOptions({ onApplied }) {
    const { queries } = useParams();
    const navigate = useNavigate();
    const [from, setFrom] = useState(PRICE_MIN);
    const [to, setTo] = useState(PRICE_MAX);

    // follow the URL (back button, reset, chips)
    useEffect(() => {
        const [a, b] = (getProp(queries, "priceCat") || `${PRICE_MIN}:${PRICE_MAX}`).split(":").map(Number);
        setFrom(isNaN(a) ? PRICE_MIN : clamp(a));
        setTo(isNaN(b) ? PRICE_MAX : clamp(b));
    }, [queries]);

    const changeFrom = (v) => setFrom(Math.min(clamp(v), to - STEP));
    const changeTo = (v) => setTo(Math.max(clamp(v), from + STEP));
    const apply = () => {
        navigate(productsUrl(setProp(queries, "priceCat", `${from}:${to}`)));
        if (onApplied) onApplied();
    };

    const pct = (v) => ((v - PRICE_MIN) / (PRICE_MAX - PRICE_MIN)) * 100;

    return (
        <form className="cx-price" onSubmit={(e) => { e.preventDefault(); apply(); }}>
            <div className="cx-fields">
                <div className="field">
                    <label htmlFor="price-min">From</label>
                    <div className="cx-money"><input id="price-min" className="input" type="number" inputMode="numeric" min={PRICE_MIN} max={PRICE_MAX} step={STEP}
                        value={from} onChange={(e) => setFrom(clamp(e.target.value))} onBlur={() => changeFrom(from)} /><span>lei</span></div>
                </div>
                <span className="cx-dash" aria-hidden="true">–</span>
                <div className="field">
                    <label htmlFor="price-max">To</label>
                    <div className="cx-money"><input id="price-max" className="input" type="number" inputMode="numeric" min={PRICE_MIN} max={PRICE_MAX} step={STEP}
                        value={to} onChange={(e) => setTo(clamp(e.target.value))} onBlur={() => changeTo(to)} /><span>lei</span></div>
                </div>
            </div>
            <div className="cx-range" style={{ "--lo": pct(from), "--hi": pct(to) }}>
                <div className="cx-range-track" />
                <input type="range" className="cx-range-input" aria-label="Minimum price" min={PRICE_MIN} max={PRICE_MAX} step={STEP}
                    value={from} onChange={(e) => changeFrom(e.target.value)} />
                <input type="range" className="cx-range-input" aria-label="Maximum price" min={PRICE_MIN} max={PRICE_MAX} step={STEP}
                    value={to} onChange={(e) => changeTo(e.target.value)} />
            </div>
            <button type="submit" className="btn btn--block">Apply</button>
        </form>
    );
}

export function PriceReset() {
    const { queries } = useParams();
    const navigate = useNavigate();
    return <button type="button" className="cx-reset" onClick={() => navigate(productsUrl(removeProp(queries, "priceCat")))}>Clear</button>;
}

export default PriceOptions;
