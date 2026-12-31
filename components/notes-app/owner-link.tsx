'use client'

import Link from 'next/link'
import { useEffect, useState, type ReactNode } from 'react'

/** Shown on Kwanho's own devices only. It is a shortcut, not a lock: /notes/write asks for the password. */
export function OwnerLink({ id, children }: { id?: string; children: ReactNode }) {
  const [own, setOwn] = useState(false)
  useEffect(() => { try { setOwn(localStorage.getItem('kwanho-admin-device') === '1') } catch {} }, [])
  return own ? <Link className="owner-link" prefetch={false} href={id ? `/notes/write?id=${id}` : '/notes/write'}>{children}</Link> : null
}
