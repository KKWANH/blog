import type { ReactNode } from 'react'

/** Diagrams for the process articles: ```drawing <name>``` in a note. Flat shapes in the stickers' colours, labels beside them. */
const Label = ({ x, y, children, end = false, middle = false }: { x: number; y: number; children: ReactNode; end?: boolean; middle?: boolean }) => <text x={x} y={y} textAnchor={end ? 'end' : middle ? 'middle' : 'start'}>{children}</text>
const Down = ({ x, y, color }: { x: number; y: number; color: string }) => <path d={`M${x} ${y}v22m-6-7 6 8 6-8`} fill="none" stroke={color} strokeWidth="3.5" strokeLinecap="round" strokeLinejoin="round" />

const drawings: Record<string, { view: string; label: string; caption: string; art: ReactNode }> = {
  wafer: {
    view: '0 0 720 210', label: '잉곳을 끌어올려 썰고, 갈고, 닦아 웨이퍼를 만드는 네 장면', caption: '녹인 실리콘에서 기둥을 끌어올리고, 얇게 썰어, 거울처럼 닦습니다. 크기와 비율은 실제와 다릅니다.',
    art: <>
      <path d="M36 104h108v40a18 18 0 0 1-18 18H54a18 18 0 0 1-18-18Z" fill="#c3cad4" /><path d="M46 112h88v30a12 12 0 0 1-12 12H58a12 12 0 0 1-12-12Z" fill="#ff7759" />
      <path d="M86 20h8v24h-8Z" fill="#5d636b" /><path d="M90 40 114 62v50H66V62Z" fill="#8c9de0" /><path d="M74 66v42" stroke="#c6d0f7" strokeWidth="5" strokeLinecap="round" />
      <path d="M226 78h112v56H226Z" fill="#8c9de0" /><ellipse cx="226" cy="106" rx="13" ry="28" fill="#c6d0f7" /><ellipse cx="338" cy="106" rx="13" ry="28" fill="#8c9de0" />
      <path d="M262 62v88M282 62v88M302 62v88" stroke="#17191c" strokeWidth="3" />
      <ellipse cx="452" cy="122" rx="62" ry="17" fill="#8c9de0" /><ellipse cx="452" cy="116" rx="62" ry="17" fill="#aebcf2" /><path d="M408 82h88v14h-88Z" fill="#5d636b" /><path d="M446 52h12v30h-12Z" fill="#5d636b" />
      <circle cx="632" cy="106" r="48" fill="#aebcf2" /><path d="M598 88a40 40 0 0 1 20-19" fill="none" stroke="#fff" strokeWidth="7" strokeLinecap="round" /><path d="m625 156 7-9 7 9Z" fill="var(--background)" />
      <Label x={90} y={196} middle>결정 키우기</Label><Label x={282} y={196} middle>자르기</Label><Label x={452} y={196} middle>갈고 닦기</Label><Label x={632} y={196} middle>노치가 있는 완성품</Label>
    </>,
  },
  litho: {
    view: '0 0 720 330', label: '빛이 마스크와 렌즈를 지나 웨이퍼의 감광막에 닿는 순서', caption: 'DUV 장비의 원리를 줄여 그렸습니다. EUV 장비는 렌즈 대신 거울로 같은 일을 합니다.',
    art: <>
      <path d="M270 34h180l-34 84H304Z" fill="#e3d8ff" /><path d="M322 128h76l-22 66h-32Z" fill="#c9b6ff" /><path d="M322 218h76l-14 48h-48Z" fill="#a78bfa" />
      <rect x="270" y="16" width="180" height="22" rx="5" fill="#7a5bd6" />
      <path d="M262 104h44v14h-44ZM318 104h30v14h-30ZM372 104h30v14h-30ZM414 104h44v14h-44Z" fill="#2b3038" />
      <ellipse cx="360" cy="204" rx="74" ry="17" fill="#7cc4ff" /><ellipse cx="342" cy="199" rx="34" ry="5" fill="#d9efff" />
      <path d="M230 266h260v12H230Z" fill="#ff7759" /><path d="M340 266h12v12h-12ZM366 266h12v12h-12Z" fill="#ffd2c4" /><path d="M230 278h260v26H230Z" fill="#8c9de0" />
      <g stroke="#868d96" strokeWidth="1.5"><path d="M462 27h54M468 111h48M442 204h74M498 272h18M498 292h18" /></g>
      <Label x={526} y={32}>광원</Label><Label x={526} y={116}>마스크(회로 도면)</Label><Label x={526} y={209}>렌즈: 무늬를 줄임</Label><Label x={526} y={272}>감광막</Label><Label x={526} y={298}>웨이퍼</Label>
      <Label x={206} y={277} end>빛을 받은 곳만</Label><Label x={206} y={297} end>성질이 바뀜</Label>
    </>,
  },
  etch: {
    view: '0 0 720 270', label: '사방으로 깎이는 등방성 식각과 아래로만 깎이는 이방성 식각의 단면 비교', caption: '왼쪽은 감광막 밑까지 파고들고, 오른쪽은 열린 폭 그대로 내려갑니다.',
    art: <>
      <path d="M40 92h270v110H40Z" fill="#8c9de0" /><path d="M116 92h118c0 40-24 66-59 66s-59-26-59-66Z" fill="var(--background)" /><path d="M40 76h106v16H40ZM204 76h106v16H204Z" fill="#ff7759" />
      <path d="M410 92h270v110H410Z" fill="#8c9de0" /><path d="M516 92h58v84h-58Z" fill="var(--background)" /><path d="M410 76h106v16H410ZM574 76h106v16H574Z" fill="#ff7759" />
      <g fill="#7cc4ff"><circle cx="160" cy="46" r="7" /><circle cx="184" cy="58" r="7" /><circle cx="172" cy="116" r="7" /><circle cx="146" cy="110" r="7" /><circle cx="202" cy="112" r="7" /></g>
      <Down x={530} y={36} color="#7a5bd6" /><Down x={545} y={104} color="#7a5bd6" /><Down x={560} y={36} color="#7a5bd6" />
      <Label x={175} y={236} middle>등방성: 주로 습식</Label><Label x={545} y={236} middle>이방성: 반응성 이온 식각</Label>
      <Label x={40} y={64}>감광막</Label><Label x={48} y={192}>깎을 층</Label><Label x={175} y={258} middle>약품이 사방으로 파고듦</Label><Label x={545} y={258} middle>이온이 바닥을 먼저 두드림</Label>
    </>,
  },
  packaging: {
    view: '0 0 720 262', label: '와이어 본딩, 플립칩, TSV 적층 패키지의 단면 비교', caption: '칩과 기판을 잇는 세 방법입니다. 크기와 비율은 실제와 다릅니다.',
    art: <>
      <path d="M24 84h200v78H24ZM264 84h200v78H264ZM504 34h192v128H504Z" fill="#dfe3e9" />
      <path d="M24 162h200v18H24ZM264 162h200v18H264ZM504 162h192v18H504Z" fill="#23905f" />
      <path d="M72 128h104v26H72ZM312 118h104v26H312Z" fill="#8c9de0" /><path d="M72 154h104v8H72Z" fill="#ffc92e" />
      <path d="M82 128C76 96 44 104 40 162M166 128c6-32 38-24 42 34" fill="none" stroke="#dfa200" strokeWidth="4" />
      <g fill="#ff7759">{[326, 345, 364, 383, 402].map((x) => <circle key={x} cx={x} cy="153" r="8" />)}</g>
      {[136, 112, 88, 64].map((y, index) => <path key={y} d={`M546 ${y}h108v18H546Z`} fill={index ? '#aebcf2' : '#8c9de0'} />)}
      <path d="M570 64v98M600 64v98M630 64v98" stroke="#ff7759" strokeWidth="5" />
      <g fill="#c3cad4">{[44, 84, 124, 164, 204, 284, 324, 364, 404, 444, 524, 562, 600, 638, 676].map((x) => <circle key={x} cx={x} cy="190" r="9" />)}</g>
      <Label x={124} y={226} middle>와이어 본딩</Label><Label x={364} y={226} middle>플립칩</Label><Label x={600} y={226} middle>TSV 적층</Label>
      <Label x={124} y={248} middle>금속 선</Label><Label x={364} y={248} middle>범프</Label><Label x={600} y={248} middle>칩을 관통하는 전극</Label>
    </>,
  },
  test: {
    view: '0 0 720 270', label: '시간에 따른 고장률: 초기에 높고, 한동안 낮고, 수명이 다하면 다시 높아지는 욕조 곡선', caption: '번인은 초기 고장이 날 칩을 공장에서 미리 골라내는 시험입니다. 모양을 보이려고 그린 것으로 실제 자료가 아닙니다.',
    art: <>
      <path d="M90 30h150v178H90Z" fill="#ffd2c4" /><path d="M240 30h270v178H240Z" fill="#e3f3ea" /><path d="M510 30h150v178H510Z" fill="#ffe9a8" />
      <path d="M96 44C120 150 170 172 240 176H510C570 172 620 140 652 50" fill="none" stroke="#17191c" strokeWidth="5" strokeLinecap="round" />
      <path d="M90 24v184h580" fill="none" stroke="#868d96" strokeWidth="2.5" />
      <Label x={165} y={236} middle>초기 고장</Label><Label x={375} y={236} middle>우발 고장</Label><Label x={585} y={236} middle>마모 고장</Label>
      <Label x={76} y={44} end>고장률</Label><Label x={670} y={260} end>시간</Label>
    </>,
  },
}

export function Drawing({ name }: { name: string }) {
  const drawing = drawings[name]
  if (!drawing) throw new Error(`Unknown drawing in a note: ${name}`)
  return (
    <figure className="note-drawing">
      <div><svg viewBox={drawing.view} role="img" aria-label={drawing.label}>{drawing.art}</svg></div>
      <figcaption>{drawing.caption}</figcaption>
    </figure>
  )
}
