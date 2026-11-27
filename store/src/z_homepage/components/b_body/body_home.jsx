import React from "react";
import "./home.css";
import Hero from "./Hero";
import BenefitsStrip from "./BenefitsStrip";
import ShopByTiles from "./ShopByTiles";
import SliderProducts from "./slider_products";
import SliderCategories from "./slider_categories";
import DealBand from "./category_image";

function BodyHome() {
    return (
        <main id="main">
            <Hero />
            <BenefitsStrip />
            <ShopByTiles />
            <SliderProducts title="New in for men" description="Clothing added to the men's range" gen="man" category="imbracaminte"
                href="/2/products/gen=man&ctgr=imbracaminte" />
            <DealBand gen="woman" ctgr="three" tone="ink" eyebrow="Sale" heading="Selected pieces, lower prices"
                sub="Hoodies, jackets and sneakers marked down while stock lasts."
                to="/2/products/gen=man&ctgr=reduceri" cta="See the sale" />
            <SliderCategories gen="woman" ctgr={["one", "two", "three", "four", "oneg", "twog", "threeg", "fourg"]}
                title="Women's collections" description="Prints and colors, grouped by collection" />
            <SliderProducts title="Popular with women" description="Clothing from the women's range" gen="woman" category="imbracaminte"
                href="/2/products/gen=woman&ctgr=imbracaminte" />
            <DealBand gen="woman" ctgr="one" tone="soft" flip eyebrow="Kids" heading="Comfortable enough for playtime"
                sub="Hoodies, tees and sneakers in sizes for children."
                to="/2/products/gen=child&ctgr=imbracaminte" cta="Shop kids" />
            <SliderProducts title="Footwear" description="Sneakers, boots and shoes" category="incaltaminte"
                href="/2/products/gen=man&ctgr=incaltaminte" />
        </main>
    );
}

export default BodyHome;
