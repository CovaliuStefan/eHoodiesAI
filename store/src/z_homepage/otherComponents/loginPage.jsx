import React, { useEffect, useState } from "react";
import { Link, useNavigate, useLocation } from "react-router-dom";
import { signInWithGoogle, signInUser, resetAllSuccessStates } from '../../redux/User/user.actions';
import { useDispatch, useSelector } from 'react-redux';
import PasswordInput from "./PasswordInput";
import useMergeGuestCart from "./useMergeGuestCart";
import { AuthLayout, GoogleButton } from "./AuthLayout";

const mapState = ({ user }) => ({
    currentUser: user.currentUser,
    signInError: user.signInError
});

const EMAIL = /^\S+@\S+\.\S+$/;

function LoginPage() {
    const dispatch = useDispatch();
    const navigate = useNavigate();
    const location = useLocation();
    const { currentUser, signInError } = useSelector(mapState);
    const [email, setEmail] = useState('');
    const [password, setPassword] = useState('');
    const [touched, setTouched] = useState({});
    const [loading, setLoading] = useState(false);

    useMergeGuestCart();

    // back to the page the visitor came from (for example the profile), or home
    const goBackTo = (location.state && location.state.from) || '/';

    useEffect(() => {
        if (currentUser) {
            dispatch(resetAllSuccessStates());
            navigate(goBackTo, { replace: true });
        }
    }, [currentUser, navigate, dispatch, goBackTo]);

    // messages show after the visitor left the field (or tried to submit), not on the first keystroke
    const errors = {
        email: !email ? "Enter your email." : !EMAIL.test(email) ? "This doesn't look like an email address." : "",
        password: !password ? "Enter your password." : "",
    };
    const shown = (field) => (touched[field] ? errors[field] : "");
    const touch = (field) => () => setTouched(t => ({ ...t, [field]: true }));

    const handleSubmit = async e => {
        e.preventDefault();
        setTouched({ email: true, password: true });
        if (errors.email || errors.password) return;
        setLoading(true);
        try { await dispatch(signInUser({ email, password })); }
        finally { setLoading(false); }
    };

    const handleGoogleSignIn = async () => {
        setLoading(true);
        try { await dispatch(signInWithGoogle()); }
        finally { setLoading(false); }
    };

    return (
        <AuthLayout
            title="Welcome back"
            subtitle="Log in to see your cart, favorites and orders."
            footer={<>New here? <Link to="/register">Create an account</Link></>}
        >
            <form onSubmit={handleSubmit} className="auth__form" noValidate aria-busy={loading}>
                {signInError && <p className="auth__alert" role="alert">{signInError}</p>}

                <div className="field">
                    <label htmlFor="email">Email</label>
                    <input
                        className="input"
                        type="email"
                        id="email"
                        name="email"
                        value={email}
                        placeholder="you@example.com"
                        autoComplete="email"
                        onChange={e => setEmail(e.target.value)}
                        onBlur={touch("email")}
                        aria-invalid={shown("email") ? "true" : undefined}
                        aria-describedby={shown("email") ? "email-error" : undefined}
                    />
                    {shown("email") && <p id="email-error" className="field__error">{shown("email")}</p>}
                </div>

                <PasswordInput id="password" label="Password" value={password}
                    placeholder="Your password" autoComplete="current-password"
                    onChange={e => setPassword(e.target.value)} onBlur={touch("password")}
                    error={shown("password")} />

                <button type="submit" disabled={loading} aria-busy={loading} className="btn btn--lg btn--block">
                    {loading ? "Logging in" : "Log in"}
                </button>
            </form>

            <div className="auth__or">or</div>
            <GoogleButton onClick={handleGoogleSignIn} disabled={loading} />
        </AuthLayout>
    );
}

export default LoginPage;
