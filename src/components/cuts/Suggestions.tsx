import { useState } from 'react'
import { Button } from '@/components/ui/Button'
import { Empty } from '@/components/ui/Feedback'
import { ChoiceGroup } from '@/components/ui/Field'
import { Photo } from '@/components/ui/Photo'
import type { Look, TopLength, Upkeep } from '@/data/cuts'
import { suggestCuts, type Preferences } from '@/domain/suggestions'

const upkeep: { value: Upkeep; label: string }[] = [
  { value: 'baixa', label: 'Uma vez por mês' },
  { value: 'média', label: 'A cada 2 ou 3 semanas' },
  { value: 'alta', label: 'Toda semana ou quase' },
]
const top: { value: TopLength; label: string }[] = [
  { value: 'curto', label: 'Curto' },
  { value: 'médio', label: 'Médio' },
  { value: 'longo', label: 'Longo' },
]
const look: { value: Look; label: string }[] = [
  { value: 'clássico', label: 'Clássico' },
  { value: 'atual', label: 'Atual' },
  { value: 'marcante', label: 'Marcante' },
]

const none: Preferences = { upkeep: null, top: null, look: null }

export function Suggestions({ onCompare }: { onCompare: (slug: string) => void }) {
  const [preferences, setPreferences] = useState(none)
  const answered = Object.values(preferences).filter(Boolean).length
  const suggestions = suggestCuts(preferences)

  return (
    <section aria-labelledby="sugestoes" className="secao bg-carvao">
      <div className="faixa grid gap-x-16 gap-y-12 lg:grid-cols-12">
        <div className="lg:col-span-5">
          <h2 id="sugestoes" className="titulo-2">
            Não sabe por onde começar?
          </h2>
          <p className="mt-5 mb-10 max-w-[50ch] text-lg text-cinza">
            Responda o que já sabe. A lista mostra os cortes que mais combinam com as respostas. É um filtro do catálogo:
            não analisa foto nem formato de rosto.
          </p>
          <div className="space-y-8">
            <ChoiceGroup legend="Com que frequência você corta?" name="frequencia" value={preferences.upkeep} options={upkeep} onChange={(v) => setPreferences((p) => ({ ...p, upkeep: v }))} />
            <ChoiceGroup legend="Comprimento do topo" name="topo" value={preferences.top} options={top} onChange={(v) => setPreferences((p) => ({ ...p, top: v }))} />
            <ChoiceGroup legend="Estilo" name="visual" value={preferences.look} options={look} onChange={(v) => setPreferences((p) => ({ ...p, look: v }))} />
          </div>
          {answered > 0 && (
            <Button variant="ghost" className="mt-6 -ml-5" onClick={() => setPreferences(none)}>
              Limpar respostas
            </Button>
          )}
        </div>
        <div aria-live="polite" className="lg:col-span-7">
          {answered === 0 ? (
            <Empty title="As sugestões aparecem aqui">Escolha pelo menos uma resposta.</Empty>
          ) : (
            <ul className="border-t border-linha">
              {suggestions.map(({ cut, matches }) => (
                <li key={cut.slug} className="grid grid-cols-[6rem_1fr] gap-5 border-b border-linha py-5 sm:grid-cols-[8rem_1fr]">
                  <Photo name={cut.photos[0]!.name} alt={cut.photos[0]!.alt} sizes="128px" className="aspect-4/5 w-full" />
                  <div className="flex flex-col items-start">
                    <h3 className="titulo-3">{cut.name}</h3>
                    <p className="mt-1 text-[0.9375rem] text-ouro">
                      Atende {matches} de {answered} {answered === 1 ? 'resposta' : 'respostas'}
                    </p>
                    <p className="mt-2 mb-3 text-cinza">{cut.summary}</p>
                    <Button variant="outline" size="sm" className="mt-auto" onClick={() => onCompare(cut.slug)}>
                      <span>
                        Comparar<span className="sr-only"> {cut.name}</span>
                      </span>
                    </Button>
                  </div>
                </li>
              ))}
            </ul>
          )}
        </div>
      </div>
    </section>
  )
}
