import { Camera } from 'lucide-react'
import { useNavigate } from 'react-router'
import { ExampleReading } from '@/components/barberAi/ExampleReading'
import { PhotoPicker } from '@/components/barberAi/PhotoPicker'
import { openWithCamera, openWithFile } from '@/components/barberAi/session'
import { Reveal } from '@/components/motion/Reveal'
import { Button } from '@/components/ui/Button'

export function BarberAiCall() {
  const navigate = useNavigate()
  return (
    <section aria-labelledby="barber-ai" className="secao border-t border-linha">
      <div className="faixa grid items-center gap-x-16 gap-y-12 lg:grid-cols-12">
        <Reveal className="lg:order-last lg:col-span-5">
          <ExampleReading sizes="(min-width: 64rem) 38vw, 100vw" />
        </Reveal>
        <div className="lg:col-span-7">
          <h2 id="barber-ai" className="titulo-2 max-w-[16ch]">
            DESCUBRA O CORTE IDEAL PARA VOCÊ
          </h2>
          <p className="mt-6 max-w-[50ch] text-lg text-cinza">
            Deixe nossa inteligência artificial analisar suas características e descobrir quais estilos combinam mais com
            você.
          </p>
          <div className="mt-8 flex flex-wrap gap-3">
            <Button
              size="lg"
              onClick={() => {
                openWithCamera()
                void navigate('/barber-ai')
              }}
            >
              <Camera aria-hidden="true" className="size-5" />
              Tirar foto agora
            </Button>
            <PhotoPicker
              size="lg"
              variant="outline"
              onPick={(file) => {
                openWithFile(file)
                void navigate('/barber-ai')
              }}
            />
          </div>
          <p className="mt-6 max-w-[50ch] text-[0.9375rem] text-cinza">
            Você vê a foto antes de qualquer análise. Ela só sai do seu aparelho se você autorizar.
          </p>
        </div>
      </div>
    </section>
  )
}
