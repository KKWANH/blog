import { Marked } from 'marked'
import { escapeHtml, safeMarkdownUrl } from '@/lib/markdown'
import { toTocId } from '@/lib/toc'

const plain = /^<\/?(?:sup|sub|br|kbd|mark|small|u)\s*\/?>$/i
/** Markdown from the editor. HTML is shown as text except a few harmless marks, so a pasted text cannot run anything. */
const marked = new Marked({
  gfm: true, breaks: true,
  renderer: {
    html: ({ text }) => text.replace(/<[^>]*>|[<>&]/g, (part) => plain.test(part) ? part : escapeHtml(part)),
    heading({ tokens, depth, text }) { return `<h${depth} id="${toTocId(text)}">${this.parser.parseInline(tokens)}</h${depth}>` },
    link({ href, tokens }) { const inside = this.parser.parseInline(tokens); return safeMarkdownUrl(href) ? `<a href="${escapeHtml(href)}">${inside}</a>` : inside },
    // The editor writes a picture's scale where the description goes and the caption as its title.
    image({ href, title, text }) {
      const alt = escapeHtml(title ?? (/^[\d.]+$/.test(text) ? '' : text))
      return safeMarkdownUrl(href) ? `<img src="${escapeHtml(href)}" alt="${alt}" loading="lazy" />${title ? `<small class="note-caption">${alt}</small>` : ''}` : alt
    },
    table(token) {
      const row = (cells: typeof token.header, tag: string) => `<tr>${cells.map((cell) => `<${tag}>${this.parser.parseInline(cell.tokens)}</${tag}>`).join('')}</tr>`
      return `<div class="note-table"><table><thead>${row(token.header, 'th')}</thead><tbody>${token.rows.map((cells) => row(cells, 'td')).join('')}</tbody></table></div>`
    },
  },
})
export const liveMarkdownToHtml = (markdown: string) => marked.parse(markdown, { async: false })
