import React from "react";

// inline icons, so nothing depends on an icon font loading
const base = { width: 22, height: 22, viewBox: "0 0 24 24", fill: "none", stroke: "currentColor", strokeWidth: 1.7, strokeLinecap: "round", strokeLinejoin: "round", "aria-hidden": true, focusable: "false" };

export const IconUser = (p) => (<svg {...base} {...p}><circle cx="12" cy="8" r="4" /><path d="M4 21c0-4.4 3.6-7 8-7s8 2.6 8 7" /></svg>);
export const IconHeart = ({ filled, ...p }) => (<svg {...base} {...p} fill={filled ? "currentColor" : "none"}><path d="M12 20.5s-7.500-4.600-9.500-9.300C1.200 8.300 3 5 6.400 5c2 0 3.700 1.100 4.600 2.700h2C14 6.100 15.700 5 17.600 5 21 5 22.800 8.300 21.500 11.200 19.500 15.900 12 20.500 12 20.500z" /></svg>);
export const IconCart = (p) => (<svg {...base} {...p}><path d="M3 4h2.200l2.100 11h10.400l2-8H6.200" /><circle cx="9" cy="20" r="1.300" /><circle cx="17" cy="20" r="1.300" /></svg>);
export const IconMenu = (p) => (<svg {...base} {...p}><path d="M4 7h16M4 12h16M4 17h10" /></svg>);
export const IconSearch = (p) => (<svg {...base} width="18" height="18" {...p}><circle cx="11" cy="11" r="6.500" /><path d="M20 20l-4.200-4.200" /></svg>);
export const IconClose = (p) => (<svg {...base} {...p}><path d="M6 6l12 12M18 6L6 18" /></svg>);
export const IconArrow = (p) => (<svg {...base} width="18" height="18" {...p}><path d="M5 12h14M13 6l6 6-6 6" /></svg>);
export const IconChevron = ({ dir = "right", ...p }) => (<svg {...base} width="20" height="20" {...p}><path d={dir === "left" ? "M15 5l-7 7 7 7" : "M9 5l7 7-7 7"} /></svg>);
