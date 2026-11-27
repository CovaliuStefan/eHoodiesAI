import React, { useState } from "react";
import { Link } from "react-router-dom";
import "./itemCard.css";
import { handleUpdateFavorites } from "../../../firebase/utils";
import ProductImage from "../../../components/ProductImage";
import { IconHeart } from "./icons";

const titleCase = (text = "") => text.replace(/(^|\s)(\p{L})/gu, (m, sp, ch) => sp + ch.toUpperCase());

// the brand has its own line, so it is dropped from the name
const shortName = (item) => {
    const brand = (item.brand || "").trim();
    if (!brand) return titleCase(item.name);
    const escaped = brand.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
    const stripped = item.name.replace(new RegExp(escaped, "i"), "").replace(/\s{2,}/g, " ").trim();
    return titleCase(stripped || item.name);
};

function ItemCard({ item, currentUser, favorite }) {
    const [hover, setHover] = useState(false);
    if (!item.category) return null;

    const images = item.image || [];
    // second photo on hover, only when there is one
    const shown = hover && images[1] ? images[1] : images[0];
    const link = `/2/item/gen=${item.gen}&category=${item.category[item.category.length - 1]}&name=${item.name}&color=${(item.colors && item.colors[0]) || "color"}&id=${item.id}&groupId=${item.groupId}`;

    const onSale = item.onSale && Number(item.sale) > 0 && Number(item.sale) < Number(item.price);
    const discount = onSale ? Math.round((1 - item.sale / item.price) * 100) : 0;

    const toggleFavorite = () => handleUpdateFavorites(currentUser, item.id);

    return (
        <article className="ItemCard cx-card lift" onMouseEnter={() => setHover(true)} onMouseLeave={() => setHover(false)}>
            <Link to={link} className="cx-card-link" aria-label={`${titleCase(item.brand)} ${shortName(item)}, ${onSale ? item.sale : item.price} lei`}>
                <div className="cx-card-media zoom-frame">
                    <ProductImage className="cx-card-img" item={item} path={shown} alt="" loading="lazy" />
                    {onSale && <span className="badge cx-card-badge">-{discount}%</span>}
                </div>
                <div className="cx-card-body">
                    <p className="cx-card-brand">{titleCase(item.brand)}</p>
                    <h3 className="cx-card-name">{shortName(item)}</h3>
                    <p className="cx-card-price">
                        <span className={onSale ? "cx-now is-sale" : "cx-now"}>{onSale ? item.sale : item.price} lei</span>
                        {onSale && <s className="cx-was">{item.price} lei</s>}
                    </p>
                    {item.colors && item.colors.length > 0 && (
                        <ul className="cx-card-dots" aria-label="Colors">
                            {item.colors.map((c, i) => <li key={i} style={{ "--dot": `#${c}` }} />)}
                        </ul>
                    )}
                </div>
            </Link>
            <button type="button" className="cx-fav" aria-pressed={!!favorite} onClick={toggleFavorite}
                aria-label={favorite ? "Remove from favorites" : "Add to favorites"}>
                <IconHeart filled={!!favorite} />
            </button>
        </article>
    );
}

export default ItemCard;
