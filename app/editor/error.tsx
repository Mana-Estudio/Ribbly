'use client'

import { EditorCrash } from '@/slides/editor/EditorCrash'

/** Sin esto, un error del editor caía en la página de error general (ver EditorCrash). */
export default function EditorError({ error }: { error: Error & { digest?: string } }) {
  return <EditorCrash error={error} />
}
