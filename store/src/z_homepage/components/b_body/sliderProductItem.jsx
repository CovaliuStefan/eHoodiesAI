import React from "react";
import { Link } from "react-router-dom";
import { handleUpdateFavorites } from "../../../firebase/utils";
import ProductImage from "../../../components/ProductImage";
import { IconHeart } from "../a_header/icons";

function SliderProductItem({ obj, currentUser, favorite }) {
    const link = `/2/item/gen=${obj.gen}&category=${obj.category[obj.category.length - 1]}&name=${obj.name}&color=${(obj.colors && obj.colors[0]) || 'color'}&id=${obj.id}&groupId=${obj.groupId}`;

    const toggleFavorite = () => handleUpdateFavorites(currentUser, obj.id);

    return (
        <article className="p-card">
            <Link to={link} className="p-media zoom-frame lift" draggable={false} aria-label={obj.name}>
                <ProductImage item={obj} path={obj.image && obj.image[0]} alt="" loading="lazy" draggable={false} />
            </Link>
            <button type="button" className={favorite ? "p-fav is-on" : "p-fav"} aria-pressed={!!favorite}
                aria-label={favorite ? "Remove from favorites" : "Add to favorites"} onClick={toggleFavorite}>
                <IconHeart filled={!!favorite} width="18" height="18" />
            </button>
            <div className="p-info">
                <Link to={link} className="p-name" draggable={false}>{obj.name}</Link>
                <div className="p-row">
                    <span className="p-price">{obj.price} lei</span>
                    <span className="p-dots" aria-hidden="true">
                        {obj.colors && obj.colors.slice(0, 5).map((c, i) => <i key={i} style={{ backgroundColor: `#${c}` }} />)}
                    </span>
                </div>
            </div>
        </article>
    );
}

export default SliderProductItem;
