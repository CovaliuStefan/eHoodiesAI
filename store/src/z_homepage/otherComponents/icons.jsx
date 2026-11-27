import React from "react";

// small inline icons (stroke follows the text color), no icon font needed
const base = { viewBox: "0 0 24 24", fill: "none", stroke: "currentColor", strokeWidth: 1.8, strokeLinecap: "round", strokeLinejoin: "round", "aria-hidden": true, focusable: "false" };

export const IconChevronLeft = (p) => (<svg {...base} {...p}><path d="M15 5l-7 7 7 7" /></svg>);
export const IconBag = (p) => (<svg {...base} {...p}><path d="M5 8h14l-1 12H6L5 8z" /><path d="M9 8V6a3 3 0 016 0v2" /></svg>);
export const IconHeart = (p) => (<svg {...base} {...p}><path d="M12 20s-7-4.3-9-9c-1.1-3 .6-6 3.6-6 1.9 0 3.5 1 4.4 2.6h2C13.900 6 15.500 5 17.400 5 20.400 5 22.100 8 21 11c-2 4.700-9 9-9 9z" /></svg>);
export const IconPackage = (p) => (<svg {...base} {...p}><path d="M3 7.500L12 3l9 4.500v9L12 21l-9-4.500v-9z" /><path d="M3 7.500L12 12l9-4.500M12 12v9" /></svg>);
export const IconCheck = (p) => (<svg {...base} strokeWidth="2.4" {...p}><path d="M5 12.500l4.500 4.500L19 7.500" /></svg>);
export const IconAlert = (p) => (<svg {...base} strokeWidth="2.2" {...p}><path d="M12 7v6M12 17h.01" /></svg>);
export const IconClose = (p) => (<svg {...base} strokeWidth="2.2" {...p}><path d="M6 6l12 12M18 6L6 18" /></svg>);
export const IconSpinner = (p) => (<svg {...base} strokeWidth="2.4" {...p}><path d="M12 3a9 9 0 109 9" /></svg>);
export const IconEye = (p) => (<svg {...base} {...p}><path d="M2 12s3.500-7 10-7 10 7 10 7-3.500 7-10 7S2 12 2 12z" /><circle cx="12" cy="12" r="3" /></svg>);
export const IconEyeOff = (p) => (<svg {...base} {...p}><path d="M3 3l18 18M10.600 6.100A9.700 9.700 0 0112 6c6.500 0 10 6 10 6a17 17 0 01-3.200 3.800M6.600 7.700C3.800 9.500 2 12 2 12s3.500 6 10 6c1.500 0 2.800-.3 4-.8" /><path d="M9.900 9.900a3 3 0 004.200 4.200" /></svg>);
export const IconGoogle = (p) => (
    <svg viewBox="0 0 24 24" aria-hidden="true" focusable="false" {...p}>
        <path fill="#4285F4" d="M23.500 12.300c0-.8-.1-1.600-.2-2.300H12v4.500h6.500a5.600 5.600 0 01-2.400 3.600v3h3.900c2.300-2.100 3.500-5.200 3.500-8.800z" />
        <path fill="#34A853" d="M12 24c3.200 0 6-1.100 8-2.900l-3.900-3c-1.100.7-2.500 1.200-4.100 1.200-3.100 0-5.800-2.100-6.700-5H1.300v3.100A12 12 0 0012 24z" />
        <path fill="#FBBC05" d="M5.300 14.300a7.200 7.200 0 010-4.600V6.600H1.300a12 12 0 000 10.800l4-3.100z" />
        <path fill="#EA4335" d="M12 4.800c1.800 0 3.300.6 4.600 1.800l3.400-3.400A12 12 0 001.300 6.600l4 3.100c.9-2.900 3.600-4.900 6.700-4.900z" />
    </svg>
);
