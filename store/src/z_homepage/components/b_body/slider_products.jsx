import React, { useEffect, useState } from "react";
import { useSelector } from 'react-redux';
import Carousel from "./Carousel";
import SliderProductItem from "./sliderProductItem";
import { getProductsReturn } from "../../../redux/Products/products.actions";

const mapState = ({ user }) => ({
    currentUser: user.currentUser,
});

function Slider_products({ title, description, href, category, gen, color, brand, onSale, size }) {
    const { currentUser } = useSelector(mapState);
    const [items, setItems] = useState(null); // null = still loading

    useEffect(() => {
        let cancelled = false;
        const filters = {
            "category": category ? { "operator": "array-contains", "value": `${category}` } : null,
            "gen": gen ? { "operator": "==", "value": `${gen}` } : null,
            "color": color ? { "operator": "in", "value": color } : null,
            "brand": brand ? { "operator": "==", "value": brand } : null,
            "onSale": onSale ? { "operator": "==", "value": true } : null,
            "size": size ? { "operator": "==", "value": size } : null,
            "primaryInGroup": { "operator": "==", "value": true }
        };
        getProductsReturn(filters)
            .then(list => { if (!cancelled) setItems((list || []).slice(0, 16)); })
            .catch(() => { if (!cancelled) setItems([]); });
        return () => { cancelled = true; };
    }, [category, gen, color, brand, onSale, size, title]);

    if (items && !items.length) return null;

    return (
        <Carousel title={title} description={description} href={href}>
            {items === null
                ? Array.from({ length: 4 }).map((_, i) => <div key={i} className="skeleton p-skeleton" />)
                : items.map(obj => (
                    <SliderProductItem key={obj.id} obj={obj} currentUser={currentUser}
                        favorite={currentUser?.favorites?.includes(obj.id)} />
                ))}
        </Carousel>
    );
}

export default Slider_products;
