import { useState, type SubmitEvent } from 'react'
import { Link } from 'react-router'
import { Logo } from '@/components/layout/Logo'
import { Button } from '@/components/ui/Button'
import { Notice } from '@/components/ui/Feedback'
import { TextField } from '@/components/ui/Field'
import { getRepository, isDemoData } from '@/services'
import { UserFacingError } from '@/services/repository'

export function SignIn({ onSignedIn }: { onSignedIn: () => void }) {
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState<string | null>(null)

  async function handleSubmit(event: SubmitEvent<HTMLFormElement>) {
    event.preventDefault()
    const form = new FormData(event.currentTarget)
    setBusy(true)
    setError(null)
    try {
      await (await getRepository()).signIn(String(form.get('email') ?? ''), String(form.get('senha') ?? ''))
      onSignedIn()
    } catch (e) {
      setError(e instanceof UserFacingError ? e.message : 'Não foi possível entrar. Confira sua conexão.')
    } finally {
      setBusy(false)
    }
  }

  return (
    <main id="conteudo" tabIndex={-1} className="mx-auto grid min-h-svh w-full max-w-md content-center px-5 py-16 outline-none">
      <Link to="/" aria-label="Voltar ao site" className="justify-self-start py-2">
        <Logo />
      </Link>
      <h1 className="titulo-2 mt-10 mb-6">Painel da barbearia</h1>
      <form onSubmit={handleSubmit} className="space-y-6">
        {isDemoData ? (
          <Notice>
            Modo demonstração: o painel abre sem senha e só mostra o que foi salvo neste navegador. O login por e-mail entra
            em ação quando o site é ligado ao Supabase.
          </Notice>
        ) : (
          <>
            <TextField label="E-mail" name="email" type="email" autoComplete="username" spellCheck={false} required />
            <TextField label="Senha" name="senha" type="password" autoComplete="current-password" required />
          </>
        )}
        {error && <Notice tone="error">{error}</Notice>}
        <Button type="submit" size="lg" busy={busy} className="w-full">
          {isDemoData ? 'Abrir painel de demonstração' : 'Entrar'}
        </Button>
      </form>
    </main>
  )
}
