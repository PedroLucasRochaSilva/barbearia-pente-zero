import { useEffect, useRef } from 'react'
import { CameraCapture } from '@/components/barberAi/CameraCapture'
import { Intro } from '@/components/barberAi/Intro'
import { PhotoReview } from '@/components/barberAi/PhotoReview'
import { Result } from '@/components/barberAi/Result'
import { Scanning } from '@/components/barberAi/Scanning'
import { useBarberAi } from '@/components/barberAi/useBarberAi'
import { pageSeo } from '@/config/seo'
import { useAsync } from '@/hooks/useAsync'
import { useSeo } from '@/hooks/useSeo'
import { getServerStatus } from '@/lib/barberAiApi'

export function Component() {
  useSeo(pageSeo['/barber-ai']!)
  const { stage, shot, preferences, simulations, ...ai } = useBarberAi()
  const { data: status } = useAsync(getServerStatus)

  // A cada etapa a tela inteira muda: volta ao topo e leva o leitor de tela junto.
  const region = useRef<HTMLDivElement>(null)
  const shown = useRef(stage.name)
  useEffect(() => {
    if (shown.current === stage.name) return
    shown.current = stage.name
    window.scrollTo({ top: 0, behavior: 'instant' })
    region.current?.focus({ preventScroll: true })
  }, [stage.name])

  const openCamera = () => ai.go({ name: 'camera' })
  const pick = (file: File) => ai.choose({ file, source: 'arquivo' })
  const review = () => ai.go(shot ? { name: 'foto', problem: null } : { name: 'inicio' })

  return (
    <div ref={region} key={stage.name} tabIndex={-1} className="animate-surgir outline-none">
      {stage.name === 'inicio' && <Intro onCamera={openCamera} onPick={pick} />}
      {stage.name === 'camera' && (
        <CameraCapture onCapture={(file, extras) => ai.choose({ file, source: 'camera', extras })} onPick={pick} onCancel={review} />
      )}
      {stage.name === 'foto' && shot && (
        <PhotoReview
          shot={shot}
          problem={stage.problem}
          preferences={preferences}
          aiAvailable={status?.analysis ?? false}
          onPreferences={ai.setPreferences}
          onAnalyze={(share) => void ai.analyze(shot, preferences, share)}
          onCamera={openCamera}
          onPick={pick}
          onErase={ai.erase}
        />
      )}
      {stage.name === 'analisando' && shot && (
        <Scanning shot={shot} step={stage.step} portrait={stage.portrait} onCancel={review} />
      )}
      {stage.name === 'resultado' && (
        <Result
          portrait={stage.portrait}
          analysis={stage.analysis}
          simulationAvailable={status?.simulation}
          simulations={simulations}
          onSimulated={ai.addSimulation}
          onAgain={review}
          onErase={ai.erase}
        />
      )}
    </div>
  )
}
