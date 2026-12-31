import type { ReactNode } from 'react'

/**
 * Die-cut stickers. Each one stands for something true about the page it is on; see "Stickers" in DESIGN.md.
 * `cut` is the outline: it is drawn three times under the picture, as the shadow, the edge line and the white border.
 */
type Drawing = { box?: string; cut: string; art: ReactNode }

const ink = '#17191c'
const box = (x: number, y: number, w: number, h: number, r = 8) => `M${x + r} ${y}h${w - 2 * r}a${r} ${r} 0 0 1 ${r} ${r}v${h - 2 * r}a${r} ${r} 0 0 1 ${-r} ${r}h${2 * r - w}a${r} ${r} 0 0 1 ${-r} ${-r}v${2 * r - h}a${r} ${r} 0 0 1 ${r} ${-r}Z`
const disc = (x: number, y: number, r: number) => `M${x} ${y - r}a${r} ${r} 0 1 1 -.01 0Z`
const burst = Array.from({ length: 32 }, (_, i) => { const r = i % 2 ? 33 : 38, a = i * Math.PI / 16; return `${i ? 'L' : 'M'}${(60 + r * Math.sin(a)).toFixed(1)} ${(48 - r * Math.cos(a)).toFixed(1)}` }).join('') + 'Z'
const legs = [30, 46, 62, 78].map((at) => `M${at} 14h12v12h-12ZM${at} 94h12v12h-12ZM14 ${at}h12v12h-12ZM94 ${at}h12v12h-12Z`).join('')
const face = <><circle cx="47" cy="56" r="4.5" fill={ink} /><circle cx="73" cy="56" r="4.5" fill={ink} /><path d="M51 67c4 7 14 7 18 0" fill="none" stroke={ink} strokeWidth="4" strokeLinecap="round" /><circle cx="38" cy="66" r="5" fill="#ff9db0" /><circle cx="82" cy="66" r="5" fill="#ff9db0" /></>
const Arrow = ({ x, y, color = '#ff7759' }: { x: number; y: number; color?: string }) => <path d={`M${x} ${y}v16m-6-6 6 7 6-7`} fill="none" stroke={color} strokeWidth="5" strokeLinecap="round" strokeLinejoin="round" />

const drawings = {
  // Home and semiconductors: the thing the work is about.
  wafer: { cut: disc(60, 60, 44), art: <><path d={disc(60, 60, 44)} fill="#aebcf2" /><path d="M46 19v82M74 19v82M32 27v66M88 27v66M60 16v88M19 46h82M19 74h82M27 32h66M27 88h66M16 60h88" stroke="#8c9de0" strokeWidth="2" /><path d="M24 42a40 40 0 0 1 22-22" fill="none" stroke="#fff" strokeWidth="6" strokeLinecap="round" />{face}<path d="M54 105 60 97l6 8Z" fill="#fff" /></> },
  // The main language.
  cpp: { cut: `${box(22, 22, 76, 76, 9)}${legs}`, art: <><path d={legs} fill="#c3cad4" /><path d={box(24, 24, 72, 72, 8)} fill="#2b3038" /><circle cx="35" cy="35" r="4" fill="#ffc92e" /><text x="60" y="71" textAnchor="middle" fontSize="30" fontWeight="800" fill="#fff">C++</text></> },
  // Leuven, Belgium.
  fries: { cut: 'M28 26 40 14h42l12 14-4 28-10 50H40L30 56Z', art: <><path d="M31 26h11l3 40H36ZM44 16h11v48H44ZM57 20h11v44H57ZM70 15h11l-1 50H69ZM83 27l10 2-7 38h-9Z" fill="#ffc92e" /><path d="M44 16h4v48h-4ZM57 20h4v44h-4ZM70 15h4v50h-4Z" fill="#ffe08a" /><path d="M31 54c18 9 40 9 58 0l-10 51H41Z" fill="#d9412a" /><path d="M48 60h9l1 45h-7ZM66 60h8l-5 45h-6Z" fill="#fff" /></> },
  // First place at BCX 2024.
  first: { cut: `${burst}M40 70 34 108l14-7 8 9 4-24 4 24 8-9 14 7-6-38Z`, art: <><path d="m42 72-7 34 13-6 8 8 8-34ZM78 72l7 34-13-6-8 8-8-34Z" fill="#2f6fdb" /><path d={burst} fill="#ffc92e" /><circle cx="60" cy="48" r="25" fill="#fff6d6" /><text x="60" y="57" textAnchor="middle" fontSize="25" fontWeight="800" fill={ink}>1st</text></> },
  // The travel map.
  globe: { cut: `${disc(60, 60, 40)}M14 74 24 60 96 24l12 6-6 12L36 86Z`, art: <><path d={disc(60, 60, 40)} fill="#7cc4ff" /><path d="M38 32c10-8 24-8 28-2s-6 8-4 14-8 8-14 6-4 10-12 8-8-16 2-26ZM72 58c10-6 22-2 24 6s-8 26-16 26-4-12-10-16-6-12 2-16Z" fill="#4cc48d" /><path d="M22 78c22 10 60-6 78-38" fill="none" stroke="#fff" strokeWidth="4" strokeDasharray="2 9" strokeLinecap="round" /><path d="m84 40 22-12-6 25-6-8Z" fill="#fff" stroke={ink} strokeWidth="3" strokeLinejoin="round" /></> },
  // Not found.
  lost: { cut: `${disc(52, 50, 34)}M72 70 98 98`, art: <><path d="m76 76 22 22" stroke="#c0392b" strokeWidth="13" strokeLinecap="round" /><path d={disc(52, 50, 33)} fill="#17191c" /><path d={disc(52, 50, 26)} fill="#d9efff" /><circle cx="43" cy="47" r="4" fill={ink} /><circle cx="61" cy="47" r="4" fill={ink} /><path d="M45 61c4-5 10-5 14 0" fill="none" stroke={ink} strokeWidth="4" strokeLinecap="round" /></> },

  // One per process step, for the album and the articles.
  deposition: { cut: box(20, 14, 80, 92), art: <><path d={box(20, 14, 80, 92)} fill="#eaf2ff" /><path d="M20 78h80v20a8 8 0 0 1-8 8H28a8 8 0 0 1-8-8Z" fill="#8c9de0" /><path d="M20 66h80v12H20Z" fill="#ffc92e" /><path d="M20 56h80v10H20Z" fill="#ff7759" /><g fill="#ff7759"><circle cx="34" cy="28" r="5" /><circle cx="54" cy="40" r="5" /><circle cx="68" cy="25" r="5" /><circle cx="86" cy="39" r="5" /></g></> },
  litho: { cut: box(16, 14, 88, 92), art: <><path d={box(16, 14, 88, 92)} fill="#2a2348" /><path d="M46 22h28l18 66H28Z" fill="#a78bfa" /><path d="M50 22h20l4 16H46Z" fill="#e3d8ff" /><path d="M32 40h18v8H32ZM56 40h8v8h-8ZM70 40h18v8H70Z" fill="#ffc92e" /><path d="M24 88h72v10H24Z" fill="#8c9de0" /><path d="M36 80h12v8H36ZM54 80h12v8H54ZM72 80h12v8H72Z" fill="#ff7759" /></> },
  etch: { cut: box(16, 14, 88, 92), art: <><path d={box(16, 14, 88, 92)} fill="#fff3e2" /><path d="M16 54h24v36h12V54h16v36h12V54h24v44a8 8 0 0 1-8 8H24a8 8 0 0 1-8-8Z" fill="#8c9de0" /><path d="M16 46h24v8H16ZM52 46h16v8H52ZM80 46h24v8H80Z" fill="#ff7759" /><Arrow x={46} y={24} color="#7a5bd6" /><Arrow x={74} y={24} color="#7a5bd6" /></> },
  implant: { cut: box(16, 14, 88, 92), art: <><path d={box(16, 14, 88, 92)} fill="#e6f7ef" /><path d="M16 58h88v40a8 8 0 0 1-8 8H24a8 8 0 0 1-8-8Z" fill="#8c9de0" /><path d="M42 58h36v14a10 10 0 0 1-10 10H52a10 10 0 0 1-10-10Z" fill="#4cc48d" /><g fill="#fff"><circle cx="52" cy="67" r="3.5" /><circle cx="62" cy="73" r="3.5" /><circle cx="70" cy="65" r="3.5" /></g><Arrow x={48} y={26} color="#23905f" /><Arrow x={60} y={34} color="#23905f" /><Arrow x={72} y={26} color="#23905f" /></> },
  'cmp-clean': { cut: `${disc(60, 66, 42)}M54 12h12v30H54Z`, art: <><path d={disc(60, 66, 42)} fill="#3cc3cf" /><path d={disc(60, 66, 30)} fill="none" stroke="#7fdde5" strokeWidth="4" strokeDasharray="22 12" /><path d="M54 12h12v36H54Z" fill="#5d636b" /><path d={disc(60, 62, 19)} fill="#aebcf2" /><path d="M48 56a14 14 0 0 1 10-8" fill="none" stroke="#fff" strokeWidth="4" strokeLinecap="round" /><path d="M90 28c6 8 8 11 8 15a8 8 0 0 1-16 0c0-4 2-7 8-15Z" fill="#fff" /></> },
  inspection: { cut: `${box(14, 18, 66, 66)}${disc(68, 62, 27)}M86 82l18 20`, art: <><path d={box(14, 18, 66, 66)} fill="#aebcf2" /><path d="M36 18v66M58 18v66M14 40h66M14 62h66" stroke="#8c9de0" strokeWidth="3" /><path d="m86 82 18 20" stroke="#17191c" strokeWidth="11" strokeLinecap="round" /><path d={disc(68, 62, 26)} fill="#17191c" /><path d={disc(68, 62, 19)} fill="#fff" /><path d="m61 55 14 14m0-14L61 69" stroke="#d9412a" strokeWidth="6" strokeLinecap="round" /></> },
  packaging: { cut: 'M22 34h76v40h10v20H12V74h10Z', art: <><path d="M12 72h96v12H12Z" fill="#23905f" /><g fill="#c3cad4"><circle cx="24" cy="90" r="6" /><circle cx="42" cy="90" r="6" /><circle cx="60" cy="90" r="6" /><circle cx="78" cy="90" r="6" /><circle cx="96" cy="90" r="6" /></g><path d="M22 34h76v38H22Z" fill="#2b3038" /><path d="M32 43h38v5H32ZM32 54h26v5H32Z" fill="#8b95a5" /><circle cx="86" cy="46" r="4" fill="#ffc92e" /></> },
  test: { cut: `${box(28, 50, 64, 54)}M20 18 48 54h24l28-36Z`, art: <><path d={box(28, 50, 64, 54)} fill="#2b3038" /><path d="m22 20 22 36M44 14l8 42M76 14l-8 42M98 20 76 56" stroke="#dfa200" strokeWidth="6" strokeLinecap="round" /><path d="m44 78 11 11 21-22" fill="none" stroke="#4cc48d" strokeWidth="9" strokeLinecap="round" strokeLinejoin="round" /></> },
  // A name badge, wider than the rest.
  hello: { box: '0 0 164 112', cut: box(12, 12, 140, 84, 11), art: <><path d={box(12, 12, 140, 84, 11)} fill="#d9412a" /><text x="82" y="34" textAnchor="middle" fontSize="16" fontWeight="700" fill="#fff">Hello, my name is</text><path d="M12 42h140v42H12Z" fill="#fff" /><text x="82" y="75" textAnchor="middle" fontSize="32" fontWeight="800" fill={ink}>Kwanho</text></> },
} satisfies Record<string, Drawing>

export type StickerName = keyof typeof drawings
export const isSticker = (name: string): name is StickerName => name in drawings

export function Sticker({ name, className = '' }: { name: StickerName; className?: string }) {
  const { box: view = '0 0 120 120', cut, art } = drawings[name] as Drawing
  return (
    <svg className={`sticker ${className}`} data-sticker={name} viewBox={view} aria-hidden="true" lang="en">
      <path className="sticker-shadow" d={cut} transform="translate(3 5)" />
      <path className="sticker-edge" d={cut} />
      <path className="sticker-cut" d={cut} />
      {art}
    </svg>
  )
}
