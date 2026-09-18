import { useEffect } from 'react'

const SITE_NAME = 'Sahava Perú'

export function useDocumentMeta({
  title,
  description,
}: {
  title: string
  description?: string
}) {
  useEffect(() => {
    document.title = title ? `${title} | ${SITE_NAME}` : SITE_NAME
    if (description) {
      let meta = document.querySelector<HTMLMetaElement>('meta[name="description"]')
      if (!meta) {
        meta = document.createElement('meta')
        meta.name = 'description'
        document.head.appendChild(meta)
      }
      meta.content = description
    }
    return () => {
      document.title = SITE_NAME
    }
  }, [title, description])
}