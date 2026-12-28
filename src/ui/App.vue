<script setup lang="ts">
// The root component. Chooses the instrument: so far the microphone.
import { onMounted, shallowRef } from "vue";
import type { Input } from "@lernapps/app-templates/interactive";
import type { State } from "../core/index.ts";
import AcousticTest from "./acoustic-test/AcousticTest.vue";
import { createMicrophone } from "./instruments/microphone.ts";

defineProps<{ state: State; lang: string }>();
const devices = shallowRef<MediaDevices>();
onMounted(() => {
  devices.value = navigator.mediaDevices;
});
const emit = defineEmits<{ input: [input: Input] }>();
</script>

<template>
  <AcousticTest
    :state="state"
    :lang="lang"
    :create-ear="() => createMicrophone(devices)"
    @input="emit('input', $event)"
  />
</template>
