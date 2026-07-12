import { GLOSSARY_TERMS, type GlossaryCategory, type GlossaryTerm } from '~/data/glossary'

const COMBINING_MARKS = /[̀-ͯ]/g

function normalize(input: string): string {
  return input.toLowerCase().normalize('NFD').replace(COMBINING_MARKS, '').trim()
}

export interface GlossaryGroup {
  letter: string
  terms: GlossaryTerm[]
}

export function useGlossarySearch() {
  const query = ref('')
  const category = ref<GlossaryCategory | 'all'>('all')

  const filtered = computed<GlossaryTerm[]>(() => {
    const q = normalize(query.value)
    return GLOSSARY_TERMS.filter(term => {
      if (category.value !== 'all' && term.category !== category.value) return false
      if (!q) return true
      const haystack = [term.title, term.abbreviation ?? '', ...term.aliases, term.definition, term.definitionEn]
        .map(normalize)
        .join(' ')
      return haystack.includes(q)
    })
  })

  function sortKey(term: GlossaryTerm): string {
    return normalize(term.abbreviation ?? term.title)
  }

  const grouped = computed<GlossaryGroup[]>(() => {
    const sorted = [...filtered.value].sort((a, b) => sortKey(a).localeCompare(sortKey(b)))
    const groups = new Map<string, GlossaryTerm[]>()
    for (const term of sorted) {
      const letter = sortKey(term).charAt(0).toUpperCase() || '#'
      const arr = groups.get(letter) ?? []
      arr.push(term)
      groups.set(letter, arr)
    }
    return [...groups.entries()].map(([letter, terms]) => ({ letter, terms }))
  })

  const availableLetters = computed(() => new Set(grouped.value.map(g => g.letter)))

  return { query, category, filtered, grouped, availableLetters }
}
