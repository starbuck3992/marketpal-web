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
  formula?: string
  example?: string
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
    definition:
      'Čistý zisk společnosti připadající na jednu akcii. Klíčový ukazatel ziskovosti z pohledu akcionáře — vyšší EPS znamená větší zisk na každou akcii v oběhu.',
    example:
      'Pokud má firma čistý zisk 1 mld. Kč a 100 mil. akcií v oběhu, EPS = 10 Kč.',
    related: ['netIncome', 'pe'],
  },
  {
    id: 'pe',
    title: 'Price to Earnings',
    abbreviation: 'P/E',
    aliases: ['P/E', 'PE', 'Price to Earnings', 'Poměr ceny k zisku'],
    category: 'valuation',
    formula: 'P/E = Cena akcie / EPS',
    definition:
      'Kolik korun jsou investoři ochotni zaplatit za jednu korunu zisku firmy. Vysoké P/E může znamenat vysoké očekávání růstu nebo nadhodnocení; nízké P/E může indikovat podhodnocenou akcii nebo problémy v byznysu.',
    related: ['eps', 'ps', 'pb'],
  },
  {
    id: 'pb',
    title: 'Price to Book',
    abbreviation: 'P/B',
    aliases: ['P/B', 'PB', 'Price to Book', 'Poměr ceny k účetní hodnotě'],
    category: 'valuation',
    formula: 'P/B = Cena akcie / Účetní hodnota na akcii',
    definition:
      'Poměr tržní ceny akcie k její účetní hodnotě. Pod 1 znamená, že trh oceňuje firmu méně než její účetní jmění; nad 1 vyjadřuje, že investoři vidí hodnotu nad rámec účetních aktiv.',
    related: ['bookValue', 'pe'],
  },
  {
    id: 'ps',
    title: 'Price to Sales',
    abbreviation: 'P/S',
    aliases: ['P/S', 'PS', 'Price to Sales', 'Poměr ceny k tržbám'],
    category: 'valuation',
    formula: 'P/S = Tržní kapitalizace / Tržby',
    definition:
      'Poměr tržní kapitalizace k ročním tržbám. Užitečné pro firmy bez zisku — porovnává hodnotu firmy s objemem prodejů. Často využívané u rychle rostoucích nebo ztrátových společností.',
    related: ['marketCap', 'revenue'],
  },
  {
    id: 'evEbitda',
    title: 'Enterprise Value to EBITDA',
    abbreviation: 'EV/EBITDA',
    aliases: ['EV/EBITDA', 'Enterprise Value to EBITDA'],
    category: 'valuation',
    formula: 'EV/EBITDA = Enterprise Value / EBITDA',
    definition:
      'Poměr hodnoty podniku k provoznímu zisku před úroky, daněmi a odpisy. Robustnější než P/E, protože ignoruje kapitálovou strukturu — vhodné pro porovnávání firem s různým zadlužením.',
    related: ['ev', 'ebitda'],
  },
  {
    id: 'ev',
    title: 'Enterprise Value',
    abbreviation: 'EV',
    aliases: ['EV', 'Enterprise Value', 'Hodnota podniku'],
    category: 'valuation',
    formula: 'EV = Market Cap + Celkový dluh − Hotovost a ekvivalenty',
    definition:
      'Hodnota podniku — kolik by stálo koupit celou firmu (akcie i převzít její dluhy, po odečtení hotovosti). Robustnější míra velikosti než tržní kapitalizace, používá se ve valuačních multiplech.',
    related: ['marketCap', 'evEbitda'],
  },
  {
    id: 'marketCap',
    title: 'Market Capitalization',
    abbreviation: 'Market Cap',
    aliases: ['Market Cap', 'Market Capitalization', 'Tržní kapitalizace'],
    category: 'general',
    formula: 'Market Cap = Cena akcie × Počet akcií v oběhu',
    definition:
      'Tržní kapitalizace — celková tržní hodnota všech vydaných akcií. Standardní měřítko velikosti firmy z pohledu investorů: small-cap, mid-cap, large-cap.',
    related: ['ev'],
  },
  {
    id: 'bookValue',
    title: 'Book Value',
    aliases: ['Book Value', 'Účetní hodnota'],
    category: 'valuation',
    formula: 'Book Value = Aktiva − Závazky',
    definition:
      'Účetní hodnota — vlastní kapitál připadající akcionářům. Teoretická hodnota společnosti, kdyby se prodal veškerý majetek a uhradily závazky.',
    related: ['pb'],
  },
  {
    id: 'beta',
    title: 'Beta',
    aliases: ['Beta'],
    category: 'general',
    definition:
      'Míra citlivosti akcie k pohybům trhu. Beta = 1 znamená, že se akcie hýbe v souladu s trhem; nad 1 je volatilnější; pod 1 méně. Klíčový vstup pro model CAPM.',
  },
  {
    id: 'revenue',
    title: 'Revenue',
    aliases: ['Revenue', 'Sales', 'Tržby'],
    category: 'statements',
    definition:
      'Celkové tržby z hlavní činnosti firmy za dané období. Vrcholový řádek (top line) výkazu zisku a ztráty — bez nákladů a dalších úprav.',
    related: ['grossProfit', 'netIncome'],
  },
  {
    id: 'grossProfit',
    title: 'Gross Profit',
    aliases: ['Gross Profit', 'Hrubý zisk'],
    category: 'statements',
    formula: 'Gross Profit = Tržby − Náklady prodaného zboží (COGS)',
    definition:
      'Hrubý zisk — tržby snížené o přímé náklady spojené s výrobou nebo nákupem prodaných produktů. Nezohledňuje provozní ani administrativní náklady.',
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
    related: ['ebitda', 'operatingMargin'],
  },
  {
    id: 'ebitda',
    title: 'Earnings Before Interest, Taxes, Depreciation and Amortization',
    abbreviation: 'EBITDA',
    aliases: ['EBITDA'],
    category: 'statements',
    formula: 'EBITDA = Provozní zisk + Odpisy + Amortizace',
    definition:
      'Zisk před úroky, daněmi, odpisy a amortizací. Ukazuje provozní výkonnost firmy bez vlivu finanční struktury a účetních politik. Často používáno jako proxy pro provozní cash flow.',
    related: ['ebit', 'evEbitda', 'ebitdaMargin'],
  },
  {
    id: 'netIncome',
    title: 'Net Income',
    aliases: ['Net Income', 'Čistý zisk'],
    category: 'statements',
    definition:
      'Čistý zisk po všech nákladech, úrocích a daních. Konečný výsledek hospodaření (bottom line), který se rozdělí mezi akcionáře nebo reinvestuje do firmy.',
    related: ['eps', 'netMargin'],
  },
  {
    id: 'grossMargin',
    title: 'Gross Margin',
    aliases: ['Gross Margin', 'Hrubá marže'],
    category: 'profitability',
    formula: 'Gross Margin = (Hrubý zisk / Tržby) × 100 %',
    definition:
      'Procentuální podíl hrubého zisku na tržbách. Ukazuje, kolik z každé koruny tržeb zůstává po pokrytí přímých výrobních nákladů.',
    related: ['grossProfit'],
  },
  {
    id: 'operatingMargin',
    title: 'Operating Margin',
    aliases: ['Operating Margin', 'Provozní marže'],
    category: 'profitability',
    formula: 'Operating Margin = (EBIT / Tržby) × 100 %',
    definition:
      'Provozní marže — kolik z každé koruny tržeb zůstává po pokrytí všech provozních nákladů (mimo úroky a daně).',
    related: ['ebit'],
  },
  {
    id: 'netMargin',
    title: 'Net Margin',
    aliases: ['Net Margin', 'Čistá marže'],
    category: 'profitability',
    formula: 'Net Margin = (Čistý zisk / Tržby) × 100 %',
    definition:
      'Čistá marže — finální procento tržeb, které se promění v čistý zisk po všech nákladech, úrocích a daních.',
    related: ['netIncome'],
  },
  {
    id: 'ebitdaMargin',
    title: 'EBITDA Margin',
    aliases: ['EBITDA Margin', 'EBITDA marže'],
    category: 'profitability',
    formula: 'EBITDA Margin = (EBITDA / Tržby) × 100 %',
    definition:
      'Procento tržeb přeměněné na EBITDA. Měří provozní efektivitu bez vlivu odpisů a kapitálové struktury.',
    related: ['ebitda'],
  },
  {
    id: 'roe',
    title: 'Return on Equity',
    abbreviation: 'ROE',
    aliases: ['ROE', 'Return on Equity', 'Návratnost vlastního kapitálu'],
    category: 'profitability',
    formula: 'ROE = (Čistý zisk / Vlastní kapitál) × 100 %',
    definition:
      'Návratnost vlastního kapitálu — kolik haléřů zisku firma generuje z každé koruny investované akcionáři. Klíčový ukazatel pro hodnocení managementu a efektivity.',
    related: ['roa', 'roic'],
  },
  {
    id: 'roa',
    title: 'Return on Assets',
    abbreviation: 'ROA',
    aliases: ['ROA', 'Return on Assets', 'Návratnost aktiv'],
    category: 'profitability',
    formula: 'ROA = (Čistý zisk / Aktiva) × 100 %',
    definition:
      'Návratnost aktiv. Měří, jak efektivně firma využívá svá aktiva ke generování zisku, bez ohledu na to, zda jsou financována vlastním kapitálem nebo dluhem.',
    related: ['roe', 'roic'],
  },
  {
    id: 'roic',
    title: 'Return on Invested Capital',
    abbreviation: 'ROIC',
    aliases: ['ROIC', 'Return on Invested Capital', 'Návratnost investovaného kapitálu'],
    category: 'profitability',
    formula: 'ROIC = (NOPAT / Investovaný kapitál) × 100 %',
    definition:
      'Návratnost investovaného kapitálu — kolik zisku po zdanění firma vyprodukuje z dluhu i vlastního kapitálu. Při srovnání s WACC ukazuje, zda firma vytváří, nebo ničí hodnotu.',
    related: ['roe', 'roa'],
  },
  {
    id: 'currentRatio',
    title: 'Current Ratio',
    aliases: ['Current Ratio', 'Běžná likvidita'],
    category: 'liquidity',
    formula: 'Current Ratio = Oběžná aktiva / Krátkodobé závazky',
    definition:
      'Ukazatel běžné likvidity — kolikrát oběžná aktiva pokrývají krátkodobé závazky. Hodnota nad 1 znamená, že firma má dostatek krátkodobých zdrojů na pokrytí splatných závazků.',
    related: ['quickRatio', 'cashRatio'],
  },
  {
    id: 'quickRatio',
    title: 'Quick Ratio',
    aliases: ['Quick Ratio', 'Acid Test', 'Pohotová likvidita'],
    category: 'liquidity',
    formula: 'Quick Ratio = (Oběžná aktiva − Zásoby) / Krátkodobé závazky',
    definition:
      'Pohotová likvidita — varianta current ratio bez zásob, které mohou být obtížněji prodejné. Konzervativnější pohled na schopnost firmy splnit krátkodobé závazky.',
    related: ['currentRatio', 'cashRatio'],
  },
  {
    id: 'cashRatio',
    title: 'Cash Ratio',
    aliases: ['Cash Ratio', 'Hotovostní likvidita'],
    category: 'liquidity',
    formula: 'Cash Ratio = (Hotovost + Krátkodobé investice) / Krátkodobé závazky',
    definition:
      'Hotovostní likvidita — nejpřísnější ukazatel: kolik krátkodobých závazků firma pokryje pouze nejlikvidnějšími prostředky.',
    related: ['currentRatio', 'quickRatio'],
  },
  {
    id: 'debtEquity',
    title: 'Debt to Equity',
    abbreviation: 'D/E',
    aliases: ['D/E', 'Debt to Equity', 'Zadluženost vlastního kapitálu'],
    category: 'leverage',
    formula: 'D/E = Celkový dluh / Vlastní kapitál',
    definition:
      'Poměr cizích a vlastních zdrojů. Vyšší hodnota znamená větší pákový efekt — vyšší potenciální výnos, ale i riziko v případě poklesu zisku.',
    related: ['debtAssets', 'interestCoverage'],
  },
  {
    id: 'debtAssets',
    title: 'Debt to Assets',
    aliases: ['Debt to Assets', 'Zadluženost aktiv'],
    category: 'leverage',
    formula: 'Debt to Assets = Celkový dluh / Celková aktiva',
    definition:
      'Procento aktiv financované dluhem. Nad 50 % obvykle indikuje silně zadluženou firmu závislou na cizích zdrojích.',
    related: ['debtEquity'],
  },
  {
    id: 'interestCoverage',
    title: 'Interest Coverage Ratio',
    aliases: ['Interest Coverage', 'Úrokové krytí'],
    category: 'leverage',
    formula: 'Interest Coverage = EBIT / Úrokové náklady',
    definition:
      'Kolikrát provozní zisk pokrývá úrokové náklady. Hodnota pod 1.5 signalizuje napjatou schopnost obsluhovat dluh; nad 3 je obecně považováno za bezpečné.',
    related: ['ebit', 'debtEquity'],
  },
  {
    id: 'assetTurnover',
    title: 'Asset Turnover',
    aliases: ['Asset Turnover', 'Obrat aktiv'],
    category: 'efficiency',
    formula: 'Asset Turnover = Tržby / Průměrná aktiva',
    definition:
      'Obrat aktiv — kolik korun tržeb firma vygeneruje z každé koruny aktiv. Vyšší hodnota znamená efektivnější využití aktiv.',
  },
  {
    id: 'inventoryTurnover',
    title: 'Inventory Turnover',
    aliases: ['Inventory Turnover', 'Obrat zásob'],
    category: 'efficiency',
    formula: 'Inventory Turnover = COGS / Průměrné zásoby',
    definition:
      'Obrat zásob — kolikrát ročně se zásoby obrátí. Vyšší hodnota většinou indikuje efektivní řízení zásob a silnou poptávku.',
  },
  {
    id: 'ccc',
    title: 'Cash Conversion Cycle',
    abbreviation: 'CCC',
    aliases: ['CCC', 'Cash Conversion Cycle', 'Cyklus přeměny hotovosti'],
    category: 'efficiency',
    formula: 'CCC = DIO + DSO − DPO',
    definition:
      'Cyklus přeměny hotovosti — počet dní mezi tím, kdy firma zaplatí dodavatelům, a kdy obdrží peníze od zákazníků. Kratší cyklus znamená efektivnější řízení pracovního kapitálu.',
    related: ['workingCapital'],
  },
  {
    id: 'workingCapital',
    title: 'Working Capital',
    aliases: ['Working Capital', 'Pracovní kapitál'],
    category: 'efficiency',
    formula: 'Working Capital = Oběžná aktiva − Krátkodobé závazky',
    definition:
      'Pracovní kapitál — krátkodobý likvidní polštář potřebný k běžnému chodu firmy. Záporný pracovní kapitál může signalizovat napětí, ale paradoxně také silnou vyjednávací pozici (Apple, Walmart).',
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
    related: ['fcf', 'cashFlowStatement'],
  },
  {
    id: 'fcf',
    title: 'Free Cash Flow',
    abbreviation: 'FCF',
    aliases: ['FCF', 'Free Cash Flow', 'Volný cash flow'],
    category: 'cashFlow',
    formula: 'FCF = OCF − CapEx',
    definition:
      'Volný cash flow — hotovost zbývající po pokrytí provozních a investičních potřeb. Tyto peníze může firma použít na dividendy, splátky dluhu, akvizice nebo zpětné odkupy akcií.',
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
    related: ['fcf'],
  },
  {
    id: 'dividendYield',
    title: 'Dividend Yield',
    aliases: ['Dividend Yield', 'Dividendový výnos'],
    category: 'perShare',
    formula: 'Dividend Yield = (Dividenda na akcii / Cena akcie) × 100 %',
    definition:
      'Dividendový výnos — procentuální výnos z dividendy vůči současné ceně akcie. Důležitý ukazatel pro income investory zaměřené na pravidelný příjem.',
    related: ['payoutRatio'],
  },
  {
    id: 'payoutRatio',
    title: 'Payout Ratio',
    aliases: ['Payout Ratio', 'Výplatní poměr'],
    category: 'perShare',
    formula: 'Payout Ratio = (Dividendy / Čistý zisk) × 100 %',
    definition:
      'Procento čistého zisku vyplacené ve formě dividend. Vyšší hodnota znamená méně reinvestic do růstu; pod 50 % je často považováno za udržitelné.',
    related: ['dividendYield', 'netIncome'],
  },
  {
    id: 'revenueGrowth',
    title: 'Revenue Growth',
    aliases: ['Revenue Growth', 'Sales Growth', 'Růst tržeb', 'YoY Growth'],
    category: 'growth',
    formula: 'Revenue Growth = (Tržby aktuální − Tržby předchozí) / Tržby předchozí × 100 %',
    definition:
      'Meziroční růst tržeb (year-over-year). Základní ukazatel tempa rozvoje firmy — sleduje se obvykle kvartálně i ročně. Konzistentní dvouciferný růst je typický pro růstové firmy.',
    related: ['revenue', 'cagr'],
  },
  {
    id: 'cagr',
    title: 'Compound Annual Growth Rate',
    abbreviation: 'CAGR',
    aliases: ['CAGR', 'Compound Annual Growth Rate', 'Složená roční míra růstu'],
    category: 'growth',
    formula: 'CAGR = (Konečná hodnota / Počáteční hodnota)^(1/n) − 1',
    definition:
      'Složená roční míra růstu za období n let. Vyhlazuje výkyvy a ukazuje průměrné roční tempo, jako by růst probíhal rovnoměrně. Standard pro porovnání víceletých trendů.',
    related: ['revenueGrowth', 'epsGrowth'],
  },
  {
    id: 'epsGrowth',
    title: 'EPS Growth',
    aliases: ['EPS Growth', 'Earnings Growth', 'Růst zisku na akcii'],
    category: 'growth',
    formula: 'EPS Growth = (EPS aktuální − EPS předchozí) / EPS předchozí × 100 %',
    definition:
      'Meziroční růst zisku na akcii. Klíčový pro hodnocení, zda firma reálně zvyšuje hodnotu pro akcionáře, ne jen tržby. Růst EPS rychlejší než růst tržeb naznačuje rostoucí marže nebo zpětné odkupy.',
    related: ['eps', 'revenueGrowth'],
  },
  {
    id: 'incomeStatement',
    title: 'Income Statement',
    aliases: ['Income Statement', 'Výkaz zisku a ztráty', 'Profit and Loss'],
    category: 'statements',
    definition:
      'Výkaz zisku a ztráty — shrnuje tržby, náklady a zisk za dané období (kvartál nebo rok). Odpovídá na otázku „jak firmě šel byznys".',
    related: ['balanceSheet', 'cashFlowStatement'],
  },
  {
    id: 'balanceSheet',
    title: 'Balance Sheet',
    aliases: ['Balance Sheet', 'Rozvaha'],
    category: 'statements',
    definition:
      'Rozvaha — snapshot aktiv, závazků a vlastního kapitálu k danému dni. Odpovídá na otázku „co firma vlastní a kolik dluží".',
    related: ['incomeStatement', 'cashFlowStatement'],
  },
  {
    id: 'cashFlowStatement',
    title: 'Cash Flow Statement',
    aliases: ['Cash Flow Statement', 'Výkaz peněžních toků'],
    category: 'statements',
    definition:
      'Výkaz peněžních toků — sleduje pohyb hotovosti v provozních, investičních a finančních činnostech. Odpovídá na otázku „odkud peníze přišly a kam šly".',
    related: ['ocf', 'fcf', 'incomeStatement'],
  },
]
