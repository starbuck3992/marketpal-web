export const GLOSSARY_CATEGORIES = [
  'valuation',
  'profitability',
  'liquidity',
  'leverage',
  'efficiency',
  'growth',
  'perShare',
  'cashFlow',
  'statements',
  'investing',
  'general',
] as const

export type GlossaryCategory = (typeof GLOSSARY_CATEGORIES)[number]

export interface GlossaryTerm {
  id: string
  title: string
  abbreviation?: string
  aliases: string[]
  category: GlossaryCategory
  definition: string
  definitionEn: string
  formula?: string
  formulaEn?: string
  example?: string
  exampleEn?: string
  related?: string[]
}

export const GLOSSARY_TERMS: GlossaryTerm[] = [
  {
    id: 'eps',
    title: 'Earnings Per Share',
    abbreviation: 'EPS',
    aliases: ['EPS', 'Earnings Per Share', 'Zisk na akcii'],
    category: 'perShare',
    formula: 'EPS = Čistý zisk / Průměrný počet akcií v oběhu',
    formulaEn: 'EPS = Net income / Weighted average shares outstanding',
    definition:
      'Čistý zisk společnosti připadající na jednu akcii. Klíčový ukazatel ziskovosti z pohledu akcionáře — vyšší EPS znamená větší zisk na každou akcii v oběhu.',
    definitionEn:
      'The portion of a company\'s net income attributable to a single share. A key profitability metric from the shareholder\'s perspective — a higher EPS means more profit behind every share outstanding.',
    example:
      'Pokud má firma čistý zisk 1 mld. Kč a 100 mil. akcií v oběhu, EPS = 10 Kč.',
    exampleEn:
      'If a company earns 1 billion in net income and has 100 million shares outstanding, EPS = 10.',
    related: ['netIncome', 'pe'],
  },
  {
    id: 'pe',
    title: 'Price to Earnings',
    abbreviation: 'P/E',
    aliases: ['P/E', 'PE', 'Price to Earnings', 'Poměr ceny k zisku'],
    category: 'valuation',
    formula: 'P/E = Cena akcie / EPS',
    formulaEn: 'P/E = Share price / EPS',
    definition:
      'Kolik korun jsou investoři ochotni zaplatit za jednu korunu zisku firmy. Vysoké P/E může znamenat vysoké očekávání růstu nebo nadhodnocení; nízké P/E může indikovat podhodnocenou akcii nebo problémy v byznysu.',
    definitionEn:
      'How much investors are willing to pay for each dollar of the company\'s earnings. A high P/E can reflect high growth expectations or overvaluation; a low P/E may signal an undervalued stock or underlying business problems.',
    related: ['eps', 'ps', 'pb'],
  },
  {
    id: 'pb',
    title: 'Price to Book',
    abbreviation: 'P/B',
    aliases: ['P/B', 'PB', 'Price to Book', 'Poměr ceny k účetní hodnotě'],
    category: 'valuation',
    formula: 'P/B = Cena akcie / Účetní hodnota na akcii',
    formulaEn: 'P/B = Share price / Book value per share',
    definition:
      'Poměr tržní ceny akcie k její účetní hodnotě. Pod 1 znamená, že trh oceňuje firmu méně než její účetní jmění; nad 1 vyjadřuje, že investoři vidí hodnotu nad rámec účetních aktiv.',
    definitionEn:
      'The ratio of a stock\'s market price to its book value. Below 1 means the market values the company at less than its net accounting worth; above 1 means investors see value beyond the assets on the books.',
    related: ['bookValue', 'pe'],
  },
  {
    id: 'ps',
    title: 'Price to Sales',
    abbreviation: 'P/S',
    aliases: ['P/S', 'PS', 'Price to Sales', 'Poměr ceny k tržbám'],
    category: 'valuation',
    formula: 'P/S = Tržní kapitalizace / Tržby',
    formulaEn: 'P/S = Market cap / Revenue',
    definition:
      'Poměr tržní kapitalizace k ročním tržbám. Užitečné pro firmy bez zisku — porovnává hodnotu firmy s objemem prodejů. Často využívané u rychle rostoucích nebo ztrátových společností.',
    definitionEn:
      'The ratio of market capitalization to annual revenue. Useful for companies without profits — it compares a company\'s value to its sales volume. Commonly applied to fast-growing or loss-making businesses.',
    related: ['marketCap', 'revenue'],
  },
  {
    id: 'evEbitda',
    title: 'Enterprise Value to EBITDA',
    abbreviation: 'EV/EBITDA',
    aliases: ['EV/EBITDA', 'Enterprise Value to EBITDA'],
    category: 'valuation',
    formula: 'EV/EBITDA = Enterprise Value / EBITDA',
    formulaEn: 'EV/EBITDA = Enterprise value / EBITDA',
    definition:
      'Poměr hodnoty podniku k provoznímu zisku před úroky, daněmi a odpisy. Robustnější než P/E, protože ignoruje kapitálovou strukturu — vhodné pro porovnávání firem s různým zadlužením.',
    definitionEn:
      'The ratio of enterprise value to earnings before interest, taxes, depreciation, and amortization. More robust than P/E because it ignores capital structure — well suited for comparing companies with different debt levels.',
    related: ['ev', 'ebitda'],
  },
  {
    id: 'ev',
    title: 'Enterprise Value',
    abbreviation: 'EV',
    aliases: ['EV', 'Enterprise Value', 'Hodnota podniku'],
    category: 'valuation',
    formula: 'EV = Market Cap + Celkový dluh − Hotovost a ekvivalenty',
    formulaEn: 'EV = Market cap + Total debt − Cash and equivalents',
    definition:
      'Hodnota podniku — kolik by stálo koupit celou firmu (akcie i převzít její dluhy, po odečtení hotovosti). Robustnější míra velikosti než tržní kapitalizace, používá se ve valuačních multiplech.',
    definitionEn:
      'Enterprise value — what it would cost to buy the entire company (all shares plus assuming its debt, minus its cash). A more robust measure of size than market cap, widely used in valuation multiples.',
    related: ['marketCap', 'evEbitda'],
  },
  {
    id: 'marketCap',
    title: 'Market Capitalization',
    abbreviation: 'Market Cap',
    aliases: ['Market Cap', 'Market Capitalization', 'Tržní kapitalizace'],
    category: 'general',
    formula: 'Market Cap = Cena akcie × Počet akcií v oběhu',
    formulaEn: 'Market Cap = Share price × Shares outstanding',
    definition:
      'Tržní kapitalizace — celková tržní hodnota všech vydaných akcií. Standardní měřítko velikosti firmy z pohledu investorů: small-cap, mid-cap, large-cap.',
    definitionEn:
      'Market capitalization — the total market value of all outstanding shares. The standard yardstick of company size from an investor\'s perspective: small-cap, mid-cap, large-cap.',
    related: ['ev'],
  },
  {
    id: 'bookValue',
    title: 'Book Value',
    aliases: ['Book Value', 'Účetní hodnota'],
    category: 'valuation',
    formula: 'Book Value = Aktiva − Závazky',
    formulaEn: 'Book Value = Assets − Liabilities',
    definition:
      'Účetní hodnota — vlastní kapitál připadající akcionářům. Teoretická hodnota společnosti, kdyby se prodal veškerý majetek a uhradily závazky.',
    definitionEn:
      'Book value — the equity attributable to shareholders. The theoretical value of the company if all assets were sold and all liabilities paid off.',
    related: ['pb'],
  },
  {
    id: 'beta',
    title: 'Beta',
    aliases: ['Beta'],
    category: 'general',
    definition:
      'Míra citlivosti akcie k pohybům trhu. Beta = 1 znamená, že se akcie hýbe v souladu s trhem; nad 1 je volatilnější; pod 1 méně. Klíčový vstup pro model CAPM.',
    definitionEn:
      'A measure of a stock\'s sensitivity to market movements. Beta = 1 means the stock moves in line with the market; above 1 it is more volatile; below 1 less so. A key input to the CAPM model.',
  },
  {
    id: 'revenue',
    title: 'Revenue',
    aliases: ['Revenue', 'Sales', 'Tržby'],
    category: 'statements',
    definition:
      'Celkové tržby z hlavní činnosti firmy za dané období. Vrcholový řádek (top line) výkazu zisku a ztráty — bez nákladů a dalších úprav.',
    definitionEn:
      'Total sales from the company\'s core business over a given period. The top line of the income statement — before any costs or other adjustments.',
    related: ['grossProfit', 'netIncome'],
  },
  {
    id: 'grossProfit',
    title: 'Gross Profit',
    aliases: ['Gross Profit', 'Hrubý zisk'],
    category: 'statements',
    formula: 'Gross Profit = Tržby − Náklady prodaného zboží (COGS)',
    formulaEn: 'Gross Profit = Revenue − Cost of goods sold (COGS)',
    definition:
      'Hrubý zisk — tržby snížené o přímé náklady spojené s výrobou nebo nákupem prodaných produktů. Nezohledňuje provozní ani administrativní náklady.',
    definitionEn:
      'Gross profit — revenue minus the direct costs of producing or purchasing the products sold. It excludes operating and administrative expenses.',
    related: ['grossMargin', 'revenue'],
  },
  {
    id: 'ebit',
    title: 'Operating Income',
    abbreviation: 'EBIT',
    aliases: ['EBIT', 'Operating Income', 'Provozní zisk'],
    category: 'statements',
    definition:
      'Zisk před úroky a daněmi, neboli provozní zisk. Reflektuje výkon hlavní činnosti firmy bez vlivu financování a daňového režimu.',
    definitionEn:
      'Earnings before interest and taxes, also known as operating income. It reflects the performance of the core business, independent of financing decisions and tax regime.',
    related: ['ebitda', 'operatingMargin'],
  },
  {
    id: 'ebitda',
    title: 'Earnings Before Interest, Taxes, Depreciation and Amortization',
    abbreviation: 'EBITDA',
    aliases: ['EBITDA'],
    category: 'statements',
    formula: 'EBITDA = Provozní zisk + Odpisy + Amortizace',
    formulaEn: 'EBITDA = Operating income + Depreciation + Amortization',
    definition:
      'Zisk před úroky, daněmi, odpisy a amortizací. Ukazuje provozní výkonnost firmy bez vlivu finanční struktury a účetních politik. Často používáno jako proxy pro provozní cash flow.',
    definitionEn:
      'Earnings before interest, taxes, depreciation, and amortization. It shows operating performance stripped of capital structure and accounting policy effects. Often used as a proxy for operating cash flow.',
    related: ['ebit', 'evEbitda', 'ebitdaMargin'],
  },
  {
    id: 'netIncome',
    title: 'Net Income',
    aliases: ['Net Income', 'Čistý zisk'],
    category: 'statements',
    definition:
      'Čistý zisk po všech nákladech, úrocích a daních. Konečný výsledek hospodaření (bottom line), který se rozdělí mezi akcionáře nebo reinvestuje do firmy.',
    definitionEn:
      'Profit remaining after all expenses, interest, and taxes. The bottom line — the final result that gets distributed to shareholders or reinvested in the business.',
    related: ['eps', 'netMargin'],
  },
  {
    id: 'grossMargin',
    title: 'Gross Margin',
    aliases: ['Gross Margin', 'Hrubá marže'],
    category: 'profitability',
    formula: 'Gross Margin = (Hrubý zisk / Tržby) × 100 %',
    formulaEn: 'Gross Margin = (Gross profit / Revenue) × 100%',
    definition:
      'Procentuální podíl hrubého zisku na tržbách. Ukazuje, kolik z každé koruny tržeb zůstává po pokrytí přímých výrobních nákladů.',
    definitionEn:
      'Gross profit expressed as a percentage of revenue. It shows how much of each dollar of sales is left after covering direct production costs.',
    related: ['grossProfit'],
  },
  {
    id: 'operatingMargin',
    title: 'Operating Margin',
    aliases: ['Operating Margin', 'Provozní marže'],
    category: 'profitability',
    formula: 'Operating Margin = (EBIT / Tržby) × 100 %',
    formulaEn: 'Operating Margin = (EBIT / Revenue) × 100%',
    definition:
      'Provozní marže — kolik z každé koruny tržeb zůstává po pokrytí všech provozních nákladů (mimo úroky a daně).',
    definitionEn:
      'Operating margin — how much of each dollar of revenue remains after covering all operating expenses (excluding interest and taxes).',
    related: ['ebit'],
  },
  {
    id: 'netMargin',
    title: 'Net Margin',
    aliases: ['Net Margin', 'Čistá marže'],
    category: 'profitability',
    formula: 'Net Margin = (Čistý zisk / Tržby) × 100 %',
    formulaEn: 'Net Margin = (Net income / Revenue) × 100%',
    definition:
      'Čistá marže — finální procento tržeb, které se promění v čistý zisk po všech nákladech, úrocích a daních.',
    definitionEn:
      'Net margin — the final percentage of revenue that converts into net profit after all expenses, interest, and taxes.',
    related: ['netIncome'],
  },
  {
    id: 'ebitdaMargin',
    title: 'EBITDA Margin',
    aliases: ['EBITDA Margin', 'EBITDA marže'],
    category: 'profitability',
    formula: 'EBITDA Margin = (EBITDA / Tržby) × 100 %',
    formulaEn: 'EBITDA Margin = (EBITDA / Revenue) × 100%',
    definition:
      'Procento tržeb přeměněné na EBITDA. Měří provozní efektivitu bez vlivu odpisů a kapitálové struktury.',
    definitionEn:
      'The percentage of revenue converted into EBITDA. It measures operating efficiency without the effects of depreciation and capital structure.',
    related: ['ebitda'],
  },
  {
    id: 'roe',
    title: 'Return on Equity',
    abbreviation: 'ROE',
    aliases: ['ROE', 'Return on Equity', 'Návratnost vlastního kapitálu'],
    category: 'profitability',
    formula: 'ROE = (Čistý zisk / Vlastní kapitál) × 100 %',
    formulaEn: 'ROE = (Net income / Shareholders\' equity) × 100%',
    definition:
      'Návratnost vlastního kapitálu — kolik haléřů zisku firma generuje z každé koruny investované akcionáři. Klíčový ukazatel pro hodnocení managementu a efektivity.',
    definitionEn:
      'Return on equity — how many cents of profit the company generates from each dollar invested by shareholders. A key metric for judging management and efficiency.',
    related: ['roa', 'roic'],
  },
  {
    id: 'roa',
    title: 'Return on Assets',
    abbreviation: 'ROA',
    aliases: ['ROA', 'Return on Assets', 'Návratnost aktiv'],
    category: 'profitability',
    formula: 'ROA = (Čistý zisk / Aktiva) × 100 %',
    formulaEn: 'ROA = (Net income / Total assets) × 100%',
    definition:
      'Návratnost aktiv. Měří, jak efektivně firma využívá svá aktiva ke generování zisku, bez ohledu na to, zda jsou financována vlastním kapitálem nebo dluhem.',
    definitionEn:
      'Return on assets. It measures how efficiently a company uses its assets to generate profit, regardless of whether they are financed with equity or debt.',
    related: ['roe', 'roic'],
  },
  {
    id: 'roic',
    title: 'Return on Invested Capital',
    abbreviation: 'ROIC',
    aliases: ['ROIC', 'Return on Invested Capital', 'Návratnost investovaného kapitálu'],
    category: 'profitability',
    formula: 'ROIC = (NOPAT / Investovaný kapitál) × 100 %',
    formulaEn: 'ROIC = (NOPAT / Invested capital) × 100%',
    definition:
      'Návratnost investovaného kapitálu — kolik zisku po zdanění firma vyprodukuje z dluhu i vlastního kapitálu. Při srovnání s WACC ukazuje, zda firma vytváří, nebo ničí hodnotu.',
    definitionEn:
      'Return on invested capital — how much after-tax profit the company produces from both debt and equity. Compared against WACC, it shows whether the company is creating or destroying value.',
    related: ['roe', 'roa'],
  },
  {
    id: 'currentRatio',
    title: 'Current Ratio',
    aliases: ['Current Ratio', 'Běžná likvidita'],
    category: 'liquidity',
    formula: 'Current Ratio = Oběžná aktiva / Krátkodobé závazky',
    formulaEn: 'Current Ratio = Current assets / Current liabilities',
    definition:
      'Ukazatel běžné likvidity — kolikrát oběžná aktiva pokrývají krátkodobé závazky. Hodnota nad 1 znamená, že firma má dostatek krátkodobých zdrojů na pokrytí splatných závazků.',
    definitionEn:
      'The current ratio — how many times current assets cover current liabilities. A value above 1 means the company has enough short-term resources to meet its obligations as they come due.',
    related: ['quickRatio', 'cashRatio'],
  },
  {
    id: 'quickRatio',
    title: 'Quick Ratio',
    aliases: ['Quick Ratio', 'Acid Test', 'Pohotová likvidita'],
    category: 'liquidity',
    formula: 'Quick Ratio = (Oběžná aktiva − Zásoby) / Krátkodobé závazky',
    formulaEn: 'Quick Ratio = (Current assets − Inventory) / Current liabilities',
    definition:
      'Pohotová likvidita — varianta current ratio bez zásob, které mohou být obtížněji prodejné. Konzervativnější pohled na schopnost firmy splnit krátkodobé závazky.',
    definitionEn:
      'The quick ratio — a variant of the current ratio that excludes inventory, which may be harder to sell. A more conservative view of the company\'s ability to meet short-term obligations.',
    related: ['currentRatio', 'cashRatio'],
  },
  {
    id: 'cashRatio',
    title: 'Cash Ratio',
    aliases: ['Cash Ratio', 'Hotovostní likvidita'],
    category: 'liquidity',
    formula: 'Cash Ratio = (Hotovost + Krátkodobé investice) / Krátkodobé závazky',
    formulaEn: 'Cash Ratio = (Cash + Short-term investments) / Current liabilities',
    definition:
      'Hotovostní likvidita — nejpřísnější ukazatel: kolik krátkodobých závazků firma pokryje pouze nejlikvidnějšími prostředky.',
    definitionEn:
      'The cash ratio — the strictest liquidity measure: how much of its current liabilities the company can cover using only its most liquid assets.',
    related: ['currentRatio', 'quickRatio'],
  },
  {
    id: 'debtEquity',
    title: 'Debt to Equity',
    abbreviation: 'D/E',
    aliases: ['D/E', 'Debt to Equity', 'Zadluženost vlastního kapitálu'],
    category: 'leverage',
    formula: 'D/E = Celkový dluh / Vlastní kapitál',
    formulaEn: 'D/E = Total debt / Shareholders\' equity',
    definition:
      'Poměr cizích a vlastních zdrojů. Vyšší hodnota znamená větší pákový efekt — vyšší potenciální výnos, ale i riziko v případě poklesu zisku.',
    definitionEn:
      'The ratio of debt to equity financing. A higher value means more leverage — greater potential returns, but also greater risk if earnings decline.',
    related: ['debtAssets', 'interestCoverage'],
  },
  {
    id: 'debtAssets',
    title: 'Debt to Assets',
    aliases: ['Debt to Assets', 'Zadluženost aktiv'],
    category: 'leverage',
    formula: 'Debt to Assets = Celkový dluh / Celková aktiva',
    formulaEn: 'Debt to Assets = Total debt / Total assets',
    definition:
      'Procento aktiv financované dluhem. Nad 50 % obvykle indikuje silně zadluženou firmu závislou na cizích zdrojích.',
    definitionEn:
      'The percentage of assets financed by debt. Above 50% usually indicates a heavily leveraged company dependent on outside financing.',
    related: ['debtEquity'],
  },
  {
    id: 'interestCoverage',
    title: 'Interest Coverage Ratio',
    aliases: ['Interest Coverage', 'Úrokové krytí'],
    category: 'leverage',
    formula: 'Interest Coverage = EBIT / Úrokové náklady',
    formulaEn: 'Interest Coverage = EBIT / Interest expense',
    definition:
      'Kolikrát provozní zisk pokrývá úrokové náklady. Hodnota pod 1.5 signalizuje napjatou schopnost obsluhovat dluh; nad 3 je obecně považováno za bezpečné.',
    definitionEn:
      'How many times operating income covers interest expense. A value below 1.5 signals a strained ability to service debt; above 3 is generally considered safe.',
    related: ['ebit', 'debtEquity'],
  },
  {
    id: 'assetTurnover',
    title: 'Asset Turnover',
    aliases: ['Asset Turnover', 'Obrat aktiv'],
    category: 'efficiency',
    formula: 'Asset Turnover = Tržby / Průměrná aktiva',
    formulaEn: 'Asset Turnover = Revenue / Average total assets',
    definition:
      'Obrat aktiv — kolik korun tržeb firma vygeneruje z každé koruny aktiv. Vyšší hodnota znamená efektivnější využití aktiv.',
    definitionEn:
      'Asset turnover — how many dollars of revenue the company generates from each dollar of assets. A higher value means assets are being used more efficiently.',
  },
  {
    id: 'inventoryTurnover',
    title: 'Inventory Turnover',
    aliases: ['Inventory Turnover', 'Obrat zásob'],
    category: 'efficiency',
    formula: 'Inventory Turnover = COGS / Průměrné zásoby',
    formulaEn: 'Inventory Turnover = COGS / Average inventory',
    definition:
      'Obrat zásob — kolikrát ročně se zásoby obrátí. Vyšší hodnota většinou indikuje efektivní řízení zásob a silnou poptávku.',
    definitionEn:
      'Inventory turnover — how many times per year inventory is sold through. A higher value usually indicates efficient inventory management and strong demand.',
  },
  {
    id: 'ccc',
    title: 'Cash Conversion Cycle',
    abbreviation: 'CCC',
    aliases: ['CCC', 'Cash Conversion Cycle', 'Cyklus přeměny hotovosti'],
    category: 'efficiency',
    formula: 'CCC = DIO + DSO − DPO',
    formulaEn: 'CCC = DIO + DSO − DPO',
    definition:
      'Cyklus přeměny hotovosti — počet dní mezi tím, kdy firma zaplatí dodavatelům, a kdy obdrží peníze od zákazníků. Kratší cyklus znamená efektivnější řízení pracovního kapitálu.',
    definitionEn:
      'The cash conversion cycle — the number of days between paying suppliers and collecting cash from customers. A shorter cycle means more efficient working capital management.',
    related: ['workingCapital'],
  },
  {
    id: 'workingCapital',
    title: 'Working Capital',
    aliases: ['Working Capital', 'Pracovní kapitál'],
    category: 'efficiency',
    formula: 'Working Capital = Oběžná aktiva − Krátkodobé závazky',
    formulaEn: 'Working Capital = Current assets − Current liabilities',
    definition:
      'Pracovní kapitál — krátkodobý likvidní polštář potřebný k běžnému chodu firmy. Záporný pracovní kapitál může signalizovat napětí, ale paradoxně také silnou vyjednávací pozici (Apple, Walmart).',
    definitionEn:
      'Working capital — the short-term liquidity cushion needed to run day-to-day operations. Negative working capital can signal strain, but paradoxically also strong bargaining power (Apple, Walmart).',
    related: ['currentRatio', 'ccc'],
  },
  {
    id: 'ocf',
    title: 'Operating Cash Flow',
    abbreviation: 'OCF',
    aliases: ['OCF', 'Operating Cash Flow', 'Provozní cash flow'],
    category: 'cashFlow',
    definition:
      'Hotovostní toky z provozní činnosti. Ukazuje, kolik skutečné hotovosti firma generuje ze svého běžného byznysu — důležitější než účetní zisk, protože je obtížnější manipulovat.',
    definitionEn:
      'Cash flows from operating activities. It shows how much actual cash the company generates from its everyday business — more meaningful than accounting profit because it is harder to manipulate.',
    related: ['fcf', 'cashFlowStatement'],
  },
  {
    id: 'fcf',
    title: 'Free Cash Flow',
    abbreviation: 'FCF',
    aliases: ['FCF', 'Free Cash Flow', 'Volný cash flow'],
    category: 'cashFlow',
    formula: 'FCF = OCF − CapEx',
    formulaEn: 'FCF = OCF − CapEx',
    definition:
      'Volný cash flow — hotovost zbývající po pokrytí provozních a investičních potřeb. Tyto peníze může firma použít na dividendy, splátky dluhu, akvizice nebo zpětné odkupy akcií.',
    definitionEn:
      'Free cash flow — the cash remaining after covering operating and investment needs. The company can use it for dividends, debt repayment, acquisitions, or share buybacks.',
    related: ['ocf', 'capex'],
  },
  {
    id: 'capex',
    title: 'Capital Expenditures',
    abbreviation: 'CapEx',
    aliases: ['CapEx', 'Capital Expenditures', 'Kapitálové výdaje'],
    category: 'cashFlow',
    definition:
      'Kapitálové výdaje — investice do dlouhodobého majetku (budovy, stroje, technologie, software). Sníží volný cash flow, ale podporují budoucí růst a kapacitu.',
    definitionEn:
      'Capital expenditures — investments in long-term assets (buildings, machinery, technology, software). They reduce free cash flow but support future growth and capacity.',
    related: ['fcf'],
  },
  {
    id: 'dividendYield',
    title: 'Dividend Yield',
    aliases: ['Dividend Yield', 'Dividendový výnos'],
    category: 'perShare',
    formula: 'Dividend Yield = (Dividenda na akcii / Cena akcie) × 100 %',
    formulaEn: 'Dividend Yield = (Dividend per share / Share price) × 100%',
    definition:
      'Dividendový výnos — procentuální výnos z dividendy vůči současné ceně akcie. Důležitý ukazatel pro income investory zaměřené na pravidelný příjem.',
    definitionEn:
      'Dividend yield — the dividend expressed as a percentage of the current share price. An important metric for income investors focused on regular payouts.',
    related: ['payoutRatio'],
  },
  {
    id: 'payoutRatio',
    title: 'Payout Ratio',
    aliases: ['Payout Ratio', 'Výplatní poměr'],
    category: 'perShare',
    formula: 'Payout Ratio = (Dividendy / Čistý zisk) × 100 %',
    formulaEn: 'Payout Ratio = (Dividends / Net income) × 100%',
    definition:
      'Procento čistého zisku vyplacené ve formě dividend. Vyšší hodnota znamená méně reinvestic do růstu; pod 50 % je často považováno za udržitelné.',
    definitionEn:
      'The percentage of net income paid out as dividends. A higher value means less is reinvested in growth; below 50% is often considered sustainable.',
    related: ['dividendYield', 'netIncome'],
  },
  {
    id: 'revenueGrowth',
    title: 'Revenue Growth',
    aliases: ['Revenue Growth', 'Sales Growth', 'Růst tržeb', 'YoY Growth'],
    category: 'growth',
    formula: 'Revenue Growth = (Tržby aktuální − Tržby předchozí) / Tržby předchozí × 100 %',
    formulaEn: 'Revenue Growth = (Current revenue − Prior revenue) / Prior revenue × 100%',
    definition:
      'Meziroční růst tržeb (year-over-year). Základní ukazatel tempa rozvoje firmy — sleduje se obvykle kvartálně i ročně. Konzistentní dvouciferný růst je typický pro růstové firmy.',
    definitionEn:
      'Year-over-year revenue growth. The fundamental measure of how fast a company is expanding — typically tracked both quarterly and annually. Consistent double-digit growth is a hallmark of growth companies.',
    related: ['revenue', 'cagr'],
  },
  {
    id: 'cagr',
    title: 'Compound Annual Growth Rate',
    abbreviation: 'CAGR',
    aliases: ['CAGR', 'Compound Annual Growth Rate', 'Složená roční míra růstu'],
    category: 'growth',
    formula: 'CAGR = (Konečná hodnota / Počáteční hodnota)^(1/n) − 1',
    formulaEn: 'CAGR = (Ending value / Beginning value)^(1/n) − 1',
    definition:
      'Složená roční míra růstu za období n let. Vyhlazuje výkyvy a ukazuje průměrné roční tempo, jako by růst probíhal rovnoměrně. Standard pro porovnání víceletých trendů.',
    definitionEn:
      'The compound annual growth rate over a period of n years. It smooths out fluctuations and shows the average annual pace as if growth were perfectly steady. The standard for comparing multi-year trends.',
    related: ['revenueGrowth', 'epsGrowth'],
  },
  {
    id: 'epsGrowth',
    title: 'EPS Growth',
    aliases: ['EPS Growth', 'Earnings Growth', 'Růst zisku na akcii'],
    category: 'growth',
    formula: 'EPS Growth = (EPS aktuální − EPS předchozí) / EPS předchozí × 100 %',
    formulaEn: 'EPS Growth = (Current EPS − Prior EPS) / Prior EPS × 100%',
    definition:
      'Meziroční růst zisku na akcii. Klíčový pro hodnocení, zda firma reálně zvyšuje hodnotu pro akcionáře, ne jen tržby. Růst EPS rychlejší než růst tržeb naznačuje rostoucí marže nebo zpětné odkupy.',
    definitionEn:
      'Year-over-year growth in earnings per share. Key for judging whether a company is genuinely creating shareholder value, not just growing sales. EPS growing faster than revenue suggests expanding margins or share buybacks.',
    related: ['eps', 'revenueGrowth'],
  },
  {
    id: 'incomeStatement',
    title: 'Income Statement',
    aliases: ['Income Statement', 'Výkaz zisku a ztráty', 'Profit and Loss'],
    category: 'statements',
    definition:
      'Výkaz zisku a ztráty — shrnuje tržby, náklady a zisk za dané období (kvartál nebo rok). Odpovídá na otázku „jak firmě šel byznys".',
    definitionEn:
      'The income statement — summarizes revenue, expenses, and profit over a period (quarter or year). It answers the question "how did the business perform".',
    related: ['balanceSheet', 'cashFlowStatement'],
  },
  {
    id: 'balanceSheet',
    title: 'Balance Sheet',
    aliases: ['Balance Sheet', 'Rozvaha'],
    category: 'statements',
    definition:
      'Rozvaha — snapshot aktiv, závazků a vlastního kapitálu k danému dni. Odpovídá na otázku „co firma vlastní a kolik dluží".',
    definitionEn:
      'The balance sheet — a snapshot of assets, liabilities, and equity as of a given date. It answers the question "what does the company own and how much does it owe".',
    related: ['incomeStatement', 'cashFlowStatement'],
  },
  {
    id: 'cashFlowStatement',
    title: 'Cash Flow Statement',
    aliases: ['Cash Flow Statement', 'Výkaz peněžních toků'],
    category: 'statements',
    definition:
      'Výkaz peněžních toků — sleduje pohyb hotovosti v provozních, investičních a finančních činnostech. Odpovídá na otázku „odkud peníze přišly a kam šly".',
    definitionEn:
      'The cash flow statement — tracks the movement of cash across operating, investing, and financing activities. It answers the question "where did the money come from and where did it go".',
    related: ['ocf', 'fcf', 'incomeStatement'],
  },
  {
    id: 'form13f',
    title: 'Form 13F',
    abbreviation: '13F',
    aliases: ['13F', 'Form 13F', 'Formulář 13F', '13F hlášení'],
    category: 'investing',
    definition:
      'Čtvrtletní hlášení americké komise SEC, ve kterém institucionální správci s majetkem nad 100 mil. USD zveřejňují své pozice v amerických akciích. Publikuje se až 45 dní po konci kvartálu, data jsou tedy vždy zpožděná. Právě z 13F hlášení vychází sledování portfolií známých investorů.',
    definitionEn:
      'A quarterly SEC filing in which institutional managers with over $100M in assets under management disclose their US equity holdings. It is published up to 45 days after quarter end, so the data is always delayed. 13F filings are the basis for tracking famous investors\' portfolios.',
    related: ['institutionalInvestor', 'aum', 'portfolioWeight'],
  },
  {
    id: 'aum',
    title: 'Assets Under Management',
    abbreviation: 'AUM',
    aliases: ['AUM', 'Assets Under Management', 'Spravovaná aktiva', 'Majetek ve správě'],
    category: 'investing',
    definition:
      'Celková tržní hodnota aktiv, která investor nebo fond spravuje pro sebe a své klienty. Základní měřítko velikosti fondu — od AUM se často odvíjí i poplatky za správu. U 13F investorů odráží hodnotu vykázaného akciového portfolia.',
    definitionEn:
      'The total market value of assets an investor or fund manages on behalf of itself and its clients. The standard measure of a fund\'s size — management fees are often based on it. For 13F investors, it reflects the value of the disclosed equity portfolio.',
    related: ['form13f', 'institutionalInvestor'],
  },
  {
    id: 'institutionalInvestor',
    title: 'Institutional Investor',
    aliases: ['Institutional Investor', 'Institucionální investor', 'Instituce'],
    category: 'investing',
    definition:
      'Profesionální investor spravující peníze jiných — fondy, banky, pojišťovny nebo penzijní fondy. Obchodují ve velkých objemech a jejich pohyby dokážou hýbat cenou akcie. Vysoký podíl institucí v akcionářské struktuře bývá vnímán jako známka kvality firmy.',
    definitionEn:
      'A professional investor managing money on behalf of others — funds, banks, insurers, or pension funds. They trade in large volumes and their moves can shift a stock\'s price. A high level of institutional ownership is often seen as a mark of a quality company.',
    related: ['form13f', 'aum'],
  },
  {
    id: 'portfolioTurnover',
    title: 'Portfolio Turnover',
    aliases: ['Portfolio Turnover', 'Obrátkovost portfolia', 'Obrat portfolia'],
    category: 'investing',
    definition:
      'Jak velkou část portfolia investor za dané období zobchoduje. Nízká obrátkovost znamená styl „kup a drž" typický pro dlouhodobé hodnotové investory; vysoká obrátkovost značí aktivní obchodování a časté změny pozic.',
    definitionEn:
      'How much of the portfolio an investor trades over a given period. Low turnover indicates a buy-and-hold style typical of long-term value investors; high turnover signals active trading and frequent position changes.',
    related: ['holdingPeriod', 'portfolioWeight'],
  },
  {
    id: 'holdingPeriod',
    title: 'Holding Period',
    aliases: ['Holding Period', 'Doba držení', 'Délka držení pozice'],
    category: 'investing',
    definition:
      'Jak dlouho investor drží pozici od nákupu do prodeje. V datech z 13F hlášení se měří v kvartálech. Delší doba držení naznačuje přesvědčení o dlouhodobé hodnotě firmy, krátká spíše taktické obchodování.',
    definitionEn:
      'How long an investor holds a position from purchase to sale. In 13F data it is measured in quarters. A longer holding period suggests conviction in the company\'s long-term value; a short one points to tactical trading.',
    related: ['portfolioTurnover', 'form13f'],
  },
  {
    id: 'portfolioWeight',
    title: 'Portfolio Weight',
    aliases: ['Portfolio Weight', 'Váha v portfoliu', 'Podíl na portfoliu'],
    category: 'investing',
    formula: 'Váha = (Hodnota pozice / Celková hodnota portfolia) × 100 %',
    formulaEn: 'Weight = (Position value / Total portfolio value) × 100%',
    definition:
      'Procento portfolia, které daná pozice představuje. Ukazuje, jak moc investor dané akcii věří — velké váhy znamenají koncentrované sázky, malé váhy diverzifikaci nebo jen testovací pozici.',
    definitionEn:
      'The percentage of the portfolio a given position represents. It shows how much conviction the investor has in the stock — large weights mean concentrated bets, small weights mean diversification or just a starter position.',
    related: ['aum', 'portfolioTurnover'],
  },
  {
    id: 'insiderTrading',
    title: 'Insider Trading',
    aliases: ['Insider Trading', 'Obchody insiderů', 'Insider obchody', 'Form 4'],
    category: 'investing',
    definition:
      'Legální, povinně hlášené obchody manažerů a členů představenstva s akciemi vlastní firmy — v USA se reportují komisi SEC na formuláři Form 4. Nezaměňovat s nelegálním insider tradingem, tedy obchodováním na základě neveřejných informací. Nákupy insiderů bývají čteny jako signál důvěry ve firmu.',
    definitionEn:
      'The legal, mandatorily reported form: trades in a company\'s own stock by executives and directors, filed with the SEC on Form 4. Not to be confused with illegal insider trading, i.e. trading on non-public information. Insider purchases are often read as a signal of confidence in the company.',
    related: ['form13f', 'institutionalInvestor'],
  },
  {
    id: 'benchmark',
    title: 'Benchmark',
    aliases: ['Benchmark', 'Srovnávací index', 'Referenční index'],
    category: 'investing',
    definition:
      'Srovnávací index, vůči kterému se měří výkonnost portfolia nebo fondu — nejčastěji S&P 500. Teprve porovnání s benchmarkem ukáže, zda investor trh překonává (outperformance), nebo za ním zaostává (underperformance).',
    definitionEn:
      'A comparison index against which a portfolio\'s or fund\'s performance is measured — most commonly the S&P 500. Only a comparison with the benchmark reveals whether an investor is beating the market (outperformance) or lagging behind it (underperformance).',
    related: ['beta', 'cagr'],
  },
]
