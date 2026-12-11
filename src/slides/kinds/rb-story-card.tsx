import { AnimatePresence, motion } from 'framer-motion'
import { useCalm } from '@/ui/motion'
import { Bookmark } from 'lucide-react'
import { useState } from 'react'
import { Icon } from '@/ui/Icon'
import type { IconName } from '@/domain/icons'
import { useCue, useSound } from '../player/use-sound'
import { Balloon, Confetti, Heart, PETALS, Squiggles } from '../ribbly/art'
import { useRbPalette } from '../ribbly/look'
import { Btn, editable, Sheet, Stage, T, TapMark, u } from '../ribbly/ui'
import { fill } from '../ribbly/vars'
import { Appear, ease, spring } from './motion'
import type { Props } from './shared'

/** El sticker del sobre (eje `sello`). */
function sealIcon(sello: string | undefined): IconName {
  if (sello === 'corazon') return 'corazon'
  if (sello === 'estrella') return 'estrella'
  if (sello === 'regalo') return 'regalo'
  return 'torta'
}

/**
 * Pareja: la carta en una hoja que sube desde el sobre abierto. Rayada, salvo
 * que quien regala elija otro papel (eje `papel`, LETTER_PAPERS).
 */
function Letter({
  name,
  text,
  sender,
  calm,
  papel,
  ctx,
}: {
  name: string
  text: string
  sender: string
  calm: boolean | null
  papel?: string
  ctx: Props<'story.card'>['ctx']
}) {
  const size = text.length > 210 ? 17 : text.length > 150 ? 18.5 : 20
  return (
    <motion.div
      className="rb-letter-wrap"
      initial={{ opacity: 0, y: 40 }}
      animate={{ opacity: 1, y: 0, transition: spring.soft }}
      exit={{ opacity: 0, y: 30, transition: { duration: 0.22 } }}
    >
      <motion.div
        className="rb-letter"
        data-papel={papel && papel !== 'original' ? papel : undefined}
        {...editable(ctx, '', 'papel')}
        initial={calm ? false : { y: '42%' }}
        animate={{ y: '0%' }}
        transition={{ duration: 0.9, delay: 0.2, ease: ease.out }}
      >
        <p
          className="rb-hand"
          style={{ color: 'var(--rb-coral)', fontWeight: 700, fontSize: u(28), textAlign: 'left' }}
        >
          {name}:
        </p>
        <motion.p
          className="rb-card-text rb-letter-text"
          style={{ fontSize: u(size) }}
          {...editable(ctx, 'text')}
          initial={calm ? false : { clipPath: 'inset(0 0 100% 0)' }}
          animate={{ clipPath: 'inset(0 0 0% 0)' }}
          transition={{ duration: 2.2, delay: 1, ease: 'linear' }}
        >
          {text}
        </motion.p>
        <motion.p
          className="rb-hand"
          style={{ color: 'var(--rb-coral)', fontSize: u(23), textAlign: 'right' }}
          initial={{ opacity: 0, x: -10 }}
          animate={{ opacity: 1, x: 0 }}
          transition={{ duration: 0.5, delay: calm ? 0 : 3.1 }}
          {...editable(ctx, '@senderName')}
        >
          — {sender}
        </motion.p>
        <Heart
          still
          color="#F44E63"
          style={{ position: 'absolute', left: u(26), bottom: u(52), width: u(30) }}
        />
      </motion.div>
      <div className="rb-pocket" aria-hidden />
    </motion.div>
  )
}

/**
 * 04 · Tarjeta de cumple (o dedicatoria, en Pareja). Dos vistas: el sobre cerrado (se abre tocando el
 * sticker) y la tarjeta, que se despliega como una de papel: el lomo de color
 * y la hoja con la carta escrita por quien regala.
 */
export function StoryCard({ theme, buyer, ctx }: Props<'story.card'>) {
  const active = ctx.active
  const calm = useCalm()
  const palette = useRbPalette()
  const pareja = theme.look === 'pareja'
  const [open, setOpen] = useState(false)
  const [saving, setSaving] = useState(false)
  // Si se va de la pantalla, la tarjeta vuelve a su sobre.
  if (!active && open) setOpen(false)
  // En el editor, elegir un papel abre la carta y elegir un sticker la vuelve
  // al sobre: el papel solo se ve abierta y el sticker solo cerrada, y si no,
  // el cambio parecía no hacer nada.
  const [shown, setShown] = useState({ papel: ctx.style.papel, sello: ctx.style.sello })
  if (shown.papel !== ctx.style.papel || shown.sello !== ctx.style.sello) {
    setShown({ papel: ctx.style.papel, sello: ctx.style.sello })
    if (ctx.editing && active) setOpen(shown.papel !== ctx.style.papel)
  }

  const play = useSound()
  const openCard = () => {
    setOpen(true)
    // El sticker del sobre que se despega.
    play('peel')
  }
  // El sobre que se desliza; abierta, la cartulina que se despliega, la tinta
  // mágica mientras se escribe la carta y la firma.
  useCue(active && !open, 'slide', 0.35)
  useCue(open, 'unfold', 0.2)
  useCue(open && !calm, 'write', 0.95, { duration: 2.2 })
  useCue(open && !calm, 'signature', 3)

  const text = buyer.text.trim() || fill(theme.defaultText, ctx.vars)
  const spine = ctx.vars.edad ? fill(theme.spine, ctx.vars) : ''
  const textSize = text.length > 210 ? 17.5 : text.length > 150 ? 19 : 20.5

  return (
    <Stage
      tone="soft"
      bg={
        pareja
          ? 'linear-gradient(170deg, #FFE4E9 0%, #FFCCD5 55%, #F7A8B8 100%)'
          : 'linear-gradient(170deg, #F2FAFE 0%, #EDE6F7 60%, #F9D9E2 100%)'
      }
      className={pareja ? 'is-pareja' : ''}
    >
      <div className="rb-bg">
        {pareja ? (
          <Confetti seed={4} count={14} petals colors={PETALS} opacity={0.8} />
        ) : (
          <>
            <Confetti seed={4} count={16} opacity={0.8} />
            <Squiggles />
          </>
        )}
      </div>

      <div className="rb-body" style={{ color: 'var(--rb-noche)' }}>
        <Appear
          as="p"
          active={active}
          y={10}
          className="rb-kicker"
          style={{ color: pareja ? 'var(--rb-coral)' : 'var(--rb-cielo-p)', marginTop: u(8) }}
        >
          <T text={theme.kicker} ctx={ctx} />
        </Appear>
        <Appear
          as="h2"
          active={active}
          delay={0.1}
          className="rb-title"
          style={{
            fontWeight: 700,
            fontSize: u(29),
            marginTop: u(4),
            color: pareja ? 'var(--rb-coral)' : undefined,
          }}
        >
          <T text={theme.title} ctx={ctx} />
        </Appear>
        <Appear
          as="p"
          active={active}
          delay={0.2}
          className="rb-hand"
          style={{ color: pareja ? '#F7798A' : 'var(--rb-coral)', fontSize: u(21) }}
        >
          <T text={theme.subtitle} ctx={ctx} />
        </Appear>

        <div className="rb-grow" style={{ margin: `${u(10)} 0` }}>
          <AnimatePresence mode="wait" initial={false}>
            {!open ? (
              <motion.div
                key="sobre"
                initial={{ opacity: 0, y: 40, rotate: -8, scale: 0.9 }}
                animate={{
                  opacity: active ? 1 : 0,
                  y: active ? 0 : 40,
                  rotate: -3,
                  scale: 1,
                  transition: { ...spring.bouncy, delay: active ? 0.3 : 0 },
                }}
                exit={{
                  opacity: 0,
                  y: 60,
                  rotate: 4,
                  scale: 0.86,
                  transition: { duration: 0.28, ease: ease.inOut },
                }}
              >
                {/* El lápiz del sobre cerrado edita la carta y su sticker: si no,
                    la carta solo se encontraba en «Más opciones», debajo del
                    teléfono. Sigue moviéndose como `sello` (su maqueta guardada). */}
                <div
                  className={`rb-envelope ${pareja ? 'is-cream' : ''}`}
                  {...editable(ctx, '', 'sello')}
                  {...(ctx.editing ? { 'data-edit': 'text' } : {})}
                >
                  {!pareja && (
                    <div className="rb-stamp">
                      <Icon name="globo" size={u(30)} />
                    </div>
                  )}
                  <motion.button
                    type="button"
                    className={`rb-seal ${pareja ? 'is-wax' : ''}`}
                    onClick={openCard}
                    aria-label={pareja ? 'Abrir la carta' : 'Abrir la tarjeta'}
                    whileTap={{ scale: 0.88 }}
                  >
                    {pareja && (!ctx.style.sello || ctx.style.sello === 'original') ? (
                      <Heart still color="#FF8A9A" style={{ width: u(28) }} />
                    ) : (
                      <Icon name={sealIcon(ctx.style.sello)} size={u(38)} />
                    )}
                  </motion.button>
                  <TapMark style={{ left: '50%', top: '62%', zIndex: 4 }} />
                  {theme.envelopeLine && (
                    <p
                      className="rb-hand"
                      style={{
                        position: 'absolute',
                        left: u(18),
                        right: u(18),
                        bottom: u(14),
                        textAlign: 'left',
                        fontSize: u(21),
                        transform: 'rotate(-2deg)',
                        zIndex: 2,
                      }}
                    >
                      <T text={theme.envelopeLine} ctx={ctx} />
                    </p>
                  )}
                </div>
              </motion.div>
            ) : pareja ? (
              <Letter
                key="carta"
                name={ctx.recipientName || 'Para vos'}
                text={text}
                sender={ctx.senderName}
                calm={calm}
                papel={ctx.style.papel}
                ctx={ctx}
              />
            ) : (
              <motion.div
                key="tarjeta"
                className="rb-card"
                data-papel={
                  ctx.style.papel && ctx.style.papel !== 'original' ? ctx.style.papel : undefined
                }
                initial={{ opacity: 0, scale: 0.7, y: 40, rotate: -6 }}
                animate={{ opacity: 1, scale: 1, y: 0, rotate: -1.5, transition: spring.bouncy }}
                exit={{ opacity: 0, scale: 0.8, y: 30, transition: { duration: 0.22 } }}
              >
                <div className="rb-card-spine">
                  <Balloon
                    color={palette?.balloons[1] ?? '#F44E63'}
                    style={{ left: '12%', top: '8%', width: u(46) }}
                    duration={5}
                  />
                  <Balloon
                    color={palette?.balloons[2] ?? '#4FC3F7'}
                    style={{ left: '48%', top: '19%', width: u(40) }}
                    duration={6}
                    delay={-2}
                    tilt={4}
                  />
                  {spine && <span className="rb-card-age">{spine}</span>}
                </div>
                {/* La hoja se abre como la tapa de una tarjeta. */}
                <motion.div
                  className="rb-card-page"
                  {...editable(ctx, '', 'papel')}
                  initial={calm ? false : { rotateY: -115 }}
                  animate={{ rotateY: 0 }}
                  transition={{ duration: 0.9, delay: 0.25, ease: ease.out }}
                >
                  <p
                    className="rb-hand"
                    style={{
                      color: 'var(--rb-coral)',
                      fontWeight: 700,
                      fontSize: u(28),
                      textAlign: 'left',
                    }}
                  >
                    {ctx.recipientName || 'Para vos'}:
                  </p>
                  {/* La carta se va "escribiendo": aparece de arriba hacia abajo. */}
                  <motion.p
                    className="rb-card-text"
                    style={{ fontSize: u(textSize) }}
                    {...editable(ctx, 'text')}
                    initial={calm ? false : { clipPath: 'inset(0 0 100% 0)' }}
                    animate={{ clipPath: 'inset(0 0 0% 0)' }}
                    transition={{ duration: 2.2, delay: 0.95, ease: 'linear' }}
                  >
                    {text}
                  </motion.p>
                  <motion.p
                    className="rb-hand"
                    style={{
                      color: 'var(--rb-coral)',
                      fontSize: u(23),
                      textAlign: 'right',
                      marginTop: u(6),
                    }}
                    initial={{ opacity: 0, x: -10 }}
                    animate={{ opacity: 1, x: 0 }}
                    transition={{ duration: 0.5, delay: calm ? 0 : 3 }}
                    {...editable(ctx, '@senderName')}
                  >
                    — {ctx.senderName}
                  </motion.p>
                </motion.div>
              </motion.div>
            )}
          </AnimatePresence>
        </div>

        <AnimatePresence mode="wait" initial={false}>
          {!open ? (
            <motion.div
              key="acciones-sobre"
              className="rb-actions"
              style={{ marginTop: 0 }}
              initial={{ opacity: 0, y: 16 }}
              animate={{ opacity: active ? 1 : 0, y: 0, transition: { delay: 0.6 } }}
              exit={{ opacity: 0, transition: { duration: 0.15 } }}
            >
              <p
                className="rb-chip"
                style={{ fontWeight: 500, fontSize: u(13.5), padding: `${u(9)} ${u(16)}` }}
              >
                <T text={theme.hint} ctx={ctx} />
              </p>
              <Btn variant="primary" mods="is-flat" onClick={openCard} cue={null}>
                <T text={theme.openLabel} ctx={ctx} />
              </Btn>
            </motion.div>
          ) : (
            <motion.div
              key="acciones-tarjeta"
              className="rb-actions is-row"
              style={{ marginTop: 0 }}
              initial={{ opacity: 0, y: 16 }}
              animate={{ opacity: 1, y: 0, transition: { delay: 0.5 } }}
              exit={{ opacity: 0, transition: { duration: 0.15 } }}
            >
              <Btn variant="white" onClick={() => setOpen(false)} style={{ fontSize: u(15) }}>
                <T text={theme.closeLabel} ctx={ctx} />
              </Btn>
              <Btn
                variant="primary"
                mods="is-flat"
                onClick={() => setSaving(true)}
                style={{ fontSize: u(15) }}
              >
                <Bookmark size={16} fill="currentColor" />
                <T text={theme.saveLabel} ctx={ctx} />
              </Btn>
            </motion.div>
          )}
        </AnimatePresence>
      </div>

      <Sheet
        open={saving}
        onClose={() => setSaving(false)}
        icon={<Icon name="camara" size="1em" large />}
        title={pareja ? 'Guardá tu carta' : 'Guardá tu tarjeta'}
      >
        Hacé una <strong>captura de pantalla</strong> con la {pareja ? 'carta' : 'tarjeta'} abierta
        y te queda guardada en tus fotos, lista para volver a leerla cuando quieras.
      </Sheet>
    </Stage>
  )
}
