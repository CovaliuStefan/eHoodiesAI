import React, { useCallback, useEffect, useRef, useState } from "react";
import { Link } from "react-router-dom";
import { IconChevron } from "../a_header/icons";

// Horizontal rail on native scroll-snap: trackpad, touch swipe, keyboard, mouse drag and the arrows all work.
// The number of cards per row comes from the rail's own width (container query), not the viewport.
function Carousel({ title, description, href, hrefLabel = "View all", children }) {
    const track = useRef(null);
    const drag = useRef({ active: false, startX: 0, startScroll: 0, moved: false });
    const [canPrev, setCanPrev] = useState(false);
    const [canNext, setCanNext] = useState(true);
    const [dragging, setDragging] = useState(false);

    const update = useCallback(() => {
        const el = track.current;
        if (!el) return;
        setCanPrev(el.scrollLeft > 4);
        setCanNext(el.scrollLeft + el.clientWidth < el.scrollWidth - 4);
    }, []);

    useEffect(() => {
        update();
        const el = track.current;
        if (!el || !("ResizeObserver" in window)) return;
        const ro = new ResizeObserver(update);
        ro.observe(el);
        return () => ro.disconnect();
    }, [update, children]);

    const page = (dir) => {
        const el = track.current;
        if (el) el.scrollBy({ left: dir * el.clientWidth * 0.9, behavior: "smooth" });
    };

    const onPointerDown = (e) => {
        if (e.pointerType !== "mouse" || e.button !== 0) return;
        drag.current = { active: true, startX: e.clientX, startScroll: track.current.scrollLeft, moved: false };
    };
    const onPointerMove = (e) => {
        const d = drag.current;
        if (!d.active) return;
        const dx = e.clientX - d.startX;
        if (!d.moved && Math.abs(dx) > 6) { d.moved = true; setDragging(true); }
        if (d.moved) track.current.scrollLeft = d.startScroll - dx;
    };
    const endDrag = () => { drag.current.active = false; setDragging(false); };
    // a drag must not open the card under the cursor
    const onClickCapture = (e) => {
        if (drag.current.moved) { e.preventDefault(); e.stopPropagation(); drag.current.moved = false; }
    };

    return (
        <section className="container section rail-section" aria-label={title}>
            <div className="section-head">
                <div>
                    <h2 className="section-title">{title}</h2>
                    {description && <p className="section-sub">{description}</p>}
                </div>
                <div className="section-tools">
                    {href && <Link to={href} className="text-link">{hrefLabel}</Link>}
                    <button type="button" className="round-btn" aria-label="Previous" disabled={!canPrev} onClick={() => page(-1)}><IconChevron dir="left" /></button>
                    <button type="button" className="round-btn" aria-label="Next" disabled={!canNext} onClick={() => page(1)}><IconChevron /></button>
                </div>
            </div>
            <div className="rail-wrap">
                <div ref={track} className={dragging ? "rail is-dragging" : "rail"} tabIndex={0} role="group" aria-roledescription="carousel" aria-label={title}
                    onScroll={update}
                    onKeyDown={(e) => { if (e.key === "ArrowRight") page(1); if (e.key === "ArrowLeft") page(-1); }}
                    onPointerDown={onPointerDown} onPointerMove={onPointerMove} onPointerUp={endDrag} onPointerLeave={endDrag} onClickCapture={onClickCapture}>
                    {children}
                </div>
            </div>
        </section>
    );
}

export default Carousel;
