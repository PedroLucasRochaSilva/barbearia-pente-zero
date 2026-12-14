import { describe, expect, it } from 'vitest'
import { cuts } from '@/data/cuts'
import { braids } from '@/data/trancas'
import { photoInfo } from '@/lib/photos'

describe('catálogo de fotos', () => {
  it('todo corte tem ao menos duas fotos, porque a home usa a segunda', () => {
    for (const cut of cuts) expect(cut.photos.length, cut.slug).toBeGreaterThanOrEqual(2)
  })

  it('toda foto de corte e de trança existe e tem crédito', () => {
    const names = [...cuts, ...braids].flatMap((item) => item.photos.map((p) => p.name))
    expect(new Set(names).size).toBe(names.length)
    for (const name of names) expect(photoInfo(name).autor, name).toBeTruthy()
  })

  it('endereços de corte e de trança não se repetem', () => {
    expect(new Set(cuts.map((c) => c.slug)).size).toBe(cuts.length)
    expect(new Set(braids.map((b) => b.slug)).size).toBe(braids.length)
  })
})
