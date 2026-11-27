import { useEffect } from "react";
import { useSelector } from "react-redux";
import { useNavigate, useLocation } from "react-router-dom";

// Shows the page only to logged in users. Everyone else goes to /login and is
// sent back to the page they wanted after logging in.
const WithAuth = ({ children }) => {
    const navigate = useNavigate();
    const location = useLocation();
    const currentUser = useSelector(({ user }) => user.currentUser);

    useEffect(() => {
        if (!currentUser) navigate('/login', { replace: true, state: { from: location.pathname } });
    }, [currentUser, navigate, location.pathname]);

    return currentUser ? children : null;
};

export default WithAuth;
