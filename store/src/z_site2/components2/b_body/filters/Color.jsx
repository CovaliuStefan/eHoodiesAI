import React from "react";
import { useNavigate, useParams } from "react-router-dom";
import { getList, toggleListValue, removeProp, productsUrl } from "../../../../utils/query";
import { IconCheck } from "../icons";

// the hex codes are the ones stored on the products
export const COLORS = [
    { name: "Black", hex: "000000" },
    { name: "Grey", hex: "808080" },
    { name: "White", hex: "FFFFFF" },
    { name: "Red", hex: "FF0000" },
    { name: "Orange", hex: "FFA500" },
    { name: "Blue", hex: "0000FF" },
];

export function ColorOptions() {
    const { queries } = useParams();
    const navigate = useNavigate();
    const selected = getList(queries, "colorCat");
    return (
        <div className="cx-options cx-options--list" role="group" aria-label="Color">
            {COLORS.map(({ name, hex }) => (
                <label key={hex} className="cx-row">
                    <input type="checkbox" checked={selected.includes(hex)}
                        onChange={() => navigate(productsUrl(toggleListValue(queries, "colorCat", hex)))} />
                    <span className="cx-swatch" style={{ "--swatch": `#${hex}` }} aria-hidden="true" />
                    <span className="cx-row-label">{name}</span>
                    <IconCheck className="cx-tick" width="16" height="16" />
                </label>
            ))}
        </div>
    );
}

export function ColorReset() {
    const { queries } = useParams();
    const navigate = useNavigate();
    return <button type="button" className="cx-reset" onClick={() => navigate(productsUrl(removeProp(queries, "colorCat")))}>Clear</button>;
}

export default ColorOptions;
