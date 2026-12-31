function createNierScene(root) {
  const byId = id => root.getElementById(id)
  const scene = byId('new-year')
  const title = byId('ny-title')
  const greeting = byId('ny-greeting')
  const status = byId('ny-status-text')
  const message = byId('ny-message')
  const localTime = byId('ny-local-time')
  const digits = ['hour', 'minute', 'second'].map(part => byId('ny-' + part))
  const ladder = [...scene.querySelectorAll('.ny-second-ladder i')]
  const reduce = matchMedia('(prefers-reduced-motion: reduce)')

  return ({phase, values, beijing}) => {
    digits.forEach((digit, index) => {
      const next = String(values[index]).padStart(2, '0')
      if (digit.textContent === next) return
      digit.textContent = next
      if (!reduce.matches) {
        digit.animate([{transform: 'translateY(-2px)'}, {transform: 'none'}], {
          duration: 170, easing: 'ease-out'
        })
      }
    })

    const celebrating = phase === 'celebrate'
    localTime.dateTime = beijing.slice(0, 19) + '+08:00'
    localTime.textContent = beijing.slice(11, 19)
    const completed = celebrating ? ladder.length : Math.floor((Number(beijing.slice(17, 19))) / 5)
    ladder.forEach((segment, index) => segment.toggleAttribute('data-filled', index < completed))

    if (phase !== scene.dataset.phase) {
      scene.dataset.phase = phase
      title.textContent = celebrating ? '新年快乐' : '年度交接'
      greeting.hidden = !celebrating
      status.textContent = celebrating ? '年度切换完成' : '换年倒计时'
      message.textContent = celebrating ? '00:00:10 恢复主页' : '等待北京时间零点'
    }
  }
}
