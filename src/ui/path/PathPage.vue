<script setup lang="ts">
// The way through the pieces: what to practise now, how to see the notes, and progress to take along.
import { computed } from "vue";
import { DEFAULT_AIDS, type Aids, type Progress } from "../../core/progress/index.ts";
import { PIECES } from "../../core/repertoire/index.ts";
import { suggest } from "../../core/learning-path/index.ts";
import TakeAlong from "./TakeAlong.vue";

const props = defineProps<{
  lang: "de" | "en";
  t: (key: string, values?: Record<string, string | number>) => string;
  progress: Progress;
  today: number;
  /** The browser refused to keep progress. */
  forgets: boolean;
}>();
const emit = defineEmits<{ aids: [aids: Aids]; progress: [progress: Progress] }>();

const LOOKS: Readonly<Record<string, Partial<Aids>>> = {
  named: {},
  staves: { names: false },
  both: { bars: true, colours: true },
  bars: { staves: false, bars: true, colours: true },
};
const look = computed(() => {
  const { aids } = props.progress;
  const same = ([, given]: [string, Partial<Aids>]) =>
    (["staves", "bars", "colours", "names"] as const).every(
      (name) => ({ ...DEFAULT_AIDS, ...given })[name] === aids?.[name],
    );
  return Object.entries(LOOKS).find(same)?.[0];
});
const pieces = computed(() => PIECES.map((piece) => ({ piece, next: suggest(props.progress, piece, props.today) })));
</script>

<template>
  <section :aria-label="t('path')">
    <article v-for="{ piece, next } in pieces" :key="piece.id" class="piece">
      <p>{{ t(`suggest-${next.reason}`) }}</p>
      <h2>{{ piece.lesson.title[lang] }}</h2>
      <p>
        {{ next.from === next.to ? t("bar", { bar: next.from }) : t("bars", { from: next.from, to: next.to }) }},
        {{ t(`part-hand-${next.part}`) }}
      </p>
      <a :href="`#${piece.id}`">{{ t("goOn") }}</a>
    </article>
    <p>{{ t("morePieces") }}</p>
    <p v-if="forgets" role="alert">{{ t("forgets") }}</p>

    <details :open="progress.aids === undefined">
      <summary>{{ t("howToPlay") }}</summary>
      <p>{{ t("howToPlayHint") }}</p>
      <label v-for="(given, name) in LOOKS" :key="name" :class="{ chosen: look === name }">
        <input
          type="radio"
          name="look"
          :checked="look === name"
          @change="emit('aids', { ...DEFAULT_AIDS, ...given })"
        />
        <span>
          <strong>{{ t(`look-${name}`) }}</strong>
          <span class="muted">{{ t(`look-${name}-hint`) }}</span>
        </span>
      </label>
    </details>
    <TakeAlong :progress="progress" :t="t" :lang="lang" @change="emit('progress', $event)" />
    <p>
      <a href="#akustik-test" class="plain">{{ t("title") }}</a>
      <span class="muted">{{ t("testHint") }}</span>
    </p>
    <p class="muted">{{ t("playHint") }}</p>
  </section>
</template>

<style scoped>
.piece {
  padding: 1.25rem;
  border-radius: 0.875rem;
  background: #0f172a;
  color: #f8fafc;
  box-shadow: 0 0 0 1px var(--page-border-soft);
}

.piece p {
  margin: 0;
  color: #cbd5e1;
}

.piece h2 {
  margin: 0.125rem 0 0.25rem;
  font-size: 1.75rem;
}

.piece a {
  display: flex;
  align-items: center;
  justify-content: center;
  min-height: 3rem;
  margin-top: 1rem;
  border-radius: 0.5rem;
  background: #fff;
  color: #0f172a;
  font-weight: 700;
  text-decoration: none;
}

summary {
  min-height: 2.75rem;
  line-height: 2.75rem;
  font-weight: 600;
  cursor: pointer;
}

label {
  display: flex;
  align-items: center;
  gap: 0.75rem;
  margin: 0.5rem 0;
  padding: 0.625rem 0.75rem;
  border: 1px solid var(--page-border);
  border-radius: 0.5rem;
}

label.chosen {
  border-color: var(--page-accent);
  box-shadow: inset 0 0 0 1px var(--page-accent);
}

label strong,
label .muted {
  display: block;
}

.muted {
  color: var(--page-muted);
}

.plain {
  display: inline-flex;
  align-items: center;
  min-height: 2.75rem;
  margin-right: 0.5rem;
  font-weight: 600;
}
</style>
