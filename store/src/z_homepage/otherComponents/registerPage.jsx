import React, { useEffect, useState } from "react";
import "./registerPage_css.css"; // New CSS file for styling
import { Link, useNavigate } from "react-router-dom";
import { signUpUser, signInWithGoogle, resetAllSuccessStates } from '../../redux/User/user.actions';
import { useDispatch, useSelector } from 'react-redux';

const mapState = ({ user }) => ({
    signUpSuccess: user.signUpSuccess,
    signUpError: user.signUpError
});

function RegisterPage() {
    const dispatch = useDispatch();
    const navigate = useNavigate();
    const { signUpSuccess, signUpError } = useSelector(mapState);
    const [displayName, setDisplayName] = useState('');
    const [email, setEmail] = useState('');
    const [password, setPassword] = useState('');
    const [confirmPassword, setConfirmPassword] = useState('');
    const [errors, setErrors] = useState([]);

    useEffect(() => {
        if (signUpSuccess) {
            resetForm();
            dispatch(resetAllSuccessStates());
            navigate('/');
        }
    }, [signUpSuccess, navigate, dispatch]);

    useEffect(() => {
        if (Array.isArray(signUpError) && signUpError.length > 0) {
            setErrors(signUpError);
        }
    }, [signUpError]);

    const resetForm = () => {
        setDisplayName('');
        setEmail('');
        setPassword('');
        setConfirmPassword('');
        setErrors([]);
    };

    const handleSubmit = e => {
        e.preventDefault();
        dispatch(signUpUser({ displayName, email, password, confirmPassword }));
    };

    const handleGoogleSignIn = () => {
        dispatch(signInWithGoogle());
    };

    return (
        <div className="registerPage">
            <div className="form-container">
                <h2>Create an Account</h2>

                {/* Display error messages if any */}
                {errors.length > 0 && (
                    <div className="error-box">
                        {errors.map((error, index) => (
                            <p key={index} className="error-message">{error}</p>
                        ))}
                    </div>
                )}

                <form onSubmit={handleSubmit}>
                    <label htmlFor="displayName">Full Name</label>
                    <input
                        type="text"
                        id="displayName"
                        name="displayName"
                        value={displayName}
                        placeholder="John Doe"
                        onChange={e => setDisplayName(e.target.value)}
                        required
                    />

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
                        placeholder="Enter your password"
                        onChange={e => setPassword(e.target.value)}
                        required
                    />

                    <label htmlFor="confirmPassword">Confirm Password</label>
                    <input
                        type="password"
                        id="confirmPassword"
                        name="confirmPassword"
                        value={confirmPassword}
                        placeholder="Confirm your password"
                        onChange={e => setConfirmPassword(e.target.value)}
                        required
                    />

                    <button type="submit">Sign Up</button>
                </form>

                <div className="socialSignin">
                    <button onClick={handleGoogleSignIn} className="google-btn">
                        Sign up with Google
                    </button>
                </div>

                <div className="links">
                    {/* <Link to="/">Home</Link> | <Link to="/login">Login</Link> | <Link to="/recovery">Reset Password</Link> */}
                    <Link to="/">Home</Link> | <Link to="/login">Login</Link>
                </div>
            </div>
        </div>
    );
}

export default RegisterPage;
