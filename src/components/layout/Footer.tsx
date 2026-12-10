import { Link } from 'react-router'
import { HoursList } from '@/components/shop/HoursList'
import { business } from '@/config/business'
import photos from '@/data/fotos.gen.json'
import { Logo } from './Logo'
import { navigation } from './nav'

const credits = [...new Map(Object.values(photos).map((p) => [p.autor, p.fonte]))].sort(([a], [b]) =>
  a.localeCompare(b, 'pt-BR'),
)

const links = [...navigation, { to: '/agendar', label: 'Agendar horário' }, { to: '/admin', label: 'Painel da barbearia' }]

export function Footer() {
  const { address, email } = business
  return (
    <footer className="border-t border-linha bg-preto pt-16 pb-10 text-cinza">
      <div className="faixa">
        <div className="grid gap-12 sm:grid-cols-2 lg:grid-cols-[1.4fr_1fr_1.2fr]">
          <div>
            <Logo className="text-branco" />
            <address className="mt-6 not-italic">
              {address.street}, {address.district}
              <br />
              {address.city}, {address.region}
              <br />
              <a href={`mailto:${email}`} className="inline-block py-2 underline decoration-borda underline-offset-4 transition-colors hover:text-branco">
                {email}
              </a>
            </address>
          </div>
          <nav aria-label="Rodapé">
            <ul className="-my-2">
              {links.map((l) => (
                <li key={l.to}>
                  <Link to={l.to} className="inline-flex min-h-11 items-center transition-colors hover:text-branco">
                    {l.label}
                  </Link>
                </li>
              ))}
            </ul>
          </nav>
          <section aria-labelledby="rodape-horarios">
            <h2 id="rodape-horarios" className="mb-4 font-semibold text-branco">
              Horário de funcionamento
            </h2>
            <HoursList />
          </section>
        </div>

        <div className="mt-14 space-y-4 border-t border-linha pt-8 text-[0.9375rem]">
          {business.isDemo && (
            <p>
              Site demonstrativo: a {business.name} é fictícia, e o endereço, a equipe, os preços e os depoimentos são
              exemplos.
            </p>
          )}
          <details>
            <summary className="min-h-11 py-2.5 transition-colors hover:text-branco">Créditos das fotos</summary>
            <p className="mt-2 max-w-prose">
              Imagens de referência do Unsplash, por{' '}
              {credits.map(([author, source], i) => (
                <span key={author}>
                  {i > 0 && ', '}
                  <a href={source} target="_blank" rel="noreferrer" className="underline decoration-borda underline-offset-4 hover:text-branco">
                    {author}
                  </a>
                </span>
              ))}
              . As pessoas retratadas não são clientes nem funcionários da barbearia.
            </p>
          </details>
        </div>
      </div>
    </footer>
  )
}
