function createArknightsScene(root) {
  const byId = id => root.getElementById(id)
  const scene = byId('new-year')
  const digits = ['hour', 'minute', 'second'].map(unit => byId('ny-' + unit))

  return ({phase, values}) => {
    for (const [index, value] of values.entries()) {
      const text = String(value).padStart(2, '0')
      if (digits[index].textContent !== text) digits[index].textContent = text
    }

    if (scene.dataset.phase !== phase) {
      scene.dataset.phase = phase
      const celebrating = phase === 'celebrate'
      byId('ny-title').textContent = celebrating ? '新年快乐' : '零点回廊'
      byId('ny-subtitle').textContent = celebrating ? '2027 · 新的旅程，正式开启' : '2026.12.31 / 2027.01.01'
      byId('ny-clock-label').firstChild.data = celebrating ? '已跨年 ' : '距零点 '
      byId('ny-announcement').textContent = celebrating ? '2027 年，新年快乐。' : ''
    }
  }
}
