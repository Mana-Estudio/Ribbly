// Medición de celular y accesibilidad para el navegador integrado (javascript_tool).
// Pegar el archivo entero una vez por carga de página: define window.__qa y devuelve la
// primera medición. Después de cada resize_window alcanza con `__qa()`.
// Si hay una slide activa (section.bx-slide.is-active) mide esa y los controles fijos.
;(() => {
  const MAX = 6
  const ink = document.createElement('canvas').getContext('2d', { willReadFrequently: true })
  const rgba = (color) => {
    ink.clearRect(0, 0, 1, 1)
    ink.fillStyle = '#000'
    ink.fillStyle = color
    ink.fillRect(0, 0, 1, 1)
    const [r, g, b, a] = ink.getImageData(0, 0, 1, 1).data
    return [r, g, b, a / 255]
  }
  const lum = ([r, g, b]) => {
    const f = (c) => ((c /= 255) <= 0.03928 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4)
    return 0.2126 * f(r) + 0.7152 * f(g) + 0.0722 * f(b)
  }
  const shown = (el) => {
    const r = el.getBoundingClientRect()
    const s = getComputedStyle(el)
    return r.width > 0 && r.height > 0 && s.visibility !== 'hidden' && Number(s.opacity) > 0.05
  }
  const name = (el) => {
    const label = (el.getAttribute('aria-label') || el.innerText || el.getAttribute('alt') || '')
      .trim()
      .replace(/\s+/g, ' ')
      .slice(0, 36)
    const cls = typeof el.className === 'string' ? el.className.trim().split(/\s+/)[0] : ''
    return `${el.tagName.toLowerCase()}${cls ? `.${cls}` : ''}${label ? ` «${label}»` : ''}`
  }
  const contained = (el) => {
    for (let p = el.parentElement; p && p !== document.body; p = p.parentElement)
      if (getComputedStyle(p).overflowX !== 'visible') return true
    return false
  }
  const background = (el) => {
    for (let p = el; p; p = p.parentElement) {
      const s = getComputedStyle(p)
      if (s.backgroundImage !== 'none') return null
      const c = rgba(s.backgroundColor)
      if (c[3] > 0.95) return c
    }
    return [255, 255, 255, 1]
  }

  window.__qa = () => {
    const vw = innerWidth
    const vh = innerHeight
    const slide = document.querySelector('section.bx-slide.is-active')
    const root = slide || document.body
    const isFixed = (el) => ['fixed', 'sticky'].includes(getComputedStyle(el).position)
    const rootChain = new Set()
    for (let p = root; p; p = p.parentElement) rootChain.add(p)
    const pick =
      'a[href],button,input:not([type=hidden]),select,textarea,[role=button],[role=tab],[tabindex]:not([tabindex="-1"])'
    // Lo fijo que no contiene la slide (barras, botón de ayuda) tapa; el reproductor entero
    // (div.bx-player) es fijo y contiene la slide: es el marco, y sus botones fuera de las
    // slides (sonido, cerrar, flechas) son controles que también pueden tapar.
    const fixed = [...document.body.querySelectorAll('*')].filter(
      (el) => !rootChain.has(el) && isFixed(el) && shown(el),
    )
    const frame = [...rootChain].filter((el) => el !== root && isFixed(el))
    const chrome = frame.flatMap((f) =>
      [...f.querySelectorAll(pick)].filter((c) => !c.closest('section.bx-slide') && shown(c)),
    )
    const all = [...root.querySelectorAll('*')].filter(shown)
    const texts = all.filter(
      (el) =>
        !el.closest('svg') &&
        [...el.childNodes].some((n) => n.nodeType === 3 && n.textContent.trim()),
    )
    const targets = [
      ...new Set([...all, ...fixed.flatMap((f) => [f, ...f.querySelectorAll('*')]), ...chrome]),
    ].filter((el) => el.matches(pick) && shown(el) && !(el.tagName === 'A' && el.closest('p')))
    const overlays = [...fixed, ...chrome]
    const inView = (r) => r.bottom > 0 && r.top < vh && r.right > 0 && r.left < vw

    const overflowX =
      document.documentElement.scrollWidth > vw + 1
        ? all
            .filter((el) => el.getBoundingClientRect().right > vw + 1 && !contained(el))
            .filter((el) => ![...el.children].some((c) => c.getBoundingClientRect().right > vw + 1))
            .slice(0, MAX)
            .map(name)
        : []

    const clipped = texts
      .filter((el) => {
        const s = getComputedStyle(el)
        if (s.display === 'inline' || s.webkitLineClamp !== 'none') return false
        const wide = el.scrollWidth > el.clientWidth + 1 && s.overflowX !== 'visible'
        const tall =
          el.scrollHeight > el.clientHeight + 2 && ['hidden', 'clip'].includes(s.overflowY)
        return wide || tall
      })
      .slice(0, MAX)
      .map(
        (el) =>
          `${name(el)} ${el.scrollWidth}x${el.scrollHeight}>${el.clientWidth}x${el.clientHeight}`,
      )

    // Área táctil real: la caja del control o, si es mayor, la de un ::before/::after absoluto
    // que la agranda sin cambiar el dibujo (así se resolvieron QA-002 a QA-004).
    const hit = (el) => {
      const r = el.getBoundingClientRect()
      let w = r.width
      let h = r.height
      if (getComputedStyle(el).position !== 'static')
        for (const p of ['::before', '::after']) {
          const s = getComputedStyle(el, p)
          if (s.position !== 'absolute' || ['none', 'normal'].includes(s.content)) continue
          const px = (v) => parseFloat(v) || 0
          w = Math.max(w, r.width - px(s.left) - px(s.right))
          h = Math.max(h, r.height - px(s.top) - px(s.bottom))
        }
      return { w: Math.round(w), h: Math.round(h) }
    }
    const small = targets.filter((el) => {
      const { w, h } = hit(el)
      return w < 44 || h < 44
    })

    const covered = []
    for (const el of [...texts, ...targets]) {
      const r = el.getBoundingClientRect()
      if (!inView(r) || overlays.some((f) => f.contains(el))) continue
      const x = Math.min(Math.max(r.left + r.width / 2, 1), vw - 1)
      for (const y of [r.top + 3, r.top + r.height / 2, r.bottom - 3]) {
        if (y < 0 || y > vh) continue
        const top = document.elementFromPoint(x, y)
        const over = top && !el.contains(top) && overlays.find((f) => f.contains(top))
        if (over) {
          covered.push(`${name(el)} bajo ${name(over)}`)
          break
        }
      }
      if (covered.length >= MAX) break
    }

    const lowContrast = []
    let images = 0
    for (const el of texts) {
      const s = getComputedStyle(el)
      const bg = background(el)
      if (!bg) {
        images += 1
        continue
      }
      const fg = rgba(s.color)
      const mixed = fg.slice(0, 3).map((c, i) => c * fg[3] + bg[i] * (1 - fg[3]))
      const [a, b] = [lum(mixed), lum(bg)].sort((m, n) => n - m)
      const ratio = (a + 0.05) / (b + 0.05)
      const px = parseFloat(s.fontSize)
      const large = px >= 24 || (px >= 18.66 && Number(s.fontWeight) >= 700)
      if (ratio < 7) lowContrast.push({ el, ratio, aa: ratio < (large ? 3 : 4.5), px })
    }
    lowContrast.sort((m, n) => m.ratio - n.ratio)

    const css = getComputedStyle(document.documentElement)
    const local = getComputedStyle(root)
    return {
      vp: `${vw}x${vh}`,
      alcance: slide ? 'slide activa' : 'página',
      scrollX: overflowX,
      cortados: clipped,
      tactilesChicos: {
        total: small.length,
        ej: small.slice(0, MAX).map((el) => {
          const { w, h } = hit(el)
          return `${name(el)} ${w}x${h}`
        }),
      },
      tapados: covered,
      contraste: {
        bajo7: lowContrast.length,
        bajoAA: lowContrast.filter((c) => c.aa).length,
        sobreImagen: images,
        ej: lowContrast.slice(0, MAX).map((c) => `${name(c.el)} ${c.ratio.toFixed(1)}:1 ${c.px}px`),
      },
      vars: Object.fromEntries(
        ['--bar', '--dock']
          .map((v) => [v, css.getPropertyValue(v).trim() || '—'])
          .concat(
            ['--rb-top-clear', '--rb-nav-clear'].map((v) => [
              v,
              local.getPropertyValue(v).trim() || '—',
            ]),
          ),
      ),
    }
  }
  // Recorre el reproductor con «Slide siguiente» (o «Slide anterior») midiendo cada slide.
  // Devuelve solo lo marcado y, por control, su lado más chico de menos de 44 px.
  // Uso: `await __qaSlides()` desde la primera slide; `await __qaSlides('Slide anterior')` desde la última.
  window.__qaSlides = async (label = 'Slide siguiente', wait = 900) => {
    const problems = []
    const smallest = {}
    let prev = ''
    for (let i = 0; i < 60; i++) {
      const s = document.querySelector('section.bx-slide.is-active')
      const q = window.__qa()
      if (q.tapados.length || q.scrollX.length || q.cortados.length)
        problems.push({ i, tapados: q.tapados, scrollX: q.scrollX, cortados: q.cortados })
      for (const t of q.tactilesChicos.ej) {
        const [, w, h] = t.match(/(\d+)x(\d+)$/)
        const key = t.replace(/ \d+x\d+$/, '')
        const min = Math.min(+w, +h)
        if (!smallest[key] || min < smallest[key].min) smallest[key] = { min, i }
      }
      const button = [...document.querySelectorAll('button')].find(
        (b) => b.getAttribute('aria-label') === label,
      )
      const sig = `${s?.className} ${s?.outerHTML.length}`
      if (!button || button.disabled || sig === prev) break
      prev = sig
      button.click()
      await new Promise((ok) => setTimeout(ok, wait))
    }
    return {
      problemas: problems,
      tactiles: Object.entries(smallest).map(([k, v]) => `${k} ${v.min}px (slide ${v.i})`),
    }
  }
  return window.__qa()
})()
