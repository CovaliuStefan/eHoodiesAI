import React, { useEffect, useState } from "react";
import "./loginPage_css.css";
import { Link, useNavigate } from "react-router-dom";
import { signInWithGoogle, signInUser, resetAllSuccessStates } from '../../redux/User/user.actions';
import { useDispatch, useSelector } from 'react-redux';

const mapState = ({ user }) => ({
    currentUser: user.currentUser,
    signInError: user.signInError
});

function LoginPage() {
    const dispatch = useDispatch();
    const navigate = useNavigate();
    const { currentUser, signInError } = useSelector(mapState);
    const [email, setEmail] = useState('');
    const [password, setPassword] = useState('');
    const [shake, setShake] = useState(false);

    useEffect(() => {
        if (currentUser) {
            resetForm();
            dispatch(resetAllSuccessStates());
            navigate('/');
        }
    }, [currentUser, navigate, dispatch]);

    useEffect(() => {
        if (signInError) {
            setShake(true);
            setTimeout(() => setShake(false), 500);
        }
    }, [signInError]);

    const resetForm = () => {
        setEmail('');
        setPassword('');
    };

    const handleSubmit = e => {
        e.preventDefault();
        dispatch(signInUser({ email, password }));
    };

    const handleGoogleSignIn = () => {
        dispatch(signInWithGoogle());
    };

    return (
        <div className="loginPage">
            <div className="form-container">
                <h2>Log In</h2>

                <form onSubmit={handleSubmit} className={shake ? "shake" : ""}>
                    <label htmlFor="email">Email</label>
                    <input
                        type="email"
                        id="email"
                        name="email"
                        value={email}
                        placeholder="example@gmail.com"
                        onChange={e => setEmail(e.target.value)}
                        required
                    />

                    <label htmlFor="password">Password</label>
                    <input
                        type="password"
                        id="password"
                        name="password"
                        value={password}
                        placeholder="password"
                        onChange={e => setPassword(e.target.value)}
                        required
                    />

                    {signInError && <p className="error-message">{signInError}</p>}

                    <button type="submit">Log In</button>
                </form>

                <div className="socialSignin">
                    <button onClick={handleGoogleSignIn} className="google-btn">
                        Sign in with Google
                    </button>
                </div>

                <div className="links">
                    {/* <Link to="/">Home</Link> | <Link to="/register">Register</Link> | <Link to="/recovery">Reset Password</Link> */}
                    <Link to="/">Home</Link> | <Link to="/register">Register</Link>
                </div>
            </div>
        </div>
    );
}

export default LoginPage;
