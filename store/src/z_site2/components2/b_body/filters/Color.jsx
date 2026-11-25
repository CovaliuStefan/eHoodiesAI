import React from "react";
import { Link, useParams } from "react-router-dom";
import { getList, toggleListValue, removeProp, productsUrl } from "../../../../utils/query";
import "./Filters_css.css";

// the hex codes are the ones stored on the products
const COLORS = [
    { name: "Black", hex: "000000" },
    { name: "Grey", hex: "808080" },
    { name: "White", hex: "FFFFFF" },
    { name: "Red", hex: "FF0000" },
    { name: "Orange", hex: "FFA500" },
    { name: "Blue", hex: "0000FF" },
];

function Color() {
    const { queries } = useParams();
    const selected = getList(queries, "colorCat");
    return (
        <div className="ColorFilters">
            <p className="Title">Color</p>
            <div className="Culori">
                {COLORS.map(({ name, hex }) => (
                    <Link key={hex} className={selected.includes(hex) ? "a activee" : "a"}
                        to={productsUrl(toggleListValue(queries, "colorCat", hex))}>
                        <div className="fColor" style={{ backgroundColor: `#${hex}`, border: "1px solid #999" }}></div>{name}
                    </Link>
                ))}
            </div>
            <p className="line"></p>
            <div className="Reset">
                <p className="fa fa-refresh"></p>
                <Link className="resetButton" to={productsUrl(removeProp(queries, "colorCat"))}>Reset</Link>
            </div>
        </div>
    );
}

export default Color;
