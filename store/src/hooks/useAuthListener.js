import { useEffect } from "react";
import { useDispatch } from "react-redux";
import { onSnapshot } from "firebase/firestore";
import { auth, handleUserProfile } from "../firebase/utils";
import { setCurrentUser } from "../redux/User/user.actions";

// Keeps the Redux user in sync with Firebase: on sign in it loads the profile document
// and follows it live (cart and favorites change from other tabs too).
export default function useAuthListener() {
    const dispatch = useDispatch();

    useEffect(() => {
        let unsubscribeProfile = null;

        const unsubscribeAuth = auth.onAuthStateChanged(async (userAuth) => {
            // stop following the previous user's document before switching
            if (unsubscribeProfile) { unsubscribeProfile(); unsubscribeProfile = null; }

            if (!userAuth) {
                dispatch(setCurrentUser(null));
                return;
            }
            const profileRef = await handleUserProfile(userAuth);
            unsubscribeProfile = onSnapshot(profileRef, (snapshot) => {
                dispatch(setCurrentUser({ ...snapshot.data() }));
            });
        });

        return () => {
            if (unsubscribeProfile) unsubscribeProfile();
            unsubscribeAuth();
        };
    }, [dispatch]);
}
