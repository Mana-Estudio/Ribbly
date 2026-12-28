import { beforeEach, describe, expect, it, vi } from 'vitest'
import type * as DbClient from '@/server/db/client'

/** Lo que hace el servidor con la respuesta de apply_payment (la transacción se prueba en tests/db). */

vi.hoisted(() => {
  Object.assign(process.env, {
    NEXT_PUBLIC_SITE_URL: 'https://ribbly.test/',
    NEXT_PUBLIC_SUPABASE_URL: 'https://db.ribbly.test',
    NEXT_PUBLIC_SUPABASE_ANON_KEY: 'anon',
    SUPABASE_SERVICE_ROLE_KEY: 'service',
    SESSION_SECRET: 'x'.repeat(40),
    TOKEN_ENCRYPTION_KEY: Buffer.alloc(32, 7).toString('base64'),
    MP_ACCESS_TOKEN: 'APP_USR-test',
  })
})

const rpc = vi.hoisted(() => vi.fn())
const log = vi.hoisted(() => ({ info: vi.fn(), warn: vi.fn(), error: vi.fn(), debug: vi.fn() }))
vi.mock('@/server/log', () => ({ log }))
vi.mock('@/server/db/client', async (importOriginal) => ({
  ...(await importOriginal<typeof DbClient>()),
  serviceDb: () => ({ rpc }),
}))

const { applyPaymentNotice } = await import('@/server/payments')
const { siteUrl } = await import('@/server/env')

const notice = {
  orderId: '3f2a1b9c-1111-4222-8333-444455556666',
  provider: 'mercadopago',
  paymentId: '123',
  status: 'approved',
  amountCents: 100,
  currency: 'ARS',
  source: 'webhook',
} as const

const answer = (outcome: string) =>
  rpc.mockResolvedValue({ data: [{ outcome, boxie_id: null, created: false }], error: null })

beforeEach(() => vi.clearAllMocks())

describe('applyPaymentNotice', () => {
  it.each(['amount_mismatch', 'order_cancelled', 'double_payment', 'order_not_found'])(
    'avisa si se cobró y no se entregó: %s',
    async (outcome) => {
      answer(outcome)
      await applyPaymentNotice(notice)
      expect(log.error).toHaveBeenCalledWith(
        expect.stringContaining('sin entregar'),
        undefined,
        expect.objectContaining({ outcome, orderId: notice.orderId, source: 'webhook' }),
      )
    },
  )

  it.each(['duplicate', 'already_paid'])('no avisa por un aviso repetido: %s', async (outcome) => {
    answer(outcome)
    await applyPaymentNotice(notice)
    expect(log.error).not.toHaveBeenCalled()
  })
})

describe('siteUrl', () => {
  it('no deja barras dobles en los links de los mails', () => {
    expect(siteUrl()).toBe('https://ribbly.test')
    expect(`${siteUrl()}/cuenta`).toBe('https://ribbly.test/cuenta')
    expect(siteUrl('/editor/abc')).toBe('https://ribbly.test/editor/abc')
  })
})
