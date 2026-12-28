/**
 * Quiénes hacen Ribbly (/nosotros). Solo va lo confirmado: nombre y foto. Para
 * sumar un rol o una bio, la escribe cada uno; no se completa con textos de
 * relleno.
 */
export interface Founder {
  name: string
  /** Iniciales del avatar mientras no haya foto. */
  initials: string
  /** Color del avatar (uno de la marca). */
  color: string
  /** Foto cuadrada (/public o una URL de Supabase). null: avatar con iniciales. */
  photo: string | null
}

export const founders: Founder[] = [
  { name: 'Agustín del Puerto', initials: 'AP', color: '#F44E63', photo: null },
  { name: 'Santiago Almirón', initials: 'SA', color: '#C893D7', photo: null },
  { name: 'Damián Coronel', initials: 'DC', color: '#73CFEE', photo: null },
]
