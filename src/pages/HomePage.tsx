import { About } from '@/components/home/About'
import { BookingCall } from '@/components/home/BookingCall'
import { FadeExplorer } from '@/components/home/FadeExplorer'
import { Gallery } from '@/components/home/Gallery'
import { Hero } from '@/components/home/Hero'
import { Location } from '@/components/home/Location'
import { Team } from '@/components/home/Team'
import { PopularCuts } from '@/components/home/PopularCuts'
import { Testimonials } from '@/components/home/Testimonials'
import { pageSeo } from '@/config/seo'
import { useSeo } from '@/hooks/useSeo'

export function Component() {
  useSeo(pageSeo['/']!)
  return (
    <>
      <Hero />
      <About />
      <PopularCuts />
      <FadeExplorer />
      <Team />
      <Gallery />
      <Testimonials />
      <Location />
      <BookingCall />
    </>
  )
}
