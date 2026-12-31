'use client'

import '@milkdown/crepe/theme/common/style.css'
import { Crepe } from '@milkdown/crepe'
import { useEffect, useRef } from 'react'

/** The page as it will look, edited in place. What goes in and out is Markdown. */
export default function LiveEditor({ value, change, upload }: { value: string; change: (markdown: string) => void; upload: (file: File) => Promise<string> }) {
  const box = useRef<HTMLDivElement>(null), start = useRef(value), calls = useRef({ change, upload })
  useEffect(() => { calls.current = { change, upload } })
  useEffect(() => {
    const root = document.createElement('div')
    box.current!.append(root)
    const send = (file: File) => calls.current.upload(file)
    const editor = new Crepe({
      root, defaultValue: start.current,
      features: { [Crepe.Feature.Latex]: false, [Crepe.Feature.Mermaid]: false },
      featureConfigs: {
        [Crepe.Feature.Placeholder]: { text: '쓰기 시작하세요. / 를 누르면 넣을 것을 고릅니다.', mode: 'block' },
        [Crepe.Feature.ImageBlock]: { onUpload: send, inlineOnUpload: send, blockOnUpload: send, blockUploadButton: '사진 고르기', inlineUploadButton: '사진 고르기', blockUploadPlaceholderText: '또는 주소 붙여넣기', inlineUploadPlaceholderText: '또는 주소 붙여넣기', blockConfirmButton: '넣기', blockCaptionPlaceholderText: '사진 설명' },
        [Crepe.Feature.LinkTooltip]: { inputPlaceholder: '링크 붙여넣기' },
        [Crepe.Feature.BlockEdit]: {
          textGroup: { label: '글', text: { label: '본문' }, h1: null, h2: { label: '큰 제목' }, h3: { label: '작은 제목' }, h4: null, h5: null, h6: null, quote: { label: '인용' }, divider: { label: '구분선' } },
          listGroup: { label: '목록', bulletList: { label: '점 목록' }, orderedList: { label: '번호 목록' }, taskList: { label: '할 일' } },
          advancedGroup: { label: '넣기', image: { label: '사진' }, codeBlock: { label: '코드' }, table: { label: '표' }, math: null, diagram: null },
        },
      },
    })
    let gone = false
    editor.on((listener) => { listener.markdownUpdated((_, markdown, before) => { if (!gone && markdown !== before) calls.current.change(markdown) }) })
    const made = editor.create()
    return () => { gone = true; void made.then(() => editor.destroy()).finally(() => root.remove()) }
  }, [])
  return <div ref={box} className="note-body live-editor" />
}
