import { auth, GoogleProvider, handleUserProfile } from "../../firebase/utils";
import userTypes from "./user.types";
import {signInWithPopup, signOut, createUserWithEmailAndPassword, signInWithEmailAndPassword } from 'firebase/auth'

export const setCurrentUser = user =>({
    type: userTypes.SET_CURRENT_USER,
    payload: user
});

export const logOut = () =>{
    signOut(auth)
};

export const resetAllSuccessStates = () =>({
    type: userTypes.RESET_ALL_SUCCESS_STATES
});

export const signInUser = ({ email, password }) => async dispatch => {
    try {
        await signInWithEmailAndPassword(auth, email, password);
        dispatch({
            type: userTypes.SIGN_IN_SUCCESS,
            payload: true
        });
    } catch (err) {
        dispatch({
            type: userTypes.SIGN_IN_FAILURE,
            payload: "Email or password is incorrect"
        });
    }
};


export const signUpUser = ({displayName ,email, password, confirmPassword}) => async dispatch => {
    if(password !== confirmPassword){
        dispatch({
            type: userTypes.SIGN_UP_ERROR,
            payload: ["Passwords don't match."]
        });
        return;
    }
    try {
        const {user} = await createUserWithEmailAndPassword(auth, email, password)
        await handleUserProfile(user, {displayName})
        dispatch({
            type: userTypes.SIGN_UP_SUCCESS,
            payload: true
        });
    } catch (err) {
        const messages = {
            'auth/email-already-in-use': 'An account with this email already exists.',
            'auth/weak-password': 'The password must have at least 6 characters.',
            'auth/invalid-email': 'This email address is not valid.',
        };
        dispatch({
            type: userTypes.SIGN_UP_ERROR,
            payload: [messages[err.code] || 'Could not create the account. Please try again.']
        });
    }
};

export const signInWithGoogle = () => async dispatch => {
    try {
        await signInWithPopup(auth, GoogleProvider);
        dispatch({
            type: userTypes.SIGN_IN_SUCCESS,
            payload: true
        });
    } catch (err) {
        // closing the popup is not an error worth showing
        if (err.code === 'auth/popup-closed-by-user' || err.code === 'auth/cancelled-popup-request') return;
        dispatch({
            type: userTypes.SIGN_IN_FAILURE,
            payload: err.code === 'auth/unauthorized-domain'
                ? "Google login is not enabled for this domain yet."
                : "Google sign in failed. Please try again."
        });
    }
};
