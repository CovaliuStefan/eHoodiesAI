import React from "react";
import { Link } from "react-router-dom";
import menPhoto from "../../../z_site2/data2/images/hoodie3.jpg";
import womenPhoto from "../../../z_site2/data2/images/hoodie9.jpg";
import kidsPhoto from "../../../z_site2/data2/images/hoodie7.jpg";
import { IconArrow } from "../a_header/icons";

const TILES = [
    { gen: "man", label: "Men", photo: menPhoto },
    { gen: "woman", label: "Women", photo: womenPhoto },
    { gen: "child", label: "Kids", photo: kidsPhoto },
];

function ShopByTiles() {
    return (
        <section className="container section" aria-labelledby="shop-by-title">
            <h2 id="shop-by-title" className="section-title">Shop by</h2>
            <ul className="tiles">
                {TILES.map(tile => (
                    <li key={tile.gen}>
                        <Link to={`/2/products/gen=${tile.gen}&ctgr=imbracaminte`} className="tile zoom-frame lift">
                            <img src={tile.photo} alt="" loading="lazy" width="500" height="625" />
                            <span className="tile-label">{tile.label}<IconArrow /></span>
                        </Link>
                    </li>
                ))}
            </ul>
        </section>
    );
}

export default ShopByTiles;
