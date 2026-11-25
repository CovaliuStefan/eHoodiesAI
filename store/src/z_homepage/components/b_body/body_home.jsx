import React from "react";
import BannerHome from "./banner_home";
import SliderProducts from "./slider_products";
import "./body_home_css.css";
import CategoryImage from "./category_image";
import SliderCategories from "./slider_categories";
function BodyHome(){
    return(
        <div>
            <BannerHome />
            <CategoryImage gen={"woman"} ctgr={"three"} title={'Deal of the day'} description={"Today's pick, now at a lower price"}/>
            <SliderProducts title={"New arrivals"} gen={"man"} category={"imbracaminte"}/>
            <SliderCategories gen={"woman"} ctgr={["one","two","three","four","oneg","twog","threeg","fourg"]} title={'New collection'} description={"Discover the latest designs"}/>
            <SliderProducts title={"Best sellers"} gen={"woman"} category={"imbracaminte"}/>
            <CategoryImage gen={"woman"} ctgr={"one"} title={'Picked for you'} description={"Our newest piece, just for you"}/>
            <SliderProducts title={"More to explore"} category={"imbracaminte"}/>
        </div>
    )
}

export default BodyHome;