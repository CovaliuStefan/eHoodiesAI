import React from "react";
import { useNavigate, useParams } from "react-router-dom";
import { getList, toggleListValue, removeProp, productsUrl } from "../../../../utils/query";

export const SIZES = ["XS", "S", "M", "L", "XL", "XXL"];

export function SizeOptions() {
    const { queries } = useParams();
    const navigate = useNavigate();
    const selected = getList(queries, "sizeCat");
    return (
        <div className="cx-options cx-options--pills" role="group" aria-label="Size">
            {SIZES.map(size => (
                <label key={size} className="cx-pill">
                    <input type="checkbox" checked={selected.includes(size)}
                        onChange={() => navigate(productsUrl(toggleListValue(queries, "sizeCat", size)))} />
                    <span>{size}</span>
                </label>
            ))}
        </div>
    );
}

export function SizeReset() {
    const { queries } = useParams();
    const navigate = useNavigate();
    return <button type="button" className="cx-reset" onClick={() => navigate(productsUrl(removeProp(queries, "sizeCat")))}>Clear</button>;
}

export default SizeOptions;
