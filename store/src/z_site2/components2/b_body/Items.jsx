import React, { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import ItemCard from "./itemCard";
import "./items_css.css";
import { useSelector, useDispatch } from 'react-redux';
import { getProducts, resetProductsArray } from "../../../redux/Products/products.actions";
import { getProp, getList, removeProp } from '../../../utils/query';

const mapState = ({ user, products }) => ({
    currentUser: user.currentUser,
    productsArray: products.productsArray
});

const FILTER_KEYS = ['sizeCat', 'colorCat', 'brandCat', 'priceCat', 'saleCat'];

function Items({ queries, sort }) {
    const dispatch = useDispatch();
    const { currentUser, productsArray } = useSelector(mapState);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        let cancelled = false;
        setLoading(true);
        dispatch(resetProductsArray());

        const category = getProp(queries, 'sub_ctgr1') || getProp(queries, 'ctgr2') || getProp(queries, 'ctgr');
        const colors = getList(queries, 'colorCat');
        const brands = getList(queries, 'brandCat');
        const sizes = getList(queries, 'sizeCat');
        const [min, max] = (getProp(queries, 'priceCat') || '').split(':');

        const filters = {
            category: category ? { operator: "array-contains", value: category } : null,
            gen: getProp(queries, 'gen') ? { operator: "==", value: getProp(queries, 'gen') } : null,
            color: colors.length ? { operator: "in", value: colors } : null,
            brand: brands.length ? { operator: "==", value: brands } : null,
            onSale: getProp(queries, 'saleCat') ? { operator: "==", value: true } : null,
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

    const clearAll = FILTER_KEYS.reduce((q, key) => removeProp(q, key), queries);
    const hasFilters = FILTER_KEYS.some(key => getProp(queries, key));

    if (loading) {
        return (
            <div className="Items">
                {Array.from({ length: 6 }).map((_, i) => <div key={i} className="itemSkeleton" />)}
            </div>
        );
    }

    if (!productsArray.length) {
        return (
            <div className="emptyResults">
                <p className="emptyTitle">No products match these filters</p>
                <p>Try removing a filter or choosing another category.</p>
                {hasFilters && <Link className="emptyReset" to={`/2/products/${clearAll}`}>Clear all filters</Link>}
            </div>
        );
    }

    return (
        <>
            <p className="resultCount">{productsArray.length} product{productsArray.length === 1 ? '' : 's'}</p>
            <div className="Items">
                {productsArray.map(item => (
                    <ItemCard className="Card" key={item.id} item={item} currentUser={currentUser}
                        favorite={currentUser?.favorites?.includes(item.id)} />
                ))}
            </div>
        </>
    );
}

export default Items;
