import React, { useEffect, useRef, useState } from "react";
import { IconChevronDown, IconClose } from "./icons";

// A chip that opens a panel. The panel is a native popover: light dismiss, Esc,
// top layer and focus return come from the browser. On phones it becomes a bottom sheet (CSS).
export default function FilterPopover({ id, label, count = 0, children, footer }) {
    const panel = useRef(null);
    const [open, setOpen] = useState(false);

    // keep aria-expanded in sync with the popover state
    useEffect(() => {
        const el = panel.current;
        if (!el) return undefined;
        const onToggle = (e) => setOpen(e.newState === "open");
        el.addEventListener("toggle", onToggle);
        return () => el.removeEventListener("toggle", onToggle);
    }, []);

    return (
        <>
            <button type="button" className={`chip cx-trigger${count ? " is-selected" : ""}`}
                popovertarget={id} aria-expanded={open} aria-controls={id}>
                {label}
                {count > 0 && <span className="cx-count" aria-label={`${count} selected`}>{count}</span>}
                <IconChevronDown className="cx-caret" width="16" height="16" />
            </button>
            <div id={id} ref={panel} popover="auto" role="group" aria-label={label} className="cx-panel">
                <div className="cx-panel-head">
                    <h3>{label}</h3>
                    <button type="button" className="cx-x" popovertarget={id} popovertargetaction="hide" aria-label={`Close ${label}`}>
                        <IconClose />
                    </button>
                </div>
                <div className="cx-panel-body">{children}</div>
                <div className="cx-panel-foot">
                    {footer}
                    <button type="button" className="btn" popovertarget={id} popovertargetaction="hide">Done</button>
                </div>
            </div>
        </>
    );
}
