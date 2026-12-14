import { describe, expect, it } from 'vitest'
import { supportTicketCreatedEmail } from '@/server/mail/templates'

const base = {
  name: 'Sofía Pérez',
  number: 1042,
  subject: 'x',
  url: 'https://ribbly.test/soporte/abc',
}

describe('mail de una consulta nueva', () => {
  it('un trámite de arrepentimiento da el código de identificación y habla del reintegro', () => {
    const mail = supportTicketCreatedEmail({ ...base, request: 'arrepentimiento' })
    expect(mail.subject).toBe('Código de tu trámite de arrepentimiento: 1042')
    expect(mail.text).toContain('El código de identificación de tu trámite es: 1042')
    expect(mail.text).toContain('mismo medio de pago')
    expect(mail.html).toContain('¡Hola, Sofía!')
  })

  it('la baja da el código pero no promete reintegro', () => {
    const mail = supportTicketCreatedEmail({ ...base, request: 'baja' })
    expect(mail.subject).toBe('Código de tu trámite de baja de servicio: 1042')
    expect(mail.text).not.toContain('reintegro')
  })

  it('una consulta común no cambia', () => {
    expect(supportTicketCreatedEmail(base).subject).toBe('Recibimos tu consulta #1042')
  })
})
