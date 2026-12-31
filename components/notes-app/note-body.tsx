import { rewriteRelativeMedia } from '@/lib/content'
import { markdownToHtml } from '@/lib/markdown'
import { Drawing } from '@/components/notes-app/drawings'

type ChartData = { title: string; unit?: string; source?: string; rows: Array<[string, number]> }

/** Markdown and HTML, with ```chart blocks (JSON) drawn as bar charts and ```drawing blocks (a name from drawings.tsx). */
export function NoteBody({ content, slug }: { content: string; slug: string[] }) {
  return (
    <div className="note-body">
      {content.split(/^(```(?:chart|drawing)\n[\s\S]*?\n```)$/m).map((part, index) => {
        const [, kind, inside] = part.match(/^```(chart|drawing)\n([\s\S]*?)\n```$/) ?? []
        if (kind === 'chart') return <BarChart key={index} data={JSON.parse(inside) as ChartData} />
        if (kind === 'drawing') return <Drawing key={index} name={inside.trim()} />
        return <div key={index} dangerouslySetInnerHTML={{ __html: rewriteRelativeMedia(markdownToHtml(part), slug) }} />
      })}
    </div>
  )
}

function BarChart({ data }: { data: ChartData }) {
  const max = Math.max(...data.rows.map(([, value]) => value), 1)
  return (
    <figure className="note-chart">
      <p className="chart-title">{data.title}{data.unit ? <span>{data.unit}</span> : null}</p>
      <dl>
        {data.rows.map(([label, value]) => (
          <div key={label}><dt>{label}</dt><dd><i style={{ width: `${value / max * 80}%` }} />{value.toLocaleString('ko-KR')}</dd></div>
        ))}
      </dl>
      {data.source ? <figcaption>출처: {data.source}</figcaption> : null}
    </figure>
  )
}
