import React from "react";
import { Link } from "react-router-dom";
import hero from "../../data/banners-data";
import { IconArrow } from "../a_header/icons";

// Full-bleed photo with one headline and one action. The copy enters once on load (CSS only).
function Hero() {
    return (
        <section className="hero" aria-labelledby="hero-title">
            <img className="hero-img" src={hero.image} alt="" width="1900" height="660" fetchpriority="high" decoding="async" />
            <div className="container hero-copy">
                <p className="eyebrow hero-eyebrow">{hero.eyebrow}</p>
                <h1 id="hero-title" className="hero-title">{hero.title}</h1>
                <p className="hero-text">{hero.text}</p>
                <Link to={hero.link} className="btn btn--light btn--lg hero-cta">{hero.cta} <IconArrow /></Link>
            </div>
        </section>
    );
}

export default Hero;
