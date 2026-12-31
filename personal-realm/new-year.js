;(() => {
  const page = document.documentElement
  const event = document.getElementById('new-year-event')

  if (!page.classList.contains('new-year-active')) {
    event.remove()
    startPersonalRealm()
    return
  }

  const themes = [
    { id: 'mono', label: '黑白', create: createMonoScene },
    { id: 'endfield', label: '终末地', create: createEndfieldScene },
    { id: 'arknights', label: '明日方舟', create: createArknightsScene },
    { id: 'delta', label: '三角洲', create: createDeltaScene },
    { id: 'nier', label: '尼尔', create: createNierScene },
  ]
  const { startsAt, midnight, endsAt } = newYearWindow
  const shadow = document.getElementById('new-year-scene').attachShadow({ mode: 'open' })
  const button = document.getElementById('new-year-shuffle')
  const themeLabel = document.getElementById('new-year-theme-label')
  const eventLifetime = new AbortController()
  const originalTitle = document.title
  const icon = document.querySelector('link[rel="icon"]')
  const originalIcon = icon.getAttribute('href')
  let sceneLifetime
  let currentTheme
  let render
  let timer

  function unmountScene() {
    sceneLifetime?.abort()
    shadow.getElementById('new-year')?.getAnimations({ subtree: true })
      .forEach(animation => animation.cancel())
    shadow.replaceChildren()
  }

  function restore() {
    const moveFocus = event.contains(document.activeElement)
    eventLifetime.abort()
    unmountScene()
    event.remove()
    page.classList.remove('new-year-active')
    document.title = originalTitle
    icon.setAttribute('href', originalIcon)
    startPersonalRealm()
    if (moveFocus) document.getElementById('home').focus({ preventScroll: true })
  }

  function update(nextTheme) {
    clearTimeout(timer)
    const now = Date.now()
    if (now < startsAt || now >= endsAt) {
      restore()
      return
    }
    if (Number.isInteger(nextTheme)) {
      unmountScene()
      currentTheme = nextTheme
      const theme = themes[currentTheme]
      const template = document.getElementById('new-year-theme-' + theme.id)
      event.dataset.theme = theme.id
      shadow.append(template.content.cloneNode(true))
      sceneLifetime = new AbortController()
      render = theme.create(shadow, sceneLifetime.signal)
      themeLabel.textContent = '当前样式：' + theme.label
    }

    const remaining = Math.max(0, Math.ceil((midnight - now) / 1000))
    const phase = now >= midnight ? 'celebrate' : remaining <= 10 ? 'final' : 'countdown'
    render({
      phase,
      values: [Math.floor(remaining / 3600), Math.floor(remaining % 3600 / 60), remaining % 60],
      percentage: Math.min(100, (now - startsAt) * 100 / (midnight - startsAt)),
      beijing: new Date(now + 8 * 3600000).toISOString(),
    })
    document.title = phase === 'celebrate' ? '新年快乐 / 2027' : '跨年限定 / 2027'
    timer = setTimeout(update, Math.min(1000 - now % 1000, endsAt - now))
  }

  const options = { signal: eventLifetime.signal }
  icon.setAttribute('href', 'data:,')
  event.hidden = false
  button.addEventListener('click', () => {
    const offset = 1 + Math.floor(Math.random() * (themes.length - 1))
    update((currentTheme + offset) % themes.length)
  }, options)
  document.addEventListener('visibilitychange', () => update(), options)
  window.addEventListener('pageshow', () => update(), options)
  window.addEventListener('focus', () => update(), options)
  update(Math.floor(Math.random() * themes.length))
})()
