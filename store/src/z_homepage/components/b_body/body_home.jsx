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
            <CategoryImage gen={"woman"} ctgr={"three"} title={'Daily Discount'} description={"This product has a discount"}/>
            <SliderProducts title={"News"} gen={"man"} category={"imbracaminte"}/>
            <SliderCategories gen={"woman"} ctgr={["one","two","three","four","oneg","twog","threeg","fourg"]} title={'Noua colectie'} description={"Descopera cele mai noi modele"}/>
            <SliderProducts title={"Cele mai vandute"} gen={"woman"} category={"imbracaminte"}/>
            <CategoryImage gen={"woman"} ctgr={"one"} title={'Recomandat pentru tine'} description={"Descopera cel mai nou produs, doar pentru tine"}/>
            <SliderProducts title={"Releases"} category={"imbracaminte"}/>
        </div>
    )
}

export default BodyHome;