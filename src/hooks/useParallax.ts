import { useEffect, type RefObject } from 'react'

interface Options {
  /** Quanto a imagem anda, em % da própria altura, enquanto a seção sai da tela. */
  percent?: number
}

/**
 * Parallax por rolagem. O GSAP só é baixado quando a página usa o efeito, e nada roda
 * para quem pediu menos animação. A imagem precisa de sobra no CSS para não mostrar a borda.
 */
export function useParallax(
  section: RefObject<HTMLElement | null>,
  layer: RefObject<HTMLElement | null>,
  { percent = 8 }: Options = {},
) {
  useEffect(() => {
    const trigger = section.current
    const target = layer.current
    if (!trigger || !target) return

    let cancelled = false
    let revert: (() => void) | undefined

    void Promise.all([import('gsap'), import('gsap/ScrollTrigger')]).then(([{ gsap }, { ScrollTrigger }]) => {
      if (cancelled) return
      gsap.registerPlugin(ScrollTrigger)
      const mm = gsap.matchMedia()
      mm.add('(prefers-reduced-motion: no-preference)', () => {
        gsap.to(target, {
          yPercent: percent,
          ease: 'none',
          scrollTrigger: { trigger, start: 'top top', end: 'bottom top', scrub: true },
        })
      })
      revert = () => mm.revert()
    })

    return () => {
      cancelled = true
      revert?.()
    }
  }, [section, layer, percent])
}
