import React from "react";
import { Link, useParams } from "react-router-dom";
import { getList, toggleListValue, removeProp, productsUrl } from "../../../../utils/query";
import "./Filters_css.css";

const SIZES = ["XS", "S", "M", "L", "XL", "XXL"];

function Size() {
    const { queries } = useParams();
    const selected = getList(queries, "sizeCat");
    return (
        <div className="SizeFilters">
            <p className="Title">Size</p>
            <div className="Haine">
                {SIZES.map(size => (
                    <Link key={size} className={selected.includes(size) ? "a activee" : "a"}
                        to={productsUrl(toggleListValue(queries, "sizeCat", size))}>{size}</Link>
                ))}
            </div>
            <p className="line"></p>
            <div className="Reset">
                <p className="fa fa-refresh"></p>
                <Link className="resetButton" to={productsUrl(removeProp(queries, "sizeCat"))}>Reset</Link>
            </div>
        </div>
    );
}

export default Size;
