import React, { useEffect, useRef, useState } from "react";
import { useNavigate } from "react-router-dom";
import { getProp, setProp, removeProp, productsUrl } from "../../../utils/query";
import { IconSort, IconChevronDown } from "./icons";

export const SORTS = [
    { id: "rec", label: "Recommended" },
    { id: "cresc", label: "Price: low to high" },
    { id: "desc", label: "Price: high to low" },
];

// the chosen sort lives in the URL (&sort=cresc), so a link keeps it
export const currentSort = (queries) => (SORTS.some(s => s.id === getProp(queries, "sort")) ? getProp(queries, "sort") : "rec");

export default function SortMenu({ queries }) {
    const navigate = useNavigate();
    const panel = useRef(null);
    const [open, setOpen] = useState(false);
    const selected = currentSort(queries);

    useEffect(() => {
        const el = panel.current;
        if (!el) return undefined;
        const onToggle = (e) => setOpen(e.newState === "open");
        el.addEventListener("toggle", onToggle);
        return () => el.removeEventListener("toggle", onToggle);
    }, []);

    const choose = (id) => {
        navigate(productsUrl(id === "rec" ? removeProp(queries, "sort") : setProp(queries, "sort", id)));
        try { panel.current.hidePopover(); } catch (e) { /* closed */ }
    };

    return (
        <div className="cx-sort">
            <button type="button" className="chip cx-trigger cx-sort-trigger" popovertarget="sort-panel" aria-expanded={open} aria-controls="sort-panel">
                <IconSort width="16" height="16" />
                <span className="cx-sort-label"><span className="cx-muted">Sort:</span> {SORTS.find(s => s.id === selected).label}</span>
                <IconChevronDown className="cx-caret" width="16" height="16" />
            </button>
            <div id="sort-panel" ref={panel} popover="auto" role="group" aria-label="Sort products" className="cx-panel cx-panel--sort">
                <div className="cx-panel-head"><h3>Sort by</h3></div>
                <div className="cx-options cx-options--list" role="radiogroup" aria-label="Sort by">
                    {SORTS.map(s => (
                        <label key={s.id} className="cx-row">
                            <input type="radio" name="sort" checked={selected === s.id} onChange={() => choose(s.id)} />
                            <span className="cx-dot" aria-hidden="true" />
                            <span className="cx-row-label">{s.label}</span>
                        </label>
                    ))}
                </div>
            </div>
        </div>
    );
}
