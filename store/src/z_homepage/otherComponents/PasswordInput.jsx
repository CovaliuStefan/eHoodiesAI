import React, { useState } from "react";

// Label, input and a Show/Hide button. The error text is tied to the input with aria-describedby.
function PasswordInput({ id, label, value, onChange, onBlur, autoComplete, placeholder, error, hint }) {
    const [visible, setVisible] = useState(false);
    const describedBy = error ? `${id}-error` : hint ? `${id}-hint` : undefined;
    return (
        <div className="field">
            <label htmlFor={id}>{label}</label>
            <div className="pw">
                <input
                    className="input"
                    type={visible ? "text" : "password"}
                    id={id}
                    name={id}
                    value={value}
                    placeholder={placeholder}
                    autoComplete={autoComplete}
                    onChange={onChange}
                    onBlur={onBlur}
                    aria-invalid={error ? "true" : undefined}
                    aria-describedby={describedBy}
                />
                <button type="button" className="pw__toggle" onClick={() => setVisible(v => !v)}
                    aria-pressed={visible} aria-controls={id}>
                    {visible ? "Hide" : "Show"}
                    <span className="sr-only"> password</span>
                </button>
            </div>
            {error ? <p id={`${id}-error`} className="field__error">{error}</p>
                : hint ? <p id={`${id}-hint`} className="field__hint">{hint}</p> : null}
        </div>
    );
}

export default PasswordInput;
