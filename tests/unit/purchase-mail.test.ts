import { describe, expect, it } from 'vitest'
import { site } from '@/content/site'
import { editorAccessEmail } from '@/server/mail/templates'

const base = {
  buyerName: 'Sofía Pérez',
  themeName: 'Pareja',
  editorUrl: 'https://ribbly.test/editor/abc',
  code: 'K7M2Q9XD',
  expiresAt: new Date('2027-01-13T15:00:00Z'),
}

describe('mail de compra', () => {
  it('enlaza los Términos con su versión y su fecha (cláusula 3.5)', () => {
    const mail = editorAccessEmail(base)
    const { termsVersion } = site.legal
    expect(mail.html).toContain('/legales/terminos"')
    expect(mail.html).toContain(`versión ${termsVersion}, vigente desde el 12 de diciembre de 2026`)
    expect(mail.text).toMatch(/Términos y Condiciones .*: https?:\/\/.+\/legales\/terminos/)
  })

  it('el link nuevo para editar también los nombra', () => {
    expect(editorAccessEmail({ ...base, resent: true }).text).toContain('/legales/terminos')
  })
})
