import React from "react";

// inline icons, so the catalog doesn't depend on an icon font
const base = { width: 18, height: 18, viewBox: "0 0 24 24", fill: "none", stroke: "currentColor", strokeWidth: 1.8, strokeLinecap: "round", strokeLinejoin: "round", "aria-hidden": true, focusable: "false" };

export const IconChevronDown = (p) => (<svg {...base} {...p}><path d="M6 9l6 6 6-6" /></svg>);
export const IconChevronRight = (p) => (<svg {...base} {...p}><path d="M9 6l6 6-6 6" /></svg>);
export const IconClose = (p) => (<svg {...base} {...p}><path d="M6 6l12 12M18 6L6 18" /></svg>);
export const IconCheck = (p) => (<svg {...base} {...p}><path d="M5 12.5l4.5 4.5L19 7.5" /></svg>);
export const IconSliders = (p) => (<svg {...base} {...p}><path d="M4 7h10M18 7h2M4 17h2M10 17h10" /><circle cx="16" cy="7" r="2" /><circle cx="8" cy="17" r="2" /></svg>);
export const IconSort = (p) => (<svg {...base} {...p}><path d="M7 5v14M7 19l-3-3M7 19l3-3M17 19V5M17 5l-3 3M17 5l3 3" /></svg>);
export const IconHeart = ({ filled, ...p }) => (
    <svg {...base} {...p} fill={filled ? "currentColor" : "none"}><path d="M12 20.5s-7.5-4.6-9.4-9.2C1.4 8.400 3.200 5 6.500 5c2 0 3.600 1.100 4.500 2.600h2C13.900 6.100 15.500 5 17.500 5c3.300 0 5.100 3.400 3.900 6.300-1.900 4.600-9.400 9.200-9.400 9.200z" /></svg>
);
export const IconSearchOff = (p) => (<svg {...base} width="40" height="40" strokeWidth="1.4" {...p}><circle cx="11" cy="11" r="6.500" /><path d="M20 20l-4.200-4.200M8.500 8.500l5 5M13.500 8.500l-5 5" /></svg>);
