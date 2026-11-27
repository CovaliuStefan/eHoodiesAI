import React, { useEffect, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { signUpUser, signInWithGoogle, resetAllSuccessStates } from '../../redux/User/user.actions';
import { useDispatch, useSelector } from 'react-redux';
import PasswordInput from "./PasswordInput";
import useMergeGuestCart from "./useMergeGuestCart";
import { AuthLayout, GoogleButton } from "./AuthLayout";

const mapState = ({ user }) => ({
    signUpSuccess: user.signUpSuccess,
    signUpError: user.signUpError
});

const EMAIL = /^\S+@\S+\.\S+$/;

function RegisterPage() {
    const dispatch = useDispatch();
    const navigate = useNavigate();
    const { signUpSuccess, signUpError } = useSelector(mapState);
    const [displayName, setDisplayName] = useState('');
    const [email, setEmail] = useState('');
    const [password, setPassword] = useState('');
    const [confirmPassword, setConfirmPassword] = useState('');
    const [touched, setTouched] = useState({});
    const [loading, setLoading] = useState(false);

    useMergeGuestCart();

    // forget errors left from an earlier visit
    useEffect(() => { dispatch(resetAllSuccessStates()); }, [dispatch]);

    useEffect(() => {
        if (signUpSuccess) {
            dispatch(resetAllSuccessStates());
            navigate('/', { replace: true });
        }
    }, [signUpSuccess, navigate, dispatch]);

    const errors = {
        displayName: !displayName.trim() ? "Enter your name." : "",
        email: !email ? "Enter your email." : !EMAIL.test(email) ? "This doesn't look like an email address." : "",
        password: password.length < 6 ? "Use at least 6 characters." : "",
        confirmPassword: confirmPassword !== password ? "The passwords don't match." : "",
    };
    const shown = (field) => (touched[field] ? errors[field] : "");
    const touch = (field) => () => setTouched(t => ({ ...t, [field]: true }));
    const serverErrors = Array.isArray(signUpError) ? signUpError : [];

    const handleSubmit = async e => {
        e.preventDefault();
        setTouched({ displayName: true, email: true, password: true, confirmPassword: true });
        if (Object.values(errors).some(Boolean)) return;
        setLoading(true);
        try { await dispatch(signUpUser({ displayName: displayName.trim(), email, password, confirmPassword })); }
        finally { setLoading(false); }
    };

    const handleGoogleSignIn = async () => {
        setLoading(true);
        try { await dispatch(signInWithGoogle()); }
        finally { setLoading(false); }
    };

    return (
        <AuthLayout
            title="Create your account"
            subtitle="Save your favorites, keep your cart and follow your orders."
            footer={<>Already have an account? <Link to="/login">Log in</Link></>}
        >
            <form onSubmit={handleSubmit} className="auth__form" noValidate aria-busy={loading}>
                {serverErrors.length > 0 && (
                    <div className="auth__alert" role="alert">
                        {serverErrors.map((error, index) => <p key={index}>{error}</p>)}
                    </div>
                )}

                <div className="field">
                    <label htmlFor="displayName">Full name</label>
                    <input className="input" type="text" id="displayName" name="displayName" value={displayName}
                        placeholder="John Doe" autoComplete="name"
                        onChange={e => setDisplayName(e.target.value)} onBlur={touch("displayName")}
                        aria-invalid={shown("displayName") ? "true" : undefined}
                        aria-describedby={shown("displayName") ? "displayName-error" : undefined} />
                    {shown("displayName") && <p id="displayName-error" className="field__error">{shown("displayName")}</p>}
                </div>

                <div className="field">
                    <label htmlFor="email">Email</label>
                    <input className="input" type="email" id="email" name="email" value={email}
                        placeholder="you@example.com" autoComplete="email"
                        onChange={e => setEmail(e.target.value)} onBlur={touch("email")}
                        aria-invalid={shown("email") ? "true" : undefined}
                        aria-describedby={shown("email") ? "email-error" : undefined} />
                    {shown("email") && <p id="email-error" className="field__error">{shown("email")}</p>}
                </div>

                <PasswordInput id="password" label="Password" value={password}
                    placeholder="At least 6 characters" autoComplete="new-password"
                    onChange={e => setPassword(e.target.value)} onBlur={touch("password")}
                    error={shown("password")} hint="At least 6 characters." />

                <PasswordInput id="confirmPassword" label="Confirm password" value={confirmPassword}
                    placeholder="Repeat the password" autoComplete="new-password"
                    onChange={e => setConfirmPassword(e.target.value)} onBlur={touch("confirmPassword")}
                    error={shown("confirmPassword")} />

                <button type="submit" disabled={loading} aria-busy={loading} className="btn btn--lg btn--block">
                    {loading ? "Creating account" : "Sign up"}
                </button>
            </form>

            <div className="auth__or">or</div>
            <GoogleButton onClick={handleGoogleSignIn} disabled={loading} />
        </AuthLayout>
    );
}

export default RegisterPage;
