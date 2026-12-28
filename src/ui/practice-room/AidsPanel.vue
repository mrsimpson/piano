<script setup lang="ts">
// Switches for everything that helps reading. Each works alone, but something always shows the notes.
import type { Aids } from "../../core/progress/index.ts";

const props = defineProps<{ aids: Aids; t: (key: string) => string }>();
const emit = defineEmits<{ change: [aids: Aids] }>();
const NAMES = ["staves", "bars", "colours", "names", "fingers", "nextKey"] as const;

function flip(name: (typeof NAMES)[number]) {
  const aids = { ...props.aids, [name]: !props.aids[name] };
  if (!aids.staves && !aids.bars) aids[name === "staves" ? "bars" : "staves"] = true;
  emit("change", aids);
}
</script>

<template>
  <fieldset>
    <legend>{{ t("aids") }}</legend>
    <label v-for="name in NAMES" :key="name">
      <input type="checkbox" :checked="aids[name]" @change="flip(name)" />
      {{ t(`aid-${name}`) }}
    </label>
  </fieldset>
</template>

<style scoped>
fieldset {
  display: flex;
  flex-wrap: wrap;
  gap: 0 1.25rem;
  margin: 0;
  padding: 0;
  border: 0;
}

legend {
  padding: 0;
  font-weight: 600;
}

label {
  display: inline-flex;
  align-items: center;
  gap: 0.5rem;
  min-height: 2.75rem;
}

input {
  width: 1.25rem;
  height: 1.25rem;
}
</style>
