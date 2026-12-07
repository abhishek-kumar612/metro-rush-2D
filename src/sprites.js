import { crew, inventory, powers } from "./catalog.js";
import { icon } from "./icons.js";
export function runnerSvg(equip, phase = 0, front = false) {
  const [, , , base, hat, skin, hair] =
    crew.find((i) => i[0] === equip.runner) || crew[0];
  const coat =
      inventory.outfit.find((x) => x.id === equip.outfit)?.color || base,
    bag =
      inventory.accessory.find((x) => x.id === equip.accessory)?.color ||
      "#c7584e";
  const swing = Math.sin((phase * Math.PI) / 4),
    leg = (x, amount, flip) =>
      `<g transform="translate(${x} ${amount * 6}) rotate(${amount * 13} 0 82)"><path fill="#35374c" d="m-8 75 16 1 2 13-6 13-12-2 4-14z"/><path fill="#55c7b1" d="m-8 96 13 1 2 7 6 3-1 5-22-1-2-5z"/><path fill="#f6e9cb" d="m-12 106 9 2 14-1v5l-23-1z"/><path d="m-2 101 6 1" fill="none"/></g>`;
  const arm = (x, amount, side) =>
    `<g transform="translate(${x} ${amount * 4}) rotate(${amount * 23 * side} 0 54)"><path fill="${coat}" d="m-6 48 10-1 5 17-5 5-9-4-4-10z"/><path fill="${skin}" d="m-4 64 10-1 1 9-4 4-7-1-3-5z"/></g>`;
  const head =
    hair === "puffs" || hair === "braids"
      ? `<g fill="${hat}"><circle cx="31" cy="18" r="12"/><circle cx="61" cy="16" r="13"/><path d="M23 29q-2-22 22-22t22 21l-8 8-6-8-6 6-8-5-7 6z"/>${hair === "braids" ? '<path d="m22 26 4 28 8 2-2-27m24-2 4 28 8-3-6-26"/>' : ""}</g>`
      : `<path fill="${hat}" d="M22 27q-2-21 17-23 21-4 27 16l-3 9-19 5-18-2-12-1q-4-4 8-4z"/><path fill="none" d="M30 22q0-12 10-16m-16 20 37-6"/><path fill="#ede0bb" d="m42 23 15-2 1 4-15 2z"/>`;
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 90 120"><g stroke="#222537" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round">${leg(33, swing, -1)}${leg(55, -swing, 1)}${arm(24, -swing, -1)}${arm(65, swing, 1)}<path fill="${coat}" d="m31 43 11-5 15 2 8 12-3 27-10 4-24-3-2-23z"/><path fill="#424252" d="m28 76 33 1-1 6-32-1z"/><path fill="${skin}" d="m26 20 7-8 23-1 10 13-3 14-11 9-14-2-9-10-4-1-3-8z"/><path fill="#43323c" d="m24 21 10-5 26 1 5 8-3 10-4-6-5 6-4-4-7 6-4-4-6 4-3-9-3 2z"/>${head}${front ? '<path fill="' + skin + '" d="m29 29 9-3 8 2 10-5 8 2-2 12-8 8-12-1-9-7z"/><path d="M41 32h1m12-2h1m-13 6q6 7 13-1" fill="none"/>' : '<path d="m37 40 3 4 11 1 5-5" fill="#513b3a"/>'}<path fill="#46ad9c" d="m32 44 10 4 13-2 5-4-2 9-12 5-15-8z"/>${front ? '<path d="m45 54 1 21m-13-8 6-3m12 1 6 3" fill="none"/>' : `<path fill="#39394a" d="m31 49 6-2 5 11-4 13-6-1 3-13zm22-2 7 2-3 12-4 7-4-3z"/><path fill="${bag}" d="M32 58q0-7 13-8 14-1 15 9l-1 15-8 5-16-2-4-5z"/><path fill="#f1a75b" d="m36 65 18-1 1 8-17 2z"/><path d="m38 58 14-1" fill="none"/>`}</g></svg>`;
}
export const svgUrl = (s) =>
  "data:image/svg+xml;charset=utf-8," + encodeURIComponent(s);
const wrap = (body) =>
  `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 100 120"><g stroke="#292939" stroke-width="3" stroke-linejoin="round" stroke-linecap="round">${body}</g></svg>`;
export function objectSvg(type) {
  if (powers[type] || type === "coin") {
    const p = powers[type],
      c = p?.color || "#ffcd43";
    return wrap(
      `<g transform="translate(0 14)"><circle cx="50" cy="50" r="33" fill="#92612d"/><circle cx="48" cy="47" r="32" fill="${c}"/><circle cx="48" cy="47" r="25" fill="none" stroke="#fff1bf"/><g transform="translate(26 25) scale(1.83)" color="#674324">${icon(p?.icon || "bolt", 24)}</g></g>`,
    );
  }
  if (type === "train" || type === "express")
    return wrap(
      `<path fill="#333341" d="M17 88h66v24l-9 5H25l-8-6z"/><path fill="#ebe0bb" d="M8 101V30Q9 8 30 5h40q20 0 22 24v72l-7 8H17z"/><path fill="${type === "express" ? "#ce5d57" : "#329994"}" d="M9 27q4-15 19-15h46q13 2 17 15v45H9z"/><rect x="20" y="28" width="60" height="32" rx="6" fill="#28384b"/><path stroke="#78b0b7" d="m25 51 13-17m5 20 15-21"/><path d="M50 29v30"/><path fill="#f7c653" d="M9 72h82v9H9z"/><rect x="17" y="85" width="16" height="10" rx="4" fill="#fff4ab"/><rect x="68" y="85" width="16" height="10" rx="4" fill="#fff4ab"/><rect x="34" y="16" width="32" height="7" rx="2" fill="#252e40"/><path d="M38 94h24m-23 5h22"/>`,
    );
  const art = {
    cone: '<path fill="#db743d" d="m14 104 73-1 6 8-3 6H8l-1-7z"/><path fill="#ff8843" d="m20 104 24-78 10-2 25 79z"/><path fill="#fff1c8" d="m35 57 30 1 6 17-42-1z"/>',
    crate:
      '<path fill="#bd8851" d="m12 51 59-9 18 9v59l-60 8-17-8z"/><path fill="#e1b473" d="m12 51 60-8 17 9-62 9z"/><path d="m27 61 1 56m4-47 49 33m-49 5 49-47m-50 3 52-9m-51 55 52-8" fill="none"/>',
    fence:
      '<path fill="#d7b485" d="M14 48h7v69h-7zm63-2h7v71h-7zM7 58l84-3v12L7 71zm0 25 84-3v10L7 95z"/>',
    signal:
      '<path fill="#626574" d="M45 30h10v84H45zM32 112h35v5H32z"/><rect x="33" y="6" width="34" height="63" rx="12" fill="#32424a"/><circle cx="50" cy="23" r="10" fill="#ff6955"/><circle cx="50" cy="49" r="10" fill="#636346"/>',
    gap: '<path fill="#231e2c" d="m9 94 19-10 17 4 16-10 30 11-7 13-21 3-12 9-22-5-22 5z"/><path stroke="#ffa648" d="m10 93 17-8 18 3 16-9 29 11"/>',
    roller:
      '<rect x="7" y="82" width="87" height="27" rx="12" fill="#5e606b"/><path fill="#efae51" d="M14 81V59h26V31h38l6 46 5 9z"/><path fill="#537e86" d="M46 38h26l4 22H46z"/><path d="M13 98h72"/>',
    sign: '<path fill="#676a75" d="M7 18h6v99H7zm80 0h6v99h-6z"/><rect x="3" y="10" width="94" height="37" rx="5" fill="#efaf40"/><path d="m37 25 13 10 14-11m-14 9V15" fill="none" stroke-width="5"/>',
    tunnel:
      '<path fill="#655d77" fill-rule="evenodd" d="M1 118V44Q0 7 47 6q50 0 52 39v73H85V61Q85 43 50 43T15 61v57z"/><path d="M11 37 20 22m64 14-9-15M44 13v18" stroke="#c9ad88"/>',
    barrier:
      '<path fill="#7a7880" d="m18 73 8 1-2 40H12zm56 0 7 1 6 41H75z"/><rect x="5" y="53" width="90" height="34" rx="3" fill="#fff0c3"/><path fill="#eb6d49" d="m7 62 8-8h14L7 79zm19 23 26-30h14L42 85zm37 0 25-30h5v12L78 85z"/>',
  };
  if (type === "works")
    return wrap(
      art.barrier +
        '<circle cx="17" cy="46" r="6" fill="#ffbc4e"/><circle cx="83" cy="46" r="6" fill="#ffbc4e"/>',
    );
  return wrap(art[type] || art.barrier);
}
