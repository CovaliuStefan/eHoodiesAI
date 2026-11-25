import React, { useEffect, useState } from "react";
import { Link, useParams } from "react-router-dom";
import { getProp, setProp, removeProp, productsUrl } from "../../../../utils/query";
import "./Filters_css.css";

const MIN = 0;
const MAX = 500;
const STEP = 10;

function Pret() {
    const { queries } = useParams();
    const [from, setFrom] = useState(MIN);
    const [to, setTo] = useState(MAX);

    // keep the sliders in sync with the URL (back button, reset...)
    useEffect(() => {
        const [a, b] = (getProp(queries, "priceCat") || `${MIN}:${MAX}`).split(":").map(Number);
        setFrom(isNaN(a) ? MIN : a);
        setTo(isNaN(b) ? MAX : b);
    }, [queries]);

    const clamp = (v) => Math.min(MAX, Math.max(MIN, Number(v) || 0));
    const changeFrom = (v) => setFrom(Math.min(clamp(v), to - STEP));
    const changeTo = (v) => setTo(Math.max(clamp(v), from + STEP));

    return (
        <div className="PriceFilters">
            <p className="Title">Price (lei)</p>
            <form onSubmit={e => e.preventDefault()} className="priceForm">
                <div className="labels">
                    <label className="priceLabel">
                        <input type="number" min={MIN} max={MAX} value={from} onChange={e => changeFrom(e.target.value)} />
                    </label>
                    <p style={{ margin: "0 10px" }}>:</p>
                    <label className="priceLabel">
                        <input type="number" min={MIN} max={MAX} value={to} onChange={e => changeTo(e.target.value)} />
                    </label>
                </div>
            </form>
            <div className="slide">
                <div className="progress" style={{ left: `${(from / MAX) * 100}%`, right: `${100 - (to / MAX) * 100}%` }}></div>
            </div>
            <div className="multi-range-input">
                <input type="range" className="range-min" min={MIN} max={MAX} step={STEP} value={from} onChange={e => changeFrom(e.target.value)} />
                <input type="range" className="range-max" min={MIN} max={MAX} step={STEP} value={to} onChange={e => changeTo(e.target.value)} />
            </div>
            <p className="line"></p>
            <div className="down">
                <div className="Apply">
                    <Link className="applyButton fa fa-check" to={productsUrl(setProp(queries, "priceCat", `${from}:${to}`))}>Apply</Link>
                </div>
                <div className="Reset">
                    <Link className="resetButton fa fa-refresh" to={productsUrl(removeProp(queries, "priceCat"))}>Reset</Link>
                </div>
            </div>
        </div>
    );
}

export default Pret;
