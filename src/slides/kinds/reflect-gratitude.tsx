import { AnimatePresence, motion } from 'framer-motion'
import { ArrowRight } from 'lucide-react'
import { useState } from 'react'
import { Emoji, EmojiText } from '@/ui/Icon'
import { RichText } from '../RichText'
import { useSound } from '../player/use-sound'
import { Appear, ease, Pop, spring } from './motion'
import { useSequence, type Props } from './shared'

type View = 'intro' | 'questions' | 'outro'

const fade = {
  initial: { opacity: 0 },
  animate: { opacity: 1, transition: { duration: 0.6 } },
  exit: { opacity: 0, transition: { duration: 0.3 } },
}

export function ReflectGratitude({ theme, ctx }: Props<'reflect.gratitude'>) {
  const [view, setView] = useState<View>('intro')
  const [step, setStep] = useState(0)
  const [answer, setAnswer] = useState('')
  const play = useSound()
  const introStep = useSequence(ctx.active && view === 'intro', [1500, 4500])
  const questions = theme.questions.length
    ? theme.questions
    : [{ icon: 'destellos', label: '', question: '', placeholder: '' }]
  const question = questions[step] ?? questions[0]!
  const canGo = answer.trim().length >= 2

  const next = () => {
    if (step < questions.length - 1) {
      play('note', { step })
      setAnswer('')
      setStep(step + 1)
    } else {
      play('success')
      setView('outro')
    }
  }

  return (
    <div
      style={{
        width: '100%',
        height: '100%',
        background: 'linear-gradient(180deg, var(--bx-ink) 0%, #1a1520 100%)',
        color: 'white',
        position: 'relative',
        overflow: 'hidden',
        display: 'flex',
        flexDirection: 'column',
      }}
    >
      <div
        style={{
          position: 'absolute',
          inset: 0,
          display: 'grid',
          gridTemplateColumns: 'repeat(5, 1fr)',
          gridTemplateRows: 'repeat(8, 1fr)',
          opacity: 0.03,
          pointerEvents: 'none',
          zIndex: 0,
        }}
        aria-hidden
      >
        {Array.from({ length: 40 }, (_, i) => (
          <div key={i} style={{ display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
            <img
              src={ctx.logoUrl}
              alt=""
              style={{
                width: 25,
                transform: `rotate(${i % 2 === 0 ? 15 : -15}deg)`,
                filter: 'grayscale(1) brightness(2)',
              }}
            />
          </div>
        ))}
      </div>
      <Appear
        as="img"
        active={ctx.active}
        y={-16}
        src={ctx.logoUrl}
        alt="Ribbly"
        style={{
          position: 'absolute',
          top: 40,
          left: 0,
          right: 0,
          margin: 'auto',
          width: 130,
          zIndex: 10,
          filter: 'drop-shadow(0 0 20px rgba(0,0,0,0.5))',
        }}
      />

      <AnimatePresence mode="wait" initial={false}>
        {view === 'intro' && (
          <motion.div
            key="intro"
            {...fade}
            style={{
              flex: 1,
              display: 'flex',
              flexDirection: 'column',
              alignItems: 'center',
              justifyContent: 'center',
              padding: 30,
              textAlign: 'center',
              zIndex: 2,
              position: 'relative',
            }}
          >
            <div style={{ height: 100 }} />
            <Appear active={ctx.active} y={20} duration={1}>
              <div style={{ fontSize: '3rem', marginBottom: 20 }}>
                <Emoji value={theme.introEmoji} size="1.15em" large />
              </div>
              <h2 style={{ fontSize: '1.8rem', fontWeight: 'bold', marginBottom: 10 }}>
                <EmojiText text={theme.introTitle} />
              </h2>
            </Appear>
            <Appear
              as="p"
              active={ctx.active && introStep >= 1}
              y={20}
              duration={1}
              style={{
                fontSize: '1.1rem',
                lineHeight: 1.6,
                color: 'rgba(255,255,255,0.8)',
                maxWidth: 300,
              }}
            >
              <RichText value={theme.introText} />
            </Appear>
            <Pop active={ctx.active && introStep >= 2} from={0.8} y={10} style={{ marginTop: 40 }}>
              <motion.button
                type="button"
                onClick={() => {
                  play('tap')
                  setView('questions')
                }}
                whileHover={{ y: -2 }}
                whileTap={{ scale: 0.95 }}
                transition={spring.snappy}
                style={{
                  background: 'var(--bx-primary)',
                  color: 'white',
                  border: 'none',
                  padding: '15px 40px',
                  borderRadius: 50,
                  fontSize: '1rem',
                  fontWeight: 'bold',
                  cursor: 'pointer',
                  boxShadow: '0 10px 30px rgba(244, 78, 99, 0.3)',
                }}
              >
                <EmojiText text={theme.startLabel} />
              </motion.button>
            </Pop>
          </motion.div>
        )}

        {view === 'questions' && (
          <motion.div
            key="preguntas"
            {...fade}
            style={{
              flex: 1,
              display: 'flex',
              flexDirection: 'column',
              padding: 30,
              zIndex: 2,
              position: 'relative',
            }}
          >
            <div style={{ display: 'flex', gap: 5, marginTop: 120, marginBottom: 30 }}>
              {questions.map((_, i) => (
                <div
                  key={i}
                  style={{
                    flex: 1,
                    height: 3,
                    background: 'rgba(255,255,255,0.1)',
                    borderRadius: 2,
                    overflow: 'hidden',
                  }}
                >
                  <motion.div
                    style={{
                      height: '100%',
                      background: 'var(--bx-primary)',
                      transformOrigin: 'left',
                    }}
                    initial={false}
                    animate={{ scaleX: i <= step ? 1 : 0 }}
                    transition={{ duration: 0.5, ease: ease.out }}
                  />
                </div>
              ))}
            </div>
            <AnimatePresence mode="wait">
              <motion.div
                key={step}
                style={{
                  flex: 1,
                  display: 'flex',
                  flexDirection: 'column',
                  justifyContent: 'center',
                  textAlign: 'left',
                }}
                initial={{ opacity: 0, x: 40 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: -40 }}
                transition={{ duration: 0.4, ease: ease.out }}
              >
                <div
                  style={{
                    color: 'var(--bx-primary)',
                    fontWeight: 'bold',
                    textTransform: 'uppercase',
                    letterSpacing: 2,
                    fontSize: '0.8rem',
                    marginBottom: 10,
                    display: 'flex',
                    alignItems: 'center',
                    gap: 8,
                  }}
                >
                  <Emoji value={question.icon} size="1.3em" /> <EmojiText text={question.label} />
                </div>
                <h2 style={{ fontSize: '2rem', lineHeight: 1.3, marginBottom: 30 }}>
                  <EmojiText text={question.question} />
                </h2>
                <textarea
                  autoFocus
                  placeholder={question.placeholder}
                  value={answer}
                  onChange={(e) => setAnswer(e.target.value)}
                  style={{
                    width: '100%',
                    background: 'transparent',
                    border: 'none',
                    borderBottom: '2px solid rgba(255,255,255,0.2)',
                    color: 'white',
                    fontSize: '1.2rem',
                    padding: '10px 0',
                    outline: 'none',
                    resize: 'none',
                    fontFamily: 'inherit',
                  }}
                />
              </motion.div>
            </AnimatePresence>
            <div style={{ display: 'flex', justifyContent: 'flex-end', marginTop: 20 }}>
              <motion.button
                type="button"
                onClick={next}
                disabled={!canGo}
                aria-label="Siguiente"
                animate={{ opacity: canGo ? 1 : 0.3, scale: canGo ? 1 : 0.9 }}
                whileHover={canGo ? { x: 3 } : undefined}
                whileTap={canGo ? { scale: 0.9 } : undefined}
                transition={spring.snappy}
                style={{
                  background: 'white',
                  color: 'var(--bx-ink)',
                  border: 'none',
                  width: 50,
                  height: 50,
                  borderRadius: '50%',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  cursor: 'pointer',
                }}
              >
                <ArrowRight size={24} />
              </motion.button>
            </div>
          </motion.div>
        )}

        {view === 'outro' && (
          <motion.div
            key="final"
            {...fade}
            style={{
              flex: 1,
              display: 'flex',
              flexDirection: 'column',
              alignItems: 'center',
              justifyContent: 'center',
              textAlign: 'center',
              padding: 30,
              zIndex: 2,
              position: 'relative',
            }}
          >
            <Pop active from={0.2} rotate={-25} style={{ fontSize: '4rem', marginBottom: 20 }}>
              <Emoji value={theme.outroEmoji} size="1.15em" large />
            </Pop>
            <Appear as="h2" active delay={0.2} style={{ fontSize: '2rem', fontWeight: 'bold' }}>
              <EmojiText text={theme.outroTitle} />
            </Appear>
            <Appear
              as="p"
              active
              delay={0.35}
              style={{ color: 'rgba(255,255,255,0.7)', marginTop: 10 }}
            >
              <RichText value={theme.outroText} />
            </Appear>
            <Appear
              active
              delay={0.55}
              style={{
                marginTop: 40,
                padding: 15,
                border: '1px solid rgba(255,255,255,0.1)',
                borderRadius: 15,
                fontSize: '0.9rem',
                color: 'var(--bx-primary)',
              }}
            >
              <EmojiText text={theme.outroBadge} />
            </Appear>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  )
}
