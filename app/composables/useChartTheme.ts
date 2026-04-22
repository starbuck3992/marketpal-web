export function useChartTheme() {
  const colorMode = useColorMode()
  const isDark = computed(() => colorMode.value === 'dark')

  const colors = {
    primary: '#93B5E1',
    secondary: '#7ECBA1',
    tertiary: '#C4A8E0',
    negative: '#F2A8A8',
    neutral: '#F2CB7F',
    primaryLight: '#B4CDEA',
    growth: '#FF9F43',
  } as const

  const segmentColors = [
    colors.primary, colors.secondary, colors.tertiary, colors.negative,
    colors.neutral, colors.primaryLight, '#A8D8EA', '#E0C4A8',
  ] as const

  const axisLabel = computed(() => (isDark.value ? '#aaa' : '#999'))
  const splitLine = computed(() => (isDark.value ? 'rgba(128,128,128,0.25)' : 'rgba(128,128,128,0.15)'))
  const tooltipMuted = computed(() => (isDark.value ? '#bbb' : '#999'))

  return {
    colors,
    segmentColors,
    axisLabel,
    splitLine,
    tooltipMuted,
  }
}
