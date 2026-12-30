import { rewriteRelativeMedia } from '@/lib/content'
import { markdownToHtml } from '@/lib/markdown'

type ChartData = { title: string; unit?: string; source?: string; rows: Array<[string, number]> }

/** Markdown and HTML, with ```chart blocks (JSON) drawn as bar charts. */
export function NoteBody({ content, slug }: { content: string; slug: string[] }) {
  return (
    <div className="note-body">
      {content.split(/^```chart\n([\s\S]*?)\n```$/m).map((part, index) => index % 2
        ? <BarChart key={index} data={JSON.parse(part) as ChartData} />
        : <div key={index} dangerouslySetInnerHTML={{ __html: rewriteRelativeMedia(markdownToHtml(part), slug) }} />)}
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
