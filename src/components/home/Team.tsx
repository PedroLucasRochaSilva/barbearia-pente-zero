import { Reveal } from '@/components/motion/Reveal'
import { business } from '@/config/business'
import { seedBarbers } from '@/data/seed'
import { useShopData } from '@/hooks/shopData'

const dayNames = ['dom', 'seg', 'ter', 'qua', 'qui', 'sex', 'sáb']
const workDays = (days: number[]) => 'Atende ' + [...days].sort().map((d) => dayNames[d]).join(', ')

export function Team() {
  const { catalog } = useShopData()
  const barbers = (catalog?.barbers ?? seedBarbers).filter((b) => b.active)
  return (
    <section id="equipe" aria-labelledby="equipe-titulo" className="secao border-t border-linha">
      <div className="faixa">
        <div className="grid gap-x-16 gap-y-6 lg:grid-cols-12">
          <h2 id="equipe-titulo" className="titulo-2 max-w-[14ch] lg:col-span-5">
            Quem vai estar na sua cadeira.
          </h2>
          {business.isDemo && (
            <p className="max-w-[44ch] self-end text-cinza lg:col-span-5 lg:col-start-8">
              Equipe de exemplo: nomes e descrições são demonstrativos. A barbearia cadastra os textos e as fotos reais
              pelo painel.
            </p>
          )}
        </div>
        <ul className="mt-16 grid gap-px bg-linha md:grid-cols-3">
          {barbers.map((b, i) => (
            <li key={b.id} className="bg-preto">
              <Reveal
                delay={i * 0.08}
                className="group flex h-full flex-col p-8 transition-colors duration-300 ease-corte hover:bg-carvao"
              >
                {b.photoUrl ? (
                  <div className="overflow-hidden">
                    <img
                      src={b.photoUrl}
                      alt={`Retrato de ${b.name}`}
                      width={800}
                      height={1000}
                      loading="lazy"
                      decoding="async"
                      className="aspect-4/5 w-full bg-grafite object-cover transition-transform duration-500 ease-corte group-hover:scale-[1.03]"
                    />
                  </div>
                ) : (
                  <span
                    aria-hidden="true"
                    className="titulo-1 text-ouro/90 transition-transform duration-500 ease-corte group-hover:translate-x-2"
                  >
                    {String(i + 1).padStart(2, '0')}
                  </span>
                )}
                <h3 className="titulo-3 mt-10">{b.name}</h3>
                <p className="mt-1 font-medium text-ouro-claro">{b.specialty}</p>
                {b.bio && <p className="mt-5 max-w-[34ch] text-cinza">{b.bio}</p>}
                <p className="mt-auto pt-8 text-[0.9375rem] text-cinza">{workDays(b.workDays)}</p>
              </Reveal>
            </li>
          ))}
        </ul>
      </div>
    </section>
  )
}
