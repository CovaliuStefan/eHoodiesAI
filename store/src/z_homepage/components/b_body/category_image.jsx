import React from "react";
import { Link } from "react-router-dom";
import categorii from "../../../z_site2/data2/categorii";
import { IconArrow } from "../a_header/icons";

// A wide band with one message, one photo and one action. tone: "ink" (dark ground) or "soft".
function DealBand({ gen, ctgr, to, eyebrow, heading, sub, cta = "Shop now", tone = "soft", flip = false }) {
    const group = categorii.find(c => c.category_name === gen) || categorii[0];
    const collection = group.collections[ctgr] || categorii[0].collections.one;
    const href = to || `/2/products/gen=${gen}&ctgr=${ctgr}`;

    return (
        <section className="container section" aria-label={heading}>
            <div className={`band band--${tone}${flip ? " band--flip" : ""}`}>
                <div className="band-copy">
                    {eyebrow && <p className="eyebrow">{eyebrow}</p>}
                    <h2 className="band-title">{heading}</h2>
                    <p className="band-text">{sub}</p>
                    <Link to={href} className="btn btn--lg band-cta">{cta} <IconArrow /></Link>
                </div>
                <Link to={href} className="band-media zoom-frame" tabIndex={-1} aria-hidden="true">
                    <img src={collection.bannerNoDefault} alt="" loading="lazy" width="640" height="640" />
                </Link>
            </div>
        </section>
    );
}

export default DealBand;
