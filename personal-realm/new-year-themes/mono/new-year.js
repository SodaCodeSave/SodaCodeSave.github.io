function createMonoScene(root, signal) {
  const byId = id => root.getElementById(id)
  const scene = byId('new-year')
  const reduced = matchMedia('(prefers-reduced-motion: reduce)')
  const digits = ['hour','minute','second'].map(part => byId('ny-' + part))
  const format = value => String(value).padStart(2, '0')

  const button = byId('ny-blog')
  if (matchMedia('(hover:hover) and (pointer:fine)').matches) {
    button.addEventListener('pointermove', e => {
      if (reduced.matches || e.pointerType !== 'mouse') return
      const box = button.getBoundingClientRect()
      button.style.setProperty('--ny-x', 5 * (e.clientX - box.left - box.width / 2) / (box.width / 2) + 'px')
      button.style.setProperty('--ny-y', 4 * (e.clientY - box.top - box.height / 2) / (box.height / 2) + 'px')
    }, {passive:true, signal})
    button.addEventListener('pointerleave', () => {
      button.style.setProperty('--ny-x','0px')
      button.style.setProperty('--ny-y','0px')
    }, {signal})
  }

  return ({phase, values, percentage, beijing}) => {
    digits.forEach((el, i) => {
      const text = format(values[i])
      if (el.textContent !== text) {
        el.textContent = text
        if (!reduced.matches) el.animate([{opacity:.35,transform:'translateY(-5px)'},{opacity:1,transform:'none'}],{duration:250,easing:'cubic-bezier(.2,.8,.2,1)'})
      }
    })
    byId('ny-progress-fill').style.width = percentage + '%'
    byId('ny-percent').textContent = percentage.toFixed(2) + '%'
    byId('ny-local-time').textContent = beijing.slice(0,10).replaceAll('-','.') + ' / ' + beijing.slice(11,19)
    if (scene.dataset.phase === phase) return
    scene.dataset.phase = phase
    if (phase === 'celebrate') {
      byId('ny-title').textContent = '新年快乐'
      byId('ny-subtitle').textContent = '2027 · 新的旅程，正式开启'
      byId('ny-status-text').textContent = 'EVENT / COMPLETE'
    } else {
      byId('ny-title').textContent = '年度跃迁'
      byId('ny-subtitle').textContent = '距离新的一年，还有'
      byId('ny-status-text').textContent = 'EVENT / LIVE'
    }
  }
}
