export function useChartTheme() {
  const colors = {
    primary: '#93B5E1',
    secondary: '#7ECBA1',
    tertiary: '#C4A8E0',
    negative: '#F2A8A8',
    neutral: '#F2CB7F',
    primaryLight: '#B4CDEA',
  } as const

  const areaGradient = [
    { offset: '0%', stopOpacity: 0.4 },
    { offset: '100%', stopOpacity: 0.05 },
  ]

  const barDefaults = {
    radius: 4,
    barPadding: 0.15,
  } as const

  return {
    colors,
    areaGradient,
    barDefaults,
  }
}
