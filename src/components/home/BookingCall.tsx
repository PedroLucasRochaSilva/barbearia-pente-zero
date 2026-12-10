import { ButtonLink } from '@/components/ui/Button'
import { Photo } from '@/components/ui/Photo'

export function BookingCall() {
  return (
    <section aria-labelledby="chamada" className="relative isolate flex min-h-[34rem] items-end overflow-hidden md:min-h-[44rem]">
      <Photo name="salao" alt="" sizes="100vw" className="absolute inset-0 -z-20 size-full" />
      <div aria-hidden="true" className="absolute inset-0 -z-10 bg-linear-to-t from-preto via-preto/55 to-transparent" />
      <div className="faixa py-14 md:py-20">
        <h2 id="chamada" className="titulo-1">
          Escolha a hora. <span className="block">A cadeira espera.</span>
        </h2>
        <p className="mt-6 max-w-[46ch] text-lg text-branco/85">
          Serviço, barbeiro, dia e telefone. Sem cadastro e sem pagamento antecipado.
        </p>
        <ButtonLink to="/agendar" size="lg" className="mt-8">
          Agendar horário
        </ButtonLink>
      </div>
    </section>
  )
}
