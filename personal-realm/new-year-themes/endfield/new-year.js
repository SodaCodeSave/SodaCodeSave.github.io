function createEndfieldScene(root) {
  const byId = id => root.getElementById(id)
  const scene = byId('new-year')
  const reduced = matchMedia('(prefers-reduced-motion: reduce)')
  const digits = ['hour', 'minute', 'second'].map(part => byId('ny-' + part))
  const progress = byId('ny-dial-progress')
  const localTime = byId('ny-local-time')
  const status = byId('ny-status-text')
  const pad = value => String(value).padStart(2, '0')

  return ({phase, values, percentage, beijing}) => {
    if (scene.dataset.phase !== phase) {
      scene.dataset.phase = phase
      status.textContent = phase === 'celebrate' ? '切换完成' : phase === 'final' ? '即将切换' : '等待切换'
      byId('ny-title').textContent = phase === 'celebrate' ? '新年快乐' : '年度跃迁'
    }

    digits.forEach((element, index) => {
      const value = pad(values[index])
      if (element.textContent === value) return
      element.textContent = value
      if (!reduced.matches) {
        element.animate([{opacity: .65}, {opacity: 1}], {duration: 160, easing: 'ease-out'})
      }
    })

    progress.setAttribute('stroke-dasharray', percentage + ' 100')
    localTime.dateTime = beijing.slice(0, 19) + '+08:00'
    localTime.textContent = beijing.slice(0, 10).replaceAll('-', '.') + ' / ' + beijing.slice(11, 19)
  }
}
