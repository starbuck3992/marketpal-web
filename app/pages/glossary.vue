<script setup lang="ts">
import type { GlossaryCategory, GlossaryTerm } from '~/data/glossary'
import { GLOSSARY_CATEGORIES, GLOSSARY_TERMS } from '~/data/glossary'

const { t } = useI18n()
const route = useRoute()
const router = useRouter()

const { query, category, grouped, filtered, availableLetters } = useGlossarySearch()

const initialQuery = (route.query.q as string | undefined) ?? ''
const initialCat = (route.query.cat as string | undefined) ?? 'all'
query.value = initialQuery
if (initialCat === 'all' || (GLOSSARY_CATEGORIES as readonly string[]).includes(initialCat)) {
  category.value = initialCat as typeof category.value
}

watch([query, category], ([q, c]) => {
  router.replace({
    query: {
      ...route.query,
      q: q || undefined,
      cat: c === 'all' ? undefined : c,
    },
  })
})

const termById = computed(() => new Map(GLOSSARY_TERMS.map(term => [term.id, term])))

const categoryItems = computed(() => [
  { key: 'all' as const, label: t('glossary.cat.all') },
  ...GLOSSARY_CATEGORIES.map(k => ({ key: k, label: t(`glossary.cat.${k}`) })),
])

const ALPHABET = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ'.split('')

function scrollToLetter(letter: string) {
  const el = document.getElementById(`letter-${letter}`)
  el?.scrollIntoView({ behavior: 'smooth', block: 'start' })
}

function scrollToTerm(id: string) {
  const el = document.getElementById(`term-${id}`)
  el?.scrollIntoView({ behavior: 'smooth', block: 'start' })
}

function categoryLabel(cat: GlossaryCategory): string {
  return t(`glossary.cat.${cat}`)
}

function relatedTerms(term: GlossaryTerm): GlossaryTerm[] {
  return (term.related ?? [])
    .map(id => termById.value.get(id))
    .filter((t): t is GlossaryTerm => Boolean(t))
}

useSeoMeta({
  title: t('glossary.metaTitle'),
  description: t('glossary.metaDescription'),
  ogTitle: t('glossary.metaTitle'),
  ogDescription: t('glossary.metaDescription'),
})
</script>

<template>
  <div class="max-w-4xl mx-auto px-4 sm:px-6 py-6 sm:py-10">
    <div class="mb-8">
      <h1 class="text-2xl sm:text-3xl font-bold text-highlighted tracking-tight">
        {{ $t('glossary.title') }}
      </h1>
      <p class="text-muted mt-2 text-sm sm:text-base">
        {{ $t('glossary.subtitle') }}
      </p>
    </div>

    <div class="sticky top-0 z-10 bg-base/95 backdrop-blur-sm pb-4 -mx-4 px-4 sm:-mx-6 sm:px-6 border-b border-default">
      <UInput
        v-model="query"
        icon="i-lucide-search"
        size="lg"
        :placeholder="$t('glossary.searchPlaceholder')"
        :ui="{ root: 'w-full' }"
        class="w-full"
      />

      <div class="mt-3 flex flex-wrap gap-1.5">
        <UButton
          v-for="item in categoryItems"
          :key="item.key"
          :color="category === item.key ? 'primary' : 'neutral'"
          :variant="category === item.key ? 'solid' : 'soft'"
          size="xs"
          class="cursor-pointer"
          @click="category = item.key"
        >
          {{ item.label }}
        </UButton>
      </div>

      <div class="mt-3 flex flex-wrap gap-0.5 text-xs">
        <button
          v-for="letter in ALPHABET"
          :key="letter"
          type="button"
          class="size-6 rounded flex items-center justify-center font-medium transition-colors"
          :class="availableLetters.has(letter)
            ? 'text-highlighted hover:bg-accented cursor-pointer'
            : 'text-dimmed/50 cursor-default'"
          :disabled="!availableLetters.has(letter)"
          @click="scrollToLetter(letter)"
        >
          {{ letter }}
        </button>
      </div>
    </div>

    <div v-if="grouped.length === 0" class="py-16 text-center">
      <UIcon name="i-lucide-search-x" class="size-10 text-dimmed mx-auto mb-3" />
      <p class="text-muted">
        {{ $t('glossary.empty', { query }) }}
      </p>
    </div>

    <div v-else class="mt-6 space-y-8">
      <section
        v-for="group in grouped"
        :id="`letter-${group.letter}`"
        :key="group.letter"
        class="scroll-mt-44"
      >
        <h2 class="text-xs font-semibold uppercase tracking-wider text-dimmed mb-3 sticky top-44 bg-base/90 backdrop-blur-sm py-1">
          {{ group.letter }}
        </h2>

        <div class="space-y-3">
          <article
            v-for="term in group.terms"
            :id="`term-${term.id}`"
            :key="term.id"
            class="rounded-xl border border-default bg-elevated p-4 sm:p-5 scroll-mt-48 hover:border-muted transition-colors"
          >
            <header class="flex flex-wrap items-baseline gap-x-3 gap-y-1 mb-2">
              <h3 class="text-base sm:text-lg font-semibold text-highlighted">
                <span v-if="term.abbreviation">{{ term.abbreviation }}</span>
                <span v-else>{{ term.title }}</span>
              </h3>
              <span
                v-if="term.abbreviation"
                class="text-sm text-muted"
              >
                {{ term.title }}
              </span>
              <span
                class="ml-auto inline-flex items-center text-xs font-medium px-2 py-0.5 rounded-full bg-accented text-muted"
              >
                {{ categoryLabel(term.category) }}
              </span>
            </header>

            <p class="text-sm text-default leading-relaxed">
              {{ term.definition }}
            </p>

            <div
              v-if="term.formula"
              class="mt-3 rounded-md bg-accented/60 px-3 py-2 font-mono text-xs sm:text-sm text-highlighted"
            >
              {{ term.formula }}
            </div>

            <p
              v-if="term.example"
              class="mt-2 text-xs text-muted italic"
            >
              {{ $t('glossary.example') }}: {{ term.example }}
            </p>

            <div
              v-if="relatedTerms(term).length > 0"
              class="mt-3 flex flex-wrap items-center gap-1.5"
            >
              <span class="text-xs text-dimmed">{{ $t('glossary.related') }}:</span>
              <button
                v-for="rel in relatedTerms(term)"
                :key="rel.id"
                type="button"
                class="text-xs px-2 py-0.5 rounded-full bg-accented hover:bg-muted text-muted hover:text-highlighted transition-colors cursor-pointer"
                @click="scrollToTerm(rel.id)"
              >
                {{ rel.abbreviation ?? rel.title }}
              </button>
            </div>
          </article>
        </div>
      </section>
    </div>

    <p class="mt-10 text-center text-xs text-dimmed">
      {{ $t('glossary.count', { n: filtered.length, total: GLOSSARY_TERMS.length }) }}
    </p>
  </div>
</template>
