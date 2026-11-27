import React from "react";
import "./components.css";

// A crash in one component shows a message instead of a blank page.
class ErrorBoundary extends React.Component {
    constructor(props) {
        super(props);
        this.state = { failed: false };
    }

    static getDerivedStateFromError() {
        return { failed: true };
    }

    componentDidCatch(error, info) {
        console.error('UI error:', error, info.componentStack);
    }

    render() {
        if (!this.state.failed) return this.props.children;
        return (
            <div role="alert" className="notice">
                <h1 className="notice__title">Something went wrong</h1>
                <p className="notice__text">The page hit an unexpected error. Reloading usually fixes it.</p>
                <button type="button" className="btn" onClick={() => window.location.assign('/')}>Back to the shop</button>
            </div>
        );
    }
}

export default ErrorBoundary;
