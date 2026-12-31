import type { Rows } from '@/components/desktop/pet-sprites'

/** Draws letters as pixels. With closed eyes only their lower half stays. */
export function Pixels({ rows, colours, closed = false, x = 0, y = 0 }: { rows: Rows; colours: Record<string, string>; closed?: boolean; x?: number; y?: number }) {
  const lid = colours.s ?? colours.o
  return <>{rows.flatMap((row, line) => [...row.matchAll(/([a-z])\1*/g)].map((run) => {
    const colour = closed && run[1] === 'e' && rows[line + 1]?.[run.index] === 'e' ? lid : colours[run[1]]
    return <rect key={`${run.index}-${line}`} x={x + run.index} y={y + line} width={run[0].length} height="1" fill={colour} />
  }))}</>
}
