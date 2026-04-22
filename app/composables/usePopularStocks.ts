export interface PopularStock {
  id: string
  label: string
  suffix: string
  logoUrl: string
  to: string
}

export function usePopularStocks(): PopularStock[] {
  return [
    {
      id: 'AAPL',
      label: 'Apple Inc.',
      suffix: 'AAPL',
      logoUrl: 'https://images.financialmodelingprep.com/symbol/AAPL.png',
      to: '/stocks/AAPL',
    },
    {
      id: 'MSFT',
      label: 'Microsoft Corporation',
      suffix: 'MSFT',
      logoUrl: 'https://images.financialmodelingprep.com/symbol/MSFT.png',
      to: '/stocks/MSFT',
    },
    {
      id: 'GOOGL',
      label: 'Alphabet Inc.',
      suffix: 'GOOGL',
      logoUrl: 'https://images.financialmodelingprep.com/symbol/GOOGL.png',
      to: '/stocks/GOOGL',
    },
    {
      id: 'AMZN',
      label: 'Amazon.com Inc.',
      suffix: 'AMZN',
      logoUrl: 'https://images.financialmodelingprep.com/symbol/AMZN.png',
      to: '/stocks/AMZN',
    },
    {
      id: 'NVDA',
      label: 'NVIDIA Corporation',
      suffix: 'NVDA',
      logoUrl: 'https://images.financialmodelingprep.com/symbol/NVDA.png',
      to: '/stocks/NVDA',
    },
    {
      id: 'TSLA',
      label: 'Tesla Inc.',
      suffix: 'TSLA',
      logoUrl: 'https://images.financialmodelingprep.com/symbol/TSLA.png',
      to: '/stocks/TSLA',
    },
  ]
}
