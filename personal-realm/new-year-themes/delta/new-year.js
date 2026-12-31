function createDeltaScene(root) {
  const byId = id => root.getElementById(id)
  const scene = byId('new-year')
  const phaseLabels = {countdown:'等待零点',final:'即将跨年',celebrate:'交接完成'}
  const digits = ['hour', 'minute', 'second'].map(part => byId('ny-' + part))
  const clock = byId('ny-timer')
  const localTime = byId('ny-local-time')
  const progressbar = byId('ny-progress-track')
  const percent = byId('ny-percent')
  const progressFill = byId('ny-progress-fill')

  return ({phase, values, percentage, beijing}) => {
    digits.forEach((element, i) => {
      const text = String(values[i]).padStart(2, '0')
      if (element.textContent !== text) element.textContent = text
    })
    clock.setAttribute('aria-label', '距离 2027 年还有 ' + values[0] + ' 小时 ' + values[1] + ' 分钟 ' + values[2] + ' 秒')

    localTime.dateTime = beijing.slice(0, 19) + '+08:00'
    localTime.textContent = beijing.slice(11, 19)
    const celebrating = phase === 'celebrate'
    const progress = celebrating ? 100 : Math.min(99.99, percentage)
    const progressText = progress.toFixed(2)
    progressFill.style.width = progressText + '%'
    percent.textContent = progressText + '%'
    progressbar.setAttribute('aria-valuenow', progressText)

    const previous = scene.dataset.phase
    if (phase !== previous) {
      scene.dataset.phase = phase
      byId('ny-status-text').textContent = phaseLabels[phase]
      if (celebrating || previous === 'celebrate') {
        clock.hidden = celebrating
        byId('ny-rollover').hidden = !celebrating
        byId('ny-title').textContent = celebrating ? '新年快乐' : '年度交接'
        byId('ny-subtitle').textContent = celebrating ? '2027 · 新的旅程，正式开启' : '距 2027 年 1 月 1 日 00:00'
      }
    }
  }
}
