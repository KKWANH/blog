'use client'

import { useEffect, useState } from 'react'
import { useMotion } from '@/components/motion-provider'

// One letter is one pixel: k outline, o fur, d stripe, w white, p pink. Two tails take turns while the cat sits.
const colours: Record<string, string> = { k: '#2b2430', o: '#f4a64f', d: '#d47f2c', w: '#fff6e8', p: '#ff8fa6' }
const drawings = {
  body: ['.kk......kk.', '.kok....kok.', '.kpokkkkopk.', '.koodoodook.', 'kooooooooook', 'kooooooooook', 'kooooooooook', 'koowwppwwook', '.kowwwwwwok.', '..kkkkkkkkk.', '..koowwooodk', '..koowwooooook', '.kooowwooodook', '.koooooooooooook', '.koooooooodooook', '.kowoowoooooook', '.kwwkkwwkoooook', '..kk..kkkkkkkk'],
  tailUp: ['................kk', '...............kook', '...............kook', '...............kdok', '..............kook', '..............kook', '.............kook', '.............kok'],
  tailOut: ['', '', '', '................kkk', '...............kooodk', '..............kookkook', '.............kook..kk', '.............kok'],
  asleep: ['', '..kk......kk', '..kokkkkkkok.kkkkkk', '..koooooooookooodook', '.kooooooooooodooooook', '.kookkookkooooooodoook', '.koowwppwwoooooooooook', '.kowwwwwwwoooooookkkook', '..kkwwwwkkkkkkkkkoodok', '...kkkk.........kkkkk'],
}
function Pixels({ rows, x = 0, y = 0 }: { rows: string[]; x?: number; y?: number }) {
  const runs = rows.flatMap((row, line) => [...row.matchAll(/([a-z])\1*/g)].map((run) => ({ x: x + run.index, y: y + line, width: run[0].length, fill: colours[run[1]] })))
  return <>{runs.map((run) => <rect key={`${run.x}-${run.y}`} height="1" {...run} />)}</>
}

/** Sits on a window of the home desktop, dozes off when left alone and likes to be petted. */
export function DeskCat() {
  const { enabled } = useMotion()
  const [mood, setMood] = useState<'awake' | 'asleep' | 'happy'>('awake'), [pets, setPets] = useState(0)
  useEffect(() => {
    if (mood === 'asleep') return
    const timer = setTimeout(() => setMood(mood === 'happy' ? 'awake' : 'asleep'), mood === 'happy' ? 1800 : 14_000)
    return () => clearTimeout(timer)
  }, [mood, pets])

  return (
    <button type="button" className="desk-cat" data-mood={mood} aria-label="Pet the cat" onPointerDown={(event) => event.stopPropagation()} onClick={() => { setMood('happy'); setPets(pets + 1) }}>
      <svg viewBox="0 0 24 18" shapeRendering="crispEdges" aria-hidden="true">
        {mood === 'asleep' ? <Pixels rows={drawings.asleep} y={8} /> : <>
          <g className={enabled ? 'cat-tail cat-tail-up' : undefined}><Pixels rows={drawings.tailUp} y={7} /></g>
          {enabled ? <g className="cat-tail cat-tail-out"><Pixels rows={drawings.tailOut} y={7} /></g> : null}
          <Pixels rows={drawings.body} />
          {mood === 'happy' ? <path d="M2 6h1v-1h1v1h1v1h-1v-1h-1v1h-1ZM7 6h1v-1h1v1h1v1h-1v-1h-1v1h-1Z" fill={colours.k} /> : <path className="cat-eyes" d="M3 5h1v2h-1ZM8 5h1v2h-1Z" fill={colours.k} />}
        </>}
      </svg>
      {mood === 'awake' ? null : <span key={pets} aria-hidden="true">{mood === 'happy' ? '♥' : 'z'}</span>}
    </button>
  )
}
