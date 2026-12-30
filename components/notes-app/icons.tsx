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
      <path d="M24 6h40l14 14v49a7 7 0 0 1-7 7H24a7 7 0 0 1-7-7V13a7 7 0 0 1 7-7Z" fill="#c3cedd" />
      <path d="M24 3h36l18 18v45a7 7 0 0 1-7 7H24a7 7 0 0 1-7-7V10a7 7 0 0 1 7-7Z" fill="#e8eef6" />
      <path d="M60 3v11a7 7 0 0 0 7 7h11Z" fill="var(--folder)" />
      <path d="M28 32h38M28 43h38M28 54h22" stroke="#aebdd0" strokeWidth="4" strokeLinecap="round" />
    </svg>
  )
}
