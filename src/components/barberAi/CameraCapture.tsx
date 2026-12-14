import { useEffect, useRef, useState } from 'react'
import { Button } from '@/components/ui/Button'
import { Notice } from '@/components/ui/Feedback'
import { PhotoPicker } from './PhotoPicker'

type Failure = 'sem-suporte' | 'negada' | 'ausente' | 'ocupada'

const FAILURE_TEXT: Record<Failure, string> = {
  'sem-suporte': 'Este navegador não libera a câmera nesta página. Envie uma foto da galeria.',
  negada: 'O acesso à câmera foi negado. Libere a câmera nas permissões do navegador ou envie uma foto da galeria.',
  ausente: 'Nenhuma câmera foi encontrada. Envie uma foto da galeria.',
  ocupada: 'A câmera não abriu. Feche outros aplicativos que possam estar usando e tente de novo, ou envie uma foto da galeria.',
}

function failureOf(error: unknown): Failure {
  const name = error instanceof DOMException ? error.name : ''
  if (name === 'NotAllowedError' || name === 'SecurityError') return 'negada'
  if (name === 'NotFoundError' || name === 'OverconstrainedError') return 'ausente'
  return 'ocupada'
}

/** Contorno do rosto num quadro de 400 por 500. */
const GUIDE = 'M200 105C118 105 90 170 90 245C90 335 140 410 200 410C260 410 310 335 310 245C310 170 282 105 200 105Z'

interface CameraCaptureProps {
  /** `extras`: quadros tirados logo depois do principal, para medir o rosto mais de uma vez. */
  onCapture: (photo: Blob, extras: Blob[]) => void
  onPick: (file: File) => void
  onCancel: () => void
}

/** Quadros por foto e o intervalo entre eles: menos de um segundo parado. */
const FRAMES = 5
const FRAME_GAP_MS = 150

/** Imagem vazia: sem ela, o Android desenha um botão de tocar cinza até a câmera abrir. */
const EMPTY_POSTER = 'data:image/gif;base64,R0lGODlhAQABAIAAAAAAAP///yH5BAEAAAAALAAAAAABAAEAAAIBRAA7'

export function CameraCapture({ onCapture, onPick, onCancel }: CameraCaptureProps) {
  const video = useRef<HTMLVideoElement>(null)
  const [ready, setReady] = useState(false)
  const [failure, setFailure] = useState<Failure | null>(null)
  const [attempt, setAttempt] = useState(0)
  const [shooting, setShooting] = useState(false)

  useEffect(() => {
    let stream: MediaStream | undefined
    let closed = false
    const stop = () => stream?.getTracks().forEach((track) => track.stop())
    async function open() {
      // Fora de HTTPS, o navegador nem oferece a câmera.
      if (!navigator.mediaDevices?.getUserMedia) return setFailure('sem-suporte')
      try {
        stream = await navigator.mediaDevices.getUserMedia({
          audio: false,
          video: { facingMode: 'user', width: { ideal: 1920 }, height: { ideal: 1440 } },
        })
        if (closed) return stop()
        if (video.current) video.current.srcObject = stream
      } catch (error) {
        if (!closed) setFailure(failureOf(error))
      }
    }
    void open()
    return () => {
      closed = true
      stop()
    }
  }, [attempt])

  const grab = () =>
    new Promise<Blob | null>((resolve) => {
      const source = video.current
      if (!source?.videoWidth) return resolve(null)
      const canvas = document.createElement('canvas')
      canvas.width = source.videoWidth
      canvas.height = source.videoHeight
      // Sem espelhar: o resultado mostra o lado certo do risco e do degradê.
      canvas.getContext('2d')?.drawImage(source, 0, 0)
      canvas.toBlob(resolve, 'image/jpeg', 0.94)
    })

  const capture = async () => {
    setShooting(true)
    const frames: Blob[] = []
    for (let i = 0; i < FRAMES; i++) {
      if (i > 0) await new Promise((resolve) => setTimeout(resolve, FRAME_GAP_MS))
      const frame = await grab()
      if (frame) frames.push(frame)
    }
    setShooting(false)
    const [first, ...extras] = frames
    if (first) onCapture(first, extras)
  }

  return (
    <div className="faixa flex flex-col items-center pt-10 pb-20 md:pt-14">
      <h1 className="titulo-2 text-center">Encaixe o rosto no contorno</h1>
      <p className="mt-3 mb-8 max-w-[46ch] text-center text-cinza">
        Olhe para a câmera, com a luz de frente e a cabeça reta. A câmera tira cinco fotos seguidas para medir com mais
        precisão: fique parado até terminar.
      </p>
      {failure ? (
        <div className="w-full max-w-lg">
          <Notice tone="error">{FAILURE_TEXT[failure]}</Notice>
          <div className="mt-6 flex flex-wrap gap-3">
            <PhotoPicker onPick={onPick} />
            {failure !== 'sem-suporte' && (
              <Button
                variant="outline"
                onClick={() => {
                  setFailure(null)
                  setAttempt((n) => n + 1)
                }}
              >
                Tentar a câmera de novo
              </Button>
            )}
            <Button variant="ghost" onClick={onCancel}>
              Voltar
            </Button>
          </div>
        </div>
      ) : (
        <>
          <div className="relative aspect-4/5 h-[62svh] max-h-160 max-w-full overflow-hidden rounded-fio bg-grafite">
            <video
              ref={video}
              autoPlay
              muted
              playsInline
              poster={EMPTY_POSTER}
              aria-label="Imagem da câmera, espelhada"
              onLoadedData={() => setReady(true)}
              className="size-full -scale-x-100 object-cover"
            />
            <svg aria-hidden="true" viewBox="0 0 400 500" className="absolute inset-0 size-full">
              <path fillRule="evenodd" className="fill-preto/55" d={`M0 0H400V500H0Z${GUIDE}`} />
              <path className="fill-none stroke-ouro" strokeWidth="2" d={GUIDE} />
            </svg>
          </div>
          <div className="mt-6 flex flex-wrap justify-center gap-3">
            <Button size="lg" busy={!ready || shooting} onClick={() => void capture()}>
              {!ready ? 'Abrindo a câmera' : shooting ? 'Fique parado…' : 'Tirar foto'}
            </Button>
            <Button size="lg" variant="ghost" onClick={onCancel}>
              Cancelar
            </Button>
          </div>
        </>
      )}
    </div>
  )
}
