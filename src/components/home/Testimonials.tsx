import { business, testimonials } from '@/config/business'

export function Testimonials() {
  const [first, ...others] = testimonials
  if (!first) return null
  return (
    <section aria-labelledby="depoimentos" className="secao">
      <div className="faixa">
        <h2 id="depoimentos" className="titulo-3 text-ouro">
          Depoimentos de clientes
        </h2>
        {business.isDemo && (
          <p className="mt-2 text-cinza">Textos de exemplo, no lugar das avaliações reais da barbearia.</p>
        )}
        <figure className="mt-10">
          <blockquote className="titulo-2 max-w-[30ch]">“{first.quote}”</blockquote>
          <Author {...first} />
        </figure>
        <div className="mt-16 grid gap-x-16 gap-y-10 border-t border-linha pt-10 md:grid-cols-2">
          {others.map((t) => (
            <figure key={t.author}>
              <blockquote className="max-w-[46ch] text-xl leading-relaxed">“{t.quote}”</blockquote>
              <Author {...t} />
            </figure>
          ))}
        </div>
      </div>
    </section>
  )
}

function Author({ author, service }: { author: string; service: string }) {
  return (
    <figcaption className="mt-5 text-cinza">
      {author}, {service.toLowerCase()}
    </figcaption>
  )
}
