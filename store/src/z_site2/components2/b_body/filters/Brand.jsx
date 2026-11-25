import React from "react";
import { Link, useParams } from "react-router-dom";
import { getList, toggleListValue, removeProp, productsUrl } from "../../../../utils/query";
import "./Filters_css.css";

const BRANDS = ["adidas", "jordan", "levi's", "nike", "puma", "reebok", "tommy hilfiger", "zara"];

function Brand() {
    const { queries } = useParams();
    const selected = getList(queries, "brandCat");
    return (
        <div className="BrandFilters">
            <p className="Title">Brands</p>
            <div className="Branduri">
                {BRANDS.map(brand => (
                    <Link key={brand} className={selected.includes(brand) ? "a activee" : "a"}
                        to={productsUrl(toggleListValue(queries, "brandCat", brand))}>{brand}</Link>
                ))}
            </div>
            <p className="line"></p>
            <div className="Reset">
                <p className="fa fa-refresh"></p>
                <Link className="resetButton" to={productsUrl(removeProp(queries, "brandCat"))}>Reset</Link>
            </div>
        </div>
    );
}

export default Brand;
