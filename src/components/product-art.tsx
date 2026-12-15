import { GLAZES, type GlazeKey, type Shape } from "@/lib/catalog";

const shade = (hex: string, p: number) => {
  const n = parseInt(hex.slice(1), 16);
  const f = (c: number) => Math.max(0, Math.min(255, Math.round(p < 0 ? c * (1 + p) : c + (255 - c) * p)));
  return `rgb(${f(n >> 16)},${f((n >> 8) & 255)},${f(n & 255)})`;
};

const speck = (seed: number, [x, y, w, h]: [number, number, number, number]) => {
  let s = seed;
  const rnd = () => (s = (s * 9301 + 49297) % 233280) / 233280;
  let out = "";
  for (let i = 0; i < 26; i++)
    out += `<circle cx="${(x + rnd() * w).toFixed(1)}" cy="${(y + rnd() * h).toFixed(1)}" r="${(0.6 + rnd() * 1.3).toFixed(1)}" fill="#2b211c" opacity=".22"/>`;
  return out;
};

const hash = (s: string) => [...s].reduce((a, ch) => (a * 31 + ch.charCodeAt(0)) >>> 0, 7);

function artInner(shape: Shape, c: string, seed: number, uid: string) {
  const id = `g-${uid}`, cp = `c-${uid}`, d = shade(c, -0.28), l = shade(c, 0.22);
  const defs = `<defs><linearGradient id="${id}" x1="0" x2="1"><stop offset="0" stop-color="${l}"/><stop offset=".55" stop-color="${c}"/><stop offset="1" stop-color="${d}"/></linearGradient></defs>`;
  const sh = `<ellipse cx="100" cy="172" rx="62" ry="9" fill="#000" opacity=".12"/>`;
  let body = "";
  if (shape === "mug") body = `<path d="M128 84q34 0 34 30t-34 30" fill="none" stroke="${d}" stroke-width="11" stroke-linecap="round"/><clipPath id="${cp}"><path d="M56 70h76v74q0 24-24 24H80q-24 0-24-24z"/></clipPath><path d="M56 70h76v74q0 24-24 24H80q-24 0-24-24z" fill="url(#${id})"/><g clip-path="url(#${cp})">${speck(seed, [56, 70, 76, 98])}<rect x="56" y="142" width="76" height="30" fill="#e8d6bf"/></g><ellipse cx="94" cy="70" rx="38" ry="8" fill="${d}"/><ellipse cx="94" cy="71" rx="33" ry="5.5" fill="#3a2418" opacity=".55"/><path d="M66 84q-3 30 2 52" stroke="#fff" stroke-width="5" stroke-linecap="round" opacity=".28" fill="none"/>`;
  if (shape === "vase") body = `<clipPath id="${cp}"><path d="M86 34h28v22q40 26 40 70 0 44-54 44t-54-44q0-44 40-70z"/></clipPath><path d="M86 34h28v22q40 26 40 70 0 44-54 44t-54-44q0-44 40-70z" fill="url(#${id})"/><g clip-path="url(#${cp})">${speck(seed, [46, 34, 108, 136])}<path d="M40 128q60 22 120 0v50H40z" fill="${d}" opacity=".35"/></g><ellipse cx="100" cy="34" rx="16" ry="4.5" fill="${d}"/><path d="M68 98q-12 26 2 52" stroke="#fff" stroke-width="6" stroke-linecap="round" opacity=".28" fill="none"/>`;
  if (shape === "bowl") body = `<clipPath id="${cp}"><path d="M34 96h132q0 68-66 68T34 96z"/></clipPath><path d="M34 96h132q0 68-66 68T34 96z" fill="url(#${id})"/><g clip-path="url(#${cp})">${speck(seed, [34, 96, 132, 66])}<path d="M30 140q70 20 140 0v40H30z" fill="#e8d6bf"/></g><ellipse cx="100" cy="96" rx="66" ry="15" fill="${d}"/><ellipse cx="100" cy="98" rx="60" ry="11" fill="${l}"/><ellipse cx="104" cy="101" rx="38" ry="6" fill="${c}" opacity=".7"/><path d="M48 112q8 26 30 36" stroke="#fff" stroke-width="5" stroke-linecap="round" opacity=".3" fill="none"/>`;
  if (shape === "plate") body = `<ellipse cx="100" cy="128" rx="84" ry="34" fill="${d}"/><ellipse cx="100" cy="124" rx="84" ry="32" fill="url(#${id})"/><ellipse cx="100" cy="124" rx="58" ry="20" fill="${shade(c, -0.1)}"/><ellipse cx="100" cy="122" rx="54" ry="17" fill="${l}"/>${speck(seed, [40, 106, 120, 34])}<path d="M36 116q14-16 50-22" stroke="#fff" stroke-width="5" stroke-linecap="round" opacity=".35" fill="none"/>`;
  if (shape === "planter") body = `<path d="M100 74q-28-34-10-60 22 20 10 60zM100 76q18-38 48-40-6 30-48 40zM100 78q-30-14-52-4 16 22 52 4z" fill="#6f8f69"/><path d="M100 76q-4-30 6-50" stroke="#4f6b4a" stroke-width="3" fill="none"/><clipPath id="${cp}"><path d="M50 78h100l-14 86H64z"/></clipPath><path d="M50 78h100l-14 86H64z" fill="url(#${id})"/><g clip-path="url(#${cp})">${speck(seed, [50, 78, 100, 86])}</g><rect x="46" y="72" width="108" height="14" rx="5" fill="${d}"/><path d="M64 94l8 60" stroke="#fff" stroke-width="5" stroke-linecap="round" opacity=".28"/>`;
  return defs + sh + body;
}

export function glazeHex(glaze: string) {
  return (GLAZES as Record<string, { hex: string }>)[glaze]?.hex ?? GLAZES.clay.hex;
}

/** Hand-drawn style SVG of a piece. `uid` must be unique on the page so gradient ids don't clash. */
export function ProductArt({
  shape, glaze, slug, uid, className,
}: { shape: string; glaze: GlazeKey | string; slug: string; uid: string; className?: string }) {
  const safeShape = (["mug", "bowl", "vase", "plate", "planter"].includes(shape) ? shape : "mug") as Shape;
  const html = artInner(safeShape, glazeHex(glaze), (hash(slug) % 97) + 3, uid.replace(/[^a-z0-9-]/gi, ""));
  return <svg viewBox="0 0 200 190" aria-hidden="true" className={className} dangerouslySetInnerHTML={{ __html: html }} />;
}

export function tint(glaze: string) {
  return `color-mix(in srgb, ${glazeHex(glaze)} 16%, var(--soft))`;
}
