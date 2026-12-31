// Use a fixed UTC+08:00 event window, independent of the visitor's time zone.
;(() => {
  const startsAt = Date.parse('2026-12-31T00:00:00+08:00')
  const midnight = Date.parse('2027-01-01T00:00:00+08:00')
  const endsAt = midnight + 10000
  const root = document.documentElement
  const scene = document.getElementById('new-year')
  const reduced = matchMedia('(prefers-reduced-motion: reduce)')
  const byId = id => document.getElementById(id)
  const digits = ['hour','minute','second'].map(part => byId('ny-' + part))
  const format = value => String(value).padStart(2, '0')
  let timer = 0, restored = false
  function restore() {
    if (restored) return
    restored = true
    clearTimeout(timer)
    document.removeEventListener('visibilitychange', update)
    window.removeEventListener('pageshow', update)
    root.classList.remove('new-year-active')
    scene.remove()
    startPersonalRealm()
  }
  function update() {
    clearTimeout(timer)
    const now = Date.now()
    if (now < startsAt || now >= endsAt) { restore(); return }
    const seconds = Math.max(0, Math.ceil((midnight - now) / 1000))
    const values = [Math.floor(seconds / 3600), Math.floor(seconds % 3600 / 60), seconds % 60]
    digits.forEach((el, i) => {
      const text = format(values[i])
      if (el.textContent !== text) {
        el.textContent = text
        if (!reduced.matches) el.animate([{opacity:.35,transform:'translateY(-5px)'},{opacity:1,transform:'none'}],{duration:250,easing:'cubic-bezier(.2,.8,.2,1)'})
      }
    })
    const percentage = Math.min(100, Math.max(0, (now - startsAt) / (midnight - startsAt) * 100))
    byId('ny-progress-fill').style.width = percentage + '%'
    byId('ny-percent').textContent = percentage.toFixed(2) + '%'
    const beijing = new Date(now + 8 * 3600000).toISOString()
    byId('ny-local-time').textContent = beijing.slice(0,10).replaceAll('-','.') + ' / ' + beijing.slice(11,19)
    if (now >= midnight) {
      scene.dataset.phase = 'celebrate'
      byId('ny-title').textContent = '新年快乐'
      byId('ny-subtitle').textContent = '2027 · 新的旅程，正式开启'
      byId('ny-status-text').textContent = 'EVENT / COMPLETE'
    } else {
      scene.dataset.phase = seconds <= 10 ? 'final' : 'countdown'
    }
    // Recalculate from the clock, never decrement a stale counter.
    timer = setTimeout(update, Math.min(1000 - (now % 1000), endsAt - now))
  }
  if (!root.classList.contains('new-year-active')) { restore(); return }
  const button = byId('ny-blog')
  if (matchMedia('(hover:hover) and (pointer:fine)').matches) {
    button.addEventListener('pointermove', e => {
      if (reduced.matches || e.pointerType !== 'mouse') return
      const box = button.getBoundingClientRect()
      button.style.setProperty('--ny-x', 5 * (e.clientX - box.left - box.width / 2) / (box.width / 2) + 'px')
      button.style.setProperty('--ny-y', 4 * (e.clientY - box.top - box.height / 2) / (box.height / 2) + 'px')
    }, {passive:true})
    button.addEventListener('pointerleave', () => {
      button.style.setProperty('--ny-x','0px')
      button.style.setProperty('--ny-y','0px')
    })
  }
  document.addEventListener('visibilitychange', update)
  window.addEventListener('pageshow', update)
  update()
})()
