/**
 * Datos de contacto de DEMOSTRACIÓN. Reemplazalos por los reales antes de publicar.
 * El número de WhatsApp es ficticio a propósito.
 */
export const site = {
  name: 'ÁUREA',
  fullName: 'ÁUREA | Bienes Raíces',
  slogan: 'Encontrá tu lugar.',
  url: import.meta.env.VITE_SITE_URL ?? 'https://aurea-demo.netlify.app',
  email: 'hola@aurea.example',
  phoneDisplay: '+54 381 000-0000',
  whatsapp: '5493810000000',
  region: 'Tucumán, Argentina',
  hours: 'Lunes a viernes, de 9 a 18 h',
  timezone: 'America/Argentina/Tucuman',
  socials: [
    { label: 'Instagram', href: 'https://www.instagram.com/' },
    { label: 'Facebook', href: 'https://www.facebook.com/' },
    { label: 'LinkedIn', href: 'https://www.linkedin.com/' },
  ],
  credits: {
    label: 'Proyecto demo desarrollado por GAP Programming.',
    href: 'https://gapprogramming.netlify.app',
  },
  leadsEndpoint: import.meta.env.VITE_LEADS_ENDPOINT as string | undefined,
} as const

export const nav = [
  { to: '/', label: 'Inicio' },
  { to: '/propiedades', label: 'Propiedades' },
  { to: '/nosotros', label: 'Nosotros' },
  { to: '/tasaciones', label: 'Tasaciones' },
  { to: '/contacto', label: 'Contacto' },
] as const
