/** Folder and page icons. The colour comes from --folder, set by data-color in styles/notes.css. */
export function FolderIcon({ papers = 0 }: { papers?: number }) {
  return (
    <svg className="folder-icon" viewBox="0 0 96 80" aria-hidden="true">
      <path d="M6 18a8 8 0 0 1 8-8h22c3 0 5 1 7 3l6 7h33a8 8 0 0 1 8 8v36a8 8 0 0 1-8 8H14a8 8 0 0 1-8-8Z" fill="var(--folder-back)" />
      {papers > 2 ? <rect className="paper paper-3" x="24" y="13" width="46" height="46" rx="3" /> : null}
      {papers > 1 ? <rect className="paper paper-2" x="20" y="16" width="50" height="46" rx="3" /> : null}
      {papers > 0 ? <rect className="paper paper-1" x="16" y="20" width="62" height="42" rx="3" /> : null}
      <path className="folder-front" d="M4 36a7 7 0 0 1 7-8h74a7 7 0 0 1 7 8l-4 29a8 8 0 0 1-8 7H16a8 8 0 0 1-8-7Z" fill="var(--folder)" />
    </svg>
  )
}

export function PageIcon() {
  return (
    <svg className="page-icon" viewBox="0 0 96 80" aria-hidden="true">
      <path d="M24 6h34l16 16v48a5 5 0 0 1-5 5H24a5 5 0 0 1-5-5V11a5 5 0 0 1 5-5Z" fill="#fff" stroke="#17191c" strokeWidth="2.5" />
      <path d="M58 6v12a4 4 0 0 0 4 4h12Z" fill="var(--folder)" stroke="#17191c" strokeWidth="2.5" strokeLinejoin="round" />
      <path d="M29 36h34M29 47h34M29 58h21" stroke="#17191c" strokeWidth="3" strokeLinecap="round" />
    </svg>
  )
}
