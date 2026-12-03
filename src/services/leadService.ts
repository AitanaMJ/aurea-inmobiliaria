import { site } from '@/config/site'

export type LeadKind = 'tasacion' | 'contacto'

export type LeadResult =
  | { status: 'demo'; payload: Record<string, string> }
  | { status: 'sent' }
  | { status: 'error'; message: string }

/**
 * Envía un formulario.
 *
 * Sin VITE_LEADS_ENDPOINT configurado, NO envía nada: devuelve `demo` para que
 * la interfaz lo diga con claridad. Con un endpoint, hace POST JSON
 * `{ kind, data, createdAt }` y espera una respuesta 2xx.
 */
export async function submitLead(kind: LeadKind, data: Record<string, string>, endpoint = site.leadsEndpoint): Promise<LeadResult> {
  if (!endpoint) {
    await new Promise((r) => setTimeout(r, 450))
    return { status: 'demo', payload: data }
  }
  try {
    const res = await fetch(endpoint, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ kind, data, createdAt: new Date().toISOString() }),
    })
    if (!res.ok) return { status: 'error', message: `El servidor respondió ${res.status}. Probá de nuevo en unos minutos.` }
    return { status: 'sent' }
  } catch {
    return { status: 'error', message: 'No pudimos conectarnos. Revisá tu conexión y probá de nuevo.' }
  }
}
