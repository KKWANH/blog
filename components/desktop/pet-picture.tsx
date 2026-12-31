import type { CSSProperties } from 'react'
import sheets from '@/components/desktop/pets.json'

type Sheet = { width: number; height: number; columns: number; acts: Record<string, number[]> }
export const petSheet = (kind: string) => (sheets as Record<string, Sheet>)[kind] ?? sheets.cat as Sheet

/** One action of a pet. The frames are played by CSS (.pet-picture), so nothing renders while it moves its legs. */
export function PetPicture({ kind, act, scale, pace = 0 }: { kind: string; act: string; scale: number; pace?: number }) {
  const { width, height, columns, acts } = petSheet(kind), [row, count] = acts[act] ?? acts.sit
  return <i className="pet-picture" aria-hidden="true" style={{
    width: width * scale, height: height * scale,
    backgroundImage: `url(/pets/${kind}.png)`, backgroundSize: `${width * scale * columns}px auto`, backgroundPositionY: -row * height * scale,
    '--end': `${-count * width * scale}px`, animation: pace && count > 1 ? `pet-frames ${pace * count}ms steps(${count}) infinite` : undefined,
  } as CSSProperties} />
}
