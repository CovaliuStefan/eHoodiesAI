import React, { useEffect, useRef } from "react";
import "./pages.css";

// A confirmation in a native <dialog>: focus is trapped and returned by the browser,
// Esc and a click on the backdrop cancel it.
function ConfirmDialog({ open, title, message, confirmLabel = "Confirm", cancelLabel = "Cancel", danger = false, onConfirm, onCancel }) {
    const ref = useRef(null);

    useEffect(() => {
        const dialog = ref.current;
        if (!dialog || typeof dialog.showModal !== "function") return;
        if (open && !dialog.open) dialog.showModal();
        if (!open && dialog.open) dialog.close();
    }, [open]);

    return (
        <dialog
            ref={ref}
            className="dialog"
            aria-labelledby="confirm-title"
            onCancel={(e) => { e.preventDefault(); onCancel(); }}
            onClick={(e) => { if (e.target === ref.current) onCancel(); }}
        >
            <div className="dialog__box">
                <h2 id="confirm-title" className="dialog__title">{title}</h2>
                {message && <p className="dialog__text">{message}</p>}
                <div className="dialog__actions">
                    <button type="button" className="btn btn--ghost" onClick={onCancel} autoFocus>{cancelLabel}</button>
                    <button type="button" className={danger ? "btn btn--danger" : "btn"} onClick={onConfirm}>{confirmLabel}</button>
                </div>
            </div>
        </dialog>
    );
}

export default ConfirmDialog;
