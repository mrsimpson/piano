<script setup lang="ts">
// Saves progress to a file and brings such a file back. Changes nothing before the learner agreed.
import { onMounted, ref } from "vue";
import { announce } from "@lernapps/tooling/a11y";
import { APP, merge, readFile, writeFile, type Progress } from "../../core/progress/index.ts";

const props = defineProps<{
  progress: Progress;
  t: (key: string, values?: Record<string, string>) => string;
  lang: string;
}>();
const emit = defineEmits<{ change: [progress: Progress] }>();
const link = ref<HTMLAnchorElement>();
const found = ref<{ exported: string; progress: Progress }>();
const message = ref("");
let share: ((file: File) => Promise<void>) | undefined;
onMounted(() => {
  // an app on the home screen has no downloads list; there the share sheet offers "save to files"
  if (!matchMedia("(display-mode: standalone)").matches) return;
  const { navigator } = window;
  share = async (file) => {
    if (!navigator.canShare?.({ files: [file] })) return saveFile(file);
    await navigator.share({ files: [file] }).catch(() => undefined); // the learner closed the sheet
  };
});

function say(text: string) {
  message.value = text;
  announce(text);
}

function saveFile(file: File) {
  const url = URL.createObjectURL(file);
  link.value!.href = url;
  link.value!.download = file.name;
  link.value!.click();
  setTimeout(() => URL.revokeObjectURL(url), 10_000);
}

async function save() {
  const now = new Date();
  const today = [now.getFullYear(), now.getMonth() + 1, now.getDate()].map((n) => String(n).padStart(2, "0")).join("-");
  const name = `${APP}-${props.t("fileName")}-${today}.json`;
  await (share ?? saveFile)(new File([writeFile(props.progress, today)], name, { type: "application/json" }));
}

async function open(event: Event) {
  const input = event.target as HTMLInputElement;
  const file = input.files?.[0];
  if (!file) return;
  found.value = undefined;
  const opened = readFile(await file.text());
  input.value = "";
  if (typeof opened === "string") return say(props.t(`file-${opened}`));
  found.value = opened;
  say(props.t("fileFound", { date: dateOf(opened.exported) }));
}
function dateOf(day: string): string {
  const date = new Date(`${day}T12:00:00`);
  return Number.isNaN(date.getTime()) ? day : date.toLocaleDateString(props.lang === "en" ? "en-GB" : "de-DE");
}

function add() {
  emit("change", merge(props.progress, found.value!.progress));
  found.value = undefined;
  say(props.t("fileAdded"));
}
function leave() {
  found.value = undefined;
  message.value = "";
}
</script>

<template>
  <details>
    <summary>{{ t("takeAlong") }}</summary>
    <p>{{ t("takeAlongWhere") }}</p>
    <p>{{ t("takeAlongSafari") }}</p>
    <a ref="link" hidden></a>
    <div class="buttons">
      <button type="button" @click="save">{{ t("saveFile") }}</button>
      <label class="file">
        {{ t("openFile") }}
        <input type="file" accept="application/json,.json" @change="open" />
      </label>
    </div>
    <p v-if="message">{{ message }}</p>
    <div v-if="found" class="buttons">
      <button type="button" class="main" @click="add">{{ t("fileAdd") }}</button>
      <button type="button" @click="leave">{{ t("fileLeave") }}</button>
    </div>
  </details>
</template>

<style scoped>
summary {
  min-height: 2.75rem;
  line-height: 2.75rem;
  font-weight: 600;
  cursor: pointer;
}

.buttons {
  display: flex;
  flex-wrap: wrap;
  gap: 0.5rem;
  margin: 0.75rem 0;
}

button,
.file {
  display: inline-flex;
  align-items: center;
  box-sizing: border-box;
  min-height: 2.75rem;
  padding: 0.4rem 0.9rem;
  border: 1px solid var(--page-border);
  border-radius: 0.5rem;
  background: transparent;
  color: inherit;
  font: inherit;
  cursor: pointer;
}

.file {
  position: relative;
}

.file input {
  position: absolute;
  inset: 0;
  opacity: 0;
  cursor: pointer;
}

.file:focus-within {
  outline: 3px solid var(--page-accent);
  outline-offset: 2px;
}

.main {
  border-color: var(--page-accent);
  background: var(--page-accent);
  color: var(--page-on-accent);
  font-weight: 600;
}
</style>
