import React, { useEffect } from "react";
import { Link } from "react-router-dom";
import { useSelector, useDispatch } from 'react-redux';
import { getProducts, resetProductsArray } from "../../redux/Products/products.actions";
import ItemCard from "../../z_site2/components2/b_body/itemCard";
import "./favoritesPage_css.css";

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
        <div className="favoritesPage">
            <h1>My Favorites</h1>

            {productsArray.length ? (
                <div className="favoritesGrid">
                    {productsArray.map((item, index) => (
                        <ItemCard key={index} item={item} currentUser={currentUser} favorite={currentUser?.favorites.includes(item.id)} />
                    ))}
                </div>
            ) : (
                <p className="noFavorites">No Favorite Items!</p>
            )}

            <Link to="/" className="homeLink">Back to Home</Link>
        </div>
    );
}

export default FavoritesPage;
