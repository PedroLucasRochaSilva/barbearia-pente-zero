import { Reveal } from '@/components/motion/Reveal'
import { Photo } from '@/components/ui/Photo'

const frames = [
  { name: 'salao', span: 'md:col-span-7 md:row-span-2', alt: 'Cadeiras de barbeiro em fila, sob luz baixa' },
  { name: 'high-fade-1', span: 'md:col-span-5', alt: 'Retrato em preto e branco de rapaz com high fade e topo curto' },
  { name: 'navalha', span: 'md:col-span-5', alt: 'Navalha sobre a bancada de trabalho' },
  { name: 'taper-fade-2', span: 'md:col-span-4', alt: 'Perfil de homem com taper na costeleta e na nuca' },
  { name: 'maquina', span: 'md:col-span-4', alt: 'Máquina de cortar cabelo em uso' },
  { name: 'freestyle-1', span: 'md:col-span-4', alt: 'Homem de barba com formas desenhadas na lateral do cabelo' },
] as const

export function Gallery() {
  return (
    <section aria-labelledby="galeria" className="secao border-t border-linha">
      <div className="faixa">
        <h2 id="galeria" className="titulo-2 max-w-[18ch]">
          O ofício, de perto.
        </h2>
        <p className="mt-4 max-w-[48ch] text-cinza">
          Fotos de referência de cortes e de ambiente. Não são clientes nem a barbearia real.
        </p>
        <ul className="mt-14 grid gap-3 md:grid-cols-12">
          {frames.map((f, i) => (
            <li key={f.name} className={`${f.span} overflow-hidden`}>
              <Reveal delay={(i % 3) * 0.08} className="size-full">
                <Photo
                  name={f.name}
                  alt={f.alt}
                  sizes="(min-width: 48rem) 58vw, 100vw"
                  className="size-full transition-transform duration-700 ease-corte hover:scale-[1.04]"
                />
              </Reveal>
            </li>
          ))}
        </ul>
      </div>
    </section>
  )
}
