import { Hero } from '@/components/home/Hero'
import { FeaturedShowcase } from '@/components/home/FeaturedShowcase'
import { LocationsMosaic } from '@/components/home/LocationsMosaic'
import { AboutAurea } from '@/components/home/AboutAurea'
import { AppraisalCta } from '@/components/home/AppraisalCta'
import { useSeo } from '@/hooks/useSeo'
import { site } from '@/config/site'

export default function HomePage() {
  useSeo({
    title: site.fullName,
    description:
      'Casas, departamentos, dúplex, terrenos y locales en Yerba Buena, San Miguel de Tucumán, Tafí Viejo y San Javier. Encontrá tu lugar con atención personalizada.',
  })
  return (
    <>
      <Hero />
      <FeaturedShowcase />
      <LocationsMosaic />
      <AboutAurea />
      <AppraisalCta />
    </>
  )
}
