import React from "react";
import { useNavigate, useParams } from "react-router-dom";
import { getList, toggleListValue, removeProp, productsUrl } from "../../../../utils/query";
import { IconCheck } from "../icons";

export const BRANDS = ["adidas", "jordan", "levi's", "nike", "puma", "reebok", "tommy hilfiger", "zara"];

// "levi's" -> "Levi's", "tommy hilfiger" -> "Tommy Hilfiger"
export const brandLabel = (b) => b.replace(/(^|\s)(\p{L})/gu, (m, sp, ch) => sp + ch.toUpperCase());

export function BrandOptions() {
    const { queries } = useParams();
    const navigate = useNavigate();
    const selected = getList(queries, "brandCat");
    return (
        <div className="cx-options cx-options--list" role="group" aria-label="Brand">
            {BRANDS.map(brand => (
                <label key={brand} className="cx-row">
                    <input type="checkbox" checked={selected.includes(brand)}
                        onChange={() => navigate(productsUrl(toggleListValue(queries, "brandCat", brand)))} />
                    <span className="cx-box" aria-hidden="true"><IconCheck width="14" height="14" strokeWidth="2.6" /></span>
                    <span className="cx-row-label">{brandLabel(brand)}</span>
                </label>
            ))}
        </div>
    );
}

export function BrandReset() {
    const { queries } = useParams();
    const navigate = useNavigate();
    return <button type="button" className="cx-reset" onClick={() => navigate(productsUrl(removeProp(queries, "brandCat")))}>Clear</button>;
}

export default BrandOptions;
