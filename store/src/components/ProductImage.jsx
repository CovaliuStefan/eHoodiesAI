import React from "react";

// Real photo when the product has one, otherwise a drawn placeholder:
// a silhouette of the garment in the product color (or an emoji for accessories).

export function resolveImage(path) {
    if (!path) return null;
    try { return require(`../z_site2/data2${path}`); }
    catch (e) { return null; }
}

const SHAPES = {
    hoodie: [
        "M140 120 L100 140 L50 330 L90 345 L125 250 L125 430 L275 430 L275 250 L310 345 L350 330 L300 140 L260 120 Q200 175 140 120Z",
        "M148 122 Q200 30 252 122 Q200 178 148 122Z",
        "M160 330 H240 L252 395 H148Z",
    ],
    jacket: [
        "M145 100 L95 125 L55 400 L100 410 L130 230 L130 430 L270 430 L270 230 L300 410 L345 400 L305 125 L255 100 L200 150Z",
        "M200 150 V430",
    ],
    tee: [
        "M150 100 L90 130 L60 210 L105 230 L125 200 L125 420 L275 420 L275 200 L295 230 L340 210 L310 130 L250 100 Q200 140 150 100Z",
    ],
    shirt: [
        "M150 95 L95 125 L60 380 L105 390 L130 230 L130 430 L270 430 L270 230 L295 390 L340 380 L305 125 L250 95 L200 160Z",
        "M150 95 L200 160 L170 175 L140 110Z",
        "M250 95 L200 160 L230 175 L260 110Z",
    ],
    pants: [
        "M135 70 L265 70 L292 440 L222 440 L200 190 L178 440 L108 440Z",
        "M135 70 H265 V100 H135Z",
    ],
    sneaker: [
        "M58 352 L58 292 Q58 280 74 278 L128 270 Q150 266 166 250 L186 226 Q200 214 218 224 L252 248 Q282 268 316 276 Q352 284 354 322 L354 352Z",
        "M50 352 H362 V376 Q362 390 346 390 H66 Q50 390 50 376Z",
        "~M190 232 L226 262 M206 224 L242 254 M170 246 L204 274",
        "~M58 300 Q100 288 140 274",
        "~M298 282 Q330 292 340 322",
    ],
    boot: [
        "M84 120 H196 L204 252 Q226 262 256 274 Q330 288 352 316 Q358 326 358 340 V356 H66 L78 120Z",
        "M58 356 H366 V380 Q366 394 350 394 H74 Q58 394 58 380Z",
        "~M84 150 H198 M82 190 H200",
        "~M204 262 Q250 270 300 290",
    ],
};

const EMOJI = {
    curele: "🎀", "sepci si cacioli": "🧢", "genti si rucsacuri": "👜", "ceasuri si bijuterii": "⌚",
    "fulare si esarfe": "🧣", portofele: "👛", manusi: "🧤", "cravate si accesorii": "👔", ochelari: "🕶️",
};

function shapeFor(category = []) {
    const [top, group = ""] = category;
    const g = group.replace(/ (femei|copii)$/, "");
    if (top === "incaltaminte") return g.includes("bocanci") ? "boot" : "sneaker";
    if (top === "accesorii") return null;
    if (g === "sweat") return "hoodie";
    if (g === "geci" || g === "paltoane" || g === "costume") return "jacket";
    if (g === "camasi") return "shirt";
    if (g === "jeans" || g === "pantaloni") return "pants";
    return "tee";
}

function shade(hex, amount) {
    const n = parseInt(hex, 16);
    const ch = (v) => Math.max(0, Math.min(255, v + amount));
    const r = ch(n >> 16), g = ch((n >> 8) & 255), b = ch(n & 255);
    return `rgb(${r},${g},${b})`;
}

export function Placeholder({ item, className = "", alt = "" }) {
    const category = (item && item.category) || [];
    const color = ((item && item.color) || "808080").replace("#", "");
    const shape = shapeFor(category);
    const fill = shade(color, 0);
    const n = parseInt(color, 16);
    const dark = ((n >> 16) + ((n >> 8) & 255) + (n & 255)) / 3 < 70;
    // outline darker than the fill, but lighter for black items so the details stay visible
    const edge = dark ? shade(color, 95) : shade(color, color.toUpperCase() === "FFFFFF" ? -70 : -55);
    const uid = `${(item && (item.id || item.groupId)) || "x"}`.replace(/[^a-zA-Z0-9_-]/g, "");
    const clipId = `ph-clip-${uid}`;
    const shineId = `ph-shine-${uid}`;
    const emoji = EMOJI[category[1]] || "🛍️";
    const paths = shape ? SHAPES[shape] : [];

    return (
        <svg className={`productPlaceholder ${className}`} viewBox="0 0 400 500" role="img" aria-label={alt}
            preserveAspectRatio="xMidYMid slice" xmlns="http://www.w3.org/2000/svg">
            {/* the ground and the label follow the theme tokens, the garment keeps the product color */}
            <rect width="400" height="500" style={{ fill: "var(--surface-2)" }} />
            {shape ? (
                <>
                    <defs>
                        <clipPath id={clipId}><path d={paths[0]} /></clipPath>
                        <linearGradient id={shineId} x1="0" y1="0" x2="1" y2="0">
                            <stop offset="0" stopColor="#fff" stopOpacity=".22" />
                            <stop offset=".45" stopColor="#fff" stopOpacity="0" />
                            <stop offset="1" stopColor="#000" stopOpacity=".16" />
                        </linearGradient>
                    </defs>
                    <ellipse cx="200" cy="436" rx="128" ry="12" style={{ fill: "var(--ink)", opacity: 0.09 }} />
                    <g transform="translate(24 8) scale(0.88)" fill={fill} stroke={edge} strokeWidth="3" strokeLinejoin="round" strokeLinecap="round">
                        {paths.map((d, i) => d.startsWith("~")
                            ? <path key={i} d={d.slice(1)} fill="none" stroke={edge} strokeWidth="4" />
                            : <path key={i} d={d} fill={i === 0 ? fill : shade(color, -25)} />
                        )}
                        <g clipPath={`url(#${clipId})`} stroke="none">
                            <rect x="0" y="0" width="400" height="500" fill={`url(#${shineId})`} />
                        </g>
                    </g>
                </>
            ) : (
                <text x="200" y="285" fontSize="150" textAnchor="middle">{emoji}</text>
            )}
        </svg>
    );
}

function ProductImage({ item, path, alt = "", className = "", ...rest }) {
    const src = resolveImage(path);
    if (src) return <img className={className} src={src} alt={alt} {...rest} />;
    return <Placeholder item={item} className={className} alt={alt} />;
}

export default ProductImage;
