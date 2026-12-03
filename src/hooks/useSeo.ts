import { useEffect } from 'react'
import { useLocation } from 'react-router'
import { site } from '@/config/site'

interface SeoOptions {
  title: string
  description: string
  image?: string
  type?: 'website' | 'article'
  noindex?: boolean
}

function setMeta(attr: 'name' | 'property', key: string, content: string) {
  let el = document.head.querySelector<HTMLMetaElement>(`meta[${attr}="${key}"]`)
  if (!el) {
    el = document.createElement('meta')
    el.setAttribute(attr, key)
    document.head.appendChild(el)
  }
  el.content = content
}

function setCanonical(href: string) {
  let el = document.head.querySelector<HTMLLinkElement>('link[rel="canonical"]')
  if (!el) {
    el = document.createElement('link')
    el.rel = 'canonical'
    document.head.appendChild(el)
  }
  el.href = href
}

/** Título, descripción, canonical y Open Graph por página. */
export function useSeo({ title, description, image, type = 'website', noindex = false }: SeoOptions) {
  const { pathname } = useLocation()
  useEffect(() => {
    const fullTitle = title === site.fullName ? `${site.fullName} — Encontrá tu lugar` : `${title} | ${site.fullName}`
    const url = `${site.url}${pathname}`
    const ogImage = image ?? `${site.url}/og-image.png`
    document.title = fullTitle
    setMeta('name', 'description', description)
    setMeta('name', 'robots', noindex ? 'noindex, follow' : 'index, follow')
    setMeta('property', 'og:title', fullTitle)
    setMeta('property', 'og:description', description)
    setMeta('property', 'og:url', url)
    setMeta('property', 'og:type', type)
    setMeta('property', 'og:image', ogImage)
    setMeta('name', 'twitter:title', fullTitle)
    setMeta('name', 'twitter:description', description)
    setMeta('name', 'twitter:image', ogImage)
    setCanonical(url)
  }, [title, description, image, type, noindex, pathname])
}
