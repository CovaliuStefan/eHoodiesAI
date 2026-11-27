import { useEffect, useRef } from "react";
import { useDispatch, useSelector } from "react-redux";
import { handleUpdateCart } from "../../firebase/utils";
import { resetCartArray } from "../../redux/Cart/cart.actions";

// When a guest logs in, the items they put in the cart are added to their account cart.
export default function useMergeGuestCart() {
    const dispatch = useDispatch();
    const currentUser = useSelector(({ user }) => user.currentUser);
    const guestCart = useSelector(({ cart }) => cart.cartItemsArray);
    const merged = useRef(false);

    useEffect(() => {
        if (!currentUser || merged.current || !guestCart.length) return;
        merged.current = true;
        Promise.all(guestCart.map(item => handleUpdateCart(currentUser, item.productId, item.quantity)))
            .catch(() => {})
            .finally(() => dispatch(resetCartArray()));
    }, [currentUser, guestCart, dispatch]);
}
