import React from "react";
import { Link } from "react-router-dom";
import categorii from "../../../z_site2/data2/categorii";
import Carousel from "./Carousel";

function SliderCategories({ gen, ctgr, title, description }) {
    // the stored titles are placeholders, so the cards are numbered instead
    const group = categorii.find(c => c["category_name"] === gen);

    return (
        <Carousel title={title} description={description}>
            {ctgr.map((item, index) => {
                const collection = group && group["collections"][item];
                if (!collection) return null;
                return (
                    <article key={item} className="p-card">
                        <Link className="p-media zoom-frame lift" to={`/2/products/gen=${gen}&ctgr=${item}`} draggable={false} aria-label={`Collection ${String(index + 1).padStart(2, "0")}`}>
                            <img src={collection["bannerNoDefault"]} alt="" loading="lazy" draggable={false} />
                        </Link>
                        <div className="p-info">
                            <Link to={`/2/products/gen=${gen}&ctgr=${item}`} className="p-name" draggable={false}>Collection {String(index + 1).padStart(2, "0")}</Link>
                            <p className="p-sub">Printed hoodies</p>
                        </div>
                    </article>
                );
            })}
        </Carousel>
    );
}

export default SliderCategories;
