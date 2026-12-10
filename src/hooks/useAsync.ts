import { useCallback, useEffect, useState } from 'react'

interface AsyncState<T> {
  data: T | undefined
  failed: boolean
  /** Verdadeiro só enquanto ainda não há nada para mostrar. */
  loading: boolean
  reload: () => void
}

/** Carrega dados e descarta respostas atrasadas. `load` precisa ser estável (useCallback). */
export function useAsync<T>(load: () => Promise<T>): AsyncState<T> {
  const [result, setResult] = useState<{ load: () => Promise<T>; data?: T; failed: boolean }>()
  const [attempt, setAttempt] = useState(0)

  useEffect(() => {
    let current = true
    load().then(
      (data) => current && setResult({ load, data, failed: false }),
      (error: unknown) => {
        console.error(error)
        if (current) setResult({ load, failed: true })
      },
    )
    return () => {
      current = false
    }
  }, [load, attempt])

  const reload = useCallback(() => setAttempt((n) => n + 1), [])
  const fresh = result?.load === load
  return { data: result?.data, failed: fresh && result.failed, loading: !result?.data && !(fresh && result.failed), reload }
}
