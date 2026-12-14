'use client'

import { AnimatePresence } from 'framer-motion'
import { Send } from 'lucide-react'
import Link from 'next/link'
import { useId, useState, type FormEvent } from 'react'
import { REQUEST_INFO, requestMessage, type SupportRequest } from '@/domain/support'
import { Button, ButtonLink } from '@/ui/Button'
import { Field, Input, Textarea } from '@/ui/form'
import { Notice, Spinner, spring } from '@/ui/motion'
import { SupportRequestError, supportApi, type Conversation } from '@/ui/support/client'

/**
 * El formulario de los botones de arrepentimiento y de baja: sin cuenta ni
 * registro. Abre una consulta de pagos marcada como trámite; el número de la
 * consulta es el código de identificación, que se muestra en el momento y
 * llega por mail.
 */
export function LegalRequestForm({ request }: { request: SupportRequest }) {
  const id = useId()
  const info = REQUEST_INFO[request]
  const [name, setName] = useState('')
  const [email, setEmail] = useState('')
  const [boxieCode, setBoxieCode] = useState('')
  const [operation, setOperation] = useState('')
  const [comment, setComment] = useState('')
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [fields, setFields] = useState<Record<string, string>>({})
  const [done, setDone] = useState<Conversation | null>(null)

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    const form = new FormData(event.currentTarget)
    setBusy(true)
    setError(null)
    setFields({})
    try {
      setDone(
        await supportApi.create({
          topic: 'pago',
          request,
          name,
          email,
          boxieCode,
          message: requestMessage(request, { operation, comment }),
          website: String(form.get('website') ?? ''),
        }),
      )
    } catch (e) {
      if (e instanceof SupportRequestError) {
        setError(e.message)
        setFields(e.fields)
      } else setError('No pudimos enviar el pedido. Probá de nuevo.')
    } finally {
      setBusy(false)
    }
  }

  if (done)
    return (
      <div role="status" className="space-y-4 text-center">
        <p className="text-sm font-bold tracking-wide text-neutral-500 uppercase">
          Código de tu trámite
        </p>
        <p className="font-display text-5xl font-bold tracking-wider text-ink">
          {done.ticket.number}
        </p>
        <p className="text-ink/70">
          Recibimos tu pedido de {info.noun}. Te mandamos este código a{' '}
          <strong className="break-all text-ink">{done.ticket.customerEmail}</strong>. Guardalo:
          sirve para cualquier consulta o reclamo sobre el trámite.
        </p>
        <ButtonLink href={`/soporte?consulta=${done.ticket.id}`} size="lg" block>
          Ver mi trámite
        </ButtonLink>
        <p className="text-xs text-ink/50">
          Una persona del equipo lo revisa y te responde por el chat del trámite. Te avisamos por
          mail cuando haya respuesta.
        </p>
      </div>
    )

  return (
    <form onSubmit={submit} className="space-y-4" noValidate>
      <div className="grid gap-4 sm:grid-cols-2">
        <Field label="Tu nombre" htmlFor={`${id}-name`} error={fields.name} required>
          <Input
            id={`${id}-name`}
            value={name}
            onChange={(e) => setName(e.target.value)}
            autoComplete="name"
            maxLength={80}
            required
            aria-invalid={Boolean(fields.name)}
          />
        </Field>
        <Field
          label="Mail de la compra"
          htmlFor={`${id}-email`}
          error={fields.email}
          hint={fields.email ? undefined : 'El que usaste al comprar.'}
          required
        >
          <Input
            id={`${id}-email`}
            type="email"
            inputMode="email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            autoComplete="email"
            maxLength={254}
            required
            aria-invalid={Boolean(fields.email)}
          />
        </Field>
      </div>

      <div className="grid gap-4 sm:grid-cols-2">
        <Field
          label="Código de tu Ribbly (opcional)"
          htmlFor={`${id}-code`}
          hint={fields.boxieCode ? undefined : 'Está en el mail de compra. Ej.: K7M2-Q9XD'}
          error={fields.boxieCode}
        >
          <Input
            id={`${id}-code`}
            value={boxieCode}
            onChange={(e) => setBoxieCode(e.target.value.toUpperCase())}
            autoComplete="off"
            maxLength={12}
            placeholder="XXXX-XXXX"
            className="font-mono tracking-wider uppercase placeholder:font-sans placeholder:tracking-normal"
            aria-invalid={Boolean(fields.boxieCode)}
          />
        </Field>
        <Field
          label="N.º de operación (opcional)"
          htmlFor={`${id}-operation`}
          hint="El de Mercado Pago, si lo tenés a mano."
        >
          <Input
            id={`${id}-operation`}
            value={operation}
            onChange={(e) => setOperation(e.target.value)}
            inputMode="numeric"
            autoComplete="off"
            maxLength={40}
          />
        </Field>
      </div>

      <Field label="Algo más que quieras contarnos (opcional)" htmlFor={`${id}-comment`}>
        <Textarea
          id={`${id}-comment`}
          value={comment}
          onChange={(e) => setComment(e.target.value)}
          rows={3}
          maxLength={3000}
        />
      </Field>

      {/* Trampa para bots: los humanos no ven este campo. */}
      <input
        type="text"
        name="website"
        tabIndex={-1}
        autoComplete="off"
        className="hidden"
        aria-hidden
      />

      <AnimatePresence initial={false}>
        {error && (
          <Notice.p
            role="alert"
            className="overflow-hidden rounded-xl bg-red-50 px-3 text-sm text-red-700"
            initial={{ opacity: 0, height: 0, paddingTop: 0, paddingBottom: 0 }}
            animate={{ opacity: 1, height: 'auto', paddingTop: 10, paddingBottom: 10 }}
            exit={{ opacity: 0, height: 0, paddingTop: 0, paddingBottom: 0 }}
            transition={spring.soft}
          >
            {error}
          </Notice.p>
        )}
      </AnimatePresence>

      <Button type="submit" block size="lg" disabled={busy}>
        {busy ? (
          <>
            <Spinner className="size-5" /> Enviando…
          </>
        ) : (
          <>
            <Send className="size-5" aria-hidden /> Enviar pedido de {info.noun}
          </>
        )}
      </Button>
      <p className="text-center text-xs leading-relaxed text-ink/50">
        Sin cuenta ni registro. Te damos el código del trámite apenas lo envíes y te lo mandamos por
        mail. Usamos tus datos solo para este trámite (
        <Link href="/legales/privacidad" className="underline underline-offset-2">
          privacidad
        </Link>
        ).
      </p>
    </form>
  )
}
