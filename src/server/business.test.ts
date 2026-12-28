import { describe, expect, it } from 'vitest'
import { publicBusiness } from './catalog'

describe('publicBusiness', () => {
  it('no muestra los datos de muestra (de cuando se llamaba Boxie)', () => {
    const shown = publicBusiness({
      name: 'Boxie Digital',
      supportEmail: 'ayuda@boxiedigital.com.ar',
      whatsapp: '+54 9 11 5555-0100',
      instagram: '@boxie.app',
    })
    expect(JSON.stringify(shown).toLowerCase()).not.toContain('boxie')
    expect(shown.supportEmail).toContain('@')
    expect(shown.whatsapp).toBe('')
  })

  it('usa lo que cargó el panel', () => {
    expect(publicBusiness({ whatsapp: '5491122334455' }).whatsapp).toBe('5491122334455')
  })
})
