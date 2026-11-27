import React, { useEffect, useMemo, useState } from "react";
import { Link } from "react-router-dom";
import ItemCard from "./itemCard";
import "./catalog.css";
import { IconSearchOff } from "./icons";
import { useSelector, useDispatch } from 'react-redux';
import { getProducts, resetProductsArray } from "../../../redux/Products/products.actions";
import { getProp, getList, removeProp } from '../../../utils/query';
import { resolveCategory } from '../../../utils/categoryAliases';

const mapState = ({ user, products }) => ({
    currentUser: user.currentUser,
    productsArray: products.productsArray
});

const FILTER_KEYS = ['sizeCat', 'colorCat', 'brandCat', 'priceCat', 'saleCat'];

function Items({ queries, sort, onStatus }) {
    const dispatch = useDispatch();
    const { currentUser, productsArray } = useSelector(mapState);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        let cancelled = false;
        setLoading(true);
        dispatch(resetProductsArray());

        const { category, onSale } = resolveCategory({
            gen: getProp(queries, 'gen'),
            ctgr: getProp(queries, 'ctgr'),
            ctgr2: getProp(queries, 'ctgr2'),
            sub: getProp(queries, 'sub_ctgr1'),
        });
        const colors = getList(queries, 'colorCat');
        const brands = getList(queries, 'brandCat');
        const sizes = getList(queries, 'sizeCat');
        const [min, max] = (getProp(queries, 'priceCat') || '').split(':');

        const filters = {
            category: category ? { operator: "array-contains", value: category } : null,
            gen: getProp(queries, 'gen') ? { operator: "==", value: getProp(queries, 'gen') } : null,
            color: colors.length ? { operator: "in", value: colors } : null,
            brand: brands.length ? { operator: "==", value: brands } : null,
            onSale: (onSale || getProp(queries, 'saleCat')) ? { operator: "==", value: true } : null,
            // one size goes to the database, several are checked in the browser
            size: sizes.length === 1 ? { operator: "==", value: sizes[0] } : null,
            sizes: sizes.length > 1 ? { operator: "any", value: sizes } : null,
            price1: min !== undefined && max !== undefined ? { operator: ">=", value: min } : null,
            price2: min !== undefined && max !== undefined ? { operator: "<=", value: max } : null,
            primaryInGroup: { operator: "==", value: true }
        };

        Promise.resolve(dispatch(getProducts(filters, sort))).finally(() => {
            if (!cancelled) setLoading(false);
        });
        return () => { cancelled = true; };
    }, [dispatch, queries, sort]);

    // tell the toolbar how many products there are
    useEffect(() => {
        if (onStatus) onStatus({ loading, count: productsArray.length });
    }, [loading, productsArray.length, onStatus]);

    // price sorting follows the price the shopper sees: the sale price when there is one
    const shown = useMemo(() => {
        if (sort !== "cresc" && sort !== "desc") return productsArray;
        const price = (p) => (p.onSale && Number(p.sale) > 0 && Number(p.sale) < Number(p.price) ? Number(p.sale) : Number(p.price));
        return [...productsArray].sort((a, b) => (sort === "cresc" ? price(a) - price(b) : price(b) - price(a)));
    }, [productsArray, sort]);

    const clearAll = FILTER_KEYS.reduce((q, key) => removeProp(q, key), queries);
    const hasFilters = FILTER_KEYS.some(key => getProp(queries, key));

    if (loading) {
        return (
            <div className="cx-grid" aria-busy="true">
                {Array.from({ length: 8 }).map((_, i) => <div key={i} className="skeleton cx-skeleton" />)}
            </div>
        );
    }

    if (!productsArray.length) {
        return (
            <div className="cx-empty" role="status">
                <IconSearchOff />
                <h2>{hasFilters ? "Nothing matches these filters" : "Nothing here yet"}</h2>
                <p>{hasFilters ? "Try removing a filter, or widen the price range." : "This section has no products at the moment. Pick another category."}</p>
                {hasFilters && <Link className="btn" to={`/2/products/${clearAll}`}>Clear all filters</Link>}
            </div>
        );
    }

    return (
        <div className="cx-grid">
            {shown.map(item => (
                <ItemCard key={item.id} item={item} currentUser={currentUser}
                    favorite={currentUser?.favorites?.includes(item.id)} />
            ))}
        </div>
    );
}

export default Items;
