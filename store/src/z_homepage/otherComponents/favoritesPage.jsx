import React, { useEffect } from "react";
import { Link } from "react-router-dom";
import { useSelector, useDispatch } from 'react-redux';
import { getProducts, resetProductsArray } from "../../redux/Products/products.actions";
import ItemCard from "../../z_site2/components2/b_body/itemCard";
import { IconHeart } from "./icons";
import "./pages.css";
import "./account.css";

const mapState = ({ user, products }) => ({
    currentUser: user.currentUser,
    productsArray: products.productsArray
});

function FavoritesPage() {
    const dispatch = useDispatch();
    const { currentUser, productsArray } = useSelector(mapState);

    useEffect(() => {
        dispatch(resetProductsArray());
        if (currentUser?.favorites) {
            const filters = {
                "id": currentUser.favorites.length
                    ? { "operator": "in", "value": currentUser.favorites }
                    : { "operator": "in", "value": ["0"] }
            };
            currentUser.favorites.length && dispatch(getProducts(filters));
        }
    }, [dispatch, currentUser]);

    return (
        <main className="container page">
            <header className="page__head">
                <h1 className="page__title">My favorites</h1>
                {productsArray.length > 0 && <p className="eyebrow">{productsArray.length} saved</p>}
            </header>

            {productsArray.length ? (
                <div className="favorites">
                    {productsArray.map((item) => (
                        <ItemCard key={item.id} item={item} currentUser={currentUser} favorite={currentUser?.favorites.includes(item.id)} />
                    ))}
                </div>
            ) : (
                <div className="empty">
                    <div className="empty__icon"><IconHeart /></div>
                    <p className="empty__title">No favorites yet</p>
                    <p className="empty__text">Tap the heart on a product to save it here.</p>
                    <Link className="btn" to="/2/products/gen=man&ctgr=imbracaminte">Browse the shop</Link>
                </div>
            )}
        </main>
    );
}

export default FavoritesPage;
