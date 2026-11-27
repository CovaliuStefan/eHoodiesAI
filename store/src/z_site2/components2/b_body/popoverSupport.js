// Filters and the sort menu use the Popover API. It is available in current browsers,
// older ones get the small polyfill (loaded only when the feature is missing).
if (typeof HTMLElement !== "undefined" && !Object.hasOwn(HTMLElement.prototype, "popover")) {
    import("@oddbird/popover-polyfill");
}

// close every open popover, used when the page changes
export function closePopovers(root = document) {
    root.querySelectorAll("[popover]").forEach((el) => {
        try { el.hidePopover(); } catch (e) { /* already closed */ }
    });
}
