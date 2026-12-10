import { Camera } from 'lucide-react'
import { Button } from '@/components/ui/Button'
import { ExampleReading } from './ExampleReading'
import { PhotoPicker } from './PhotoPicker'

const tips = [
  'De frente, com o celular na altura dos olhos',
  'Luz no rosto, sem sol forte nem contraluz',
  'Sem boné, óculos escuros ou filtro',
  'Cabelo do jeito que você usa, com a cabeça inteira no quadro',
]

export function Intro({ onCamera, onPick }: { onCamera: () => void; onPick: (file: File) => void }) {
  return (
    <div className="faixa grid gap-x-16 gap-y-12 pt-14 pb-24 md:pt-20 md:pb-32 lg:grid-cols-12">
      <div className="lg:col-span-7">
        <h1 className="titulo-1 max-w-[14ch]">Descubra o corte ideal para você</h1>
        <p className="mt-6 max-w-[52ch] text-lg text-cinza">
          O Barber AI mede as proporções do seu rosto, lê o cabelo que aparece na foto e indica cinco cortes, com o motivo
          de cada um e o que dizer ao barbeiro.
        </p>
        <div className="mt-8 flex flex-wrap gap-3">
          <Button size="lg" onClick={onCamera}>
            <Camera aria-hidden="true" className="size-5" />
            Tirar foto agora
          </Button>
          <PhotoPicker size="lg" variant="outline" onPick={onPick} />
        </div>
        <div className="mt-14 grid gap-10 border-t border-linha pt-8 sm:grid-cols-2">
          <div>
            <h2 className="titulo-3">Para a leitura dar certo</h2>
            <ul className="mt-4 space-y-2 text-cinza">
              {tips.map((tip) => (
                <li key={tip}>{tip}</li>
              ))}
            </ul>
          </div>
          <div>
            <h2 className="titulo-3">Sua foto é sua</h2>
            <p className="mt-4 text-cinza">
              A medição acontece no seu aparelho. A foto só é enviada a um serviço externo se você autorizar, e o site não
              guarda nem publica nenhuma imagem. Não há reconhecimento de identidade.
            </p>
          </div>
        </div>
      </div>
      <ExampleReading sizes="(min-width: 64rem) 38vw, 100vw" className="lg:col-span-5" />
    </div>
  )
}
