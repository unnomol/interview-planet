const dateFormatter = new Intl.DateTimeFormat('zh-CN', {
  year: 'numeric',
  month: 'short',
  day: 'numeric',
})

export function formatDate(value: string) {
  const date = new Date(value)
  return Number.isNaN(date.getTime()) ? value : dateFormatter.format(date)
}

export function compactCount(value: number) {
  if (!Number.isFinite(value)) return '0'
  return value >= 10000 ? (value / 10000).toFixed(1) + '万' : value.toLocaleString('en-US')
}
