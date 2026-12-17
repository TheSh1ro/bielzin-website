<script setup lang="ts">
import { ref } from 'vue'
import { ArrowUpRight, ChevronLeft, ChevronRight, Pin, Play } from 'lucide-vue-next'

defineProps<{
  videos: { title: string; duration: string; href: string; cover: string }[]
}>()

const track = ref<HTMLElement>()
const index = ref(0)

function updateIndex() {
  const el = track.value
  if (el?.clientWidth) index.value = Math.round(el.scrollLeft / el.clientWidth)
}

function move(step: number) {
  const el = track.value
  if (el) el.scrollTo({ left: (index.value + step) * el.clientWidth })
}
</script>

<template>
  <section
    v-if="videos.length"
    class="panel tiktok"
    aria-label="TikTok"
    aria-roledescription="carrossel"
  >
    <div ref="track" class="track" @scroll="updateIndex">
      <a
        v-for="video in videos"
        :key="video.href"
        :href="video.href"
        target="_blank"
        rel="noopener noreferrer"
        class="slide"
      >
        <img class="cover" :src="video.cover" alt="" />
        <span class="brand"
          ><img src="/icons/tiktok.svg" width="30" height="30" alt="" />TikTok</span
        >
        <span class="pin"><Pin :size="14" fill="currentColor" aria-hidden="true" />Fixado</span>
        <strong>{{ video.title }}</strong>
        <span class="action"
          ><Play class="play" :size="15" fill="currentColor" aria-hidden="true" /> Assistir no
          TikTok <ArrowUpRight :size="15" aria-hidden="true" /><span>{{
            video.duration
          }}</span></span
        >
      </a>
    </div>
    <div v-if="videos.length > 1" class="controls">
      <button type="button" aria-label="Vídeo anterior" :disabled="index === 0" @click="move(-1)">
        <ChevronLeft :size="18" />
      </button>
      <span aria-live="polite">{{ index + 1 }} / {{ videos.length }}</span>
      <button
        type="button"
        aria-label="Próximo vídeo"
        :disabled="index === videos.length - 1"
        @click="move(1)"
      >
        <ChevronRight :size="18" />
      </button>
    </div>
  </section>
</template>

<style scoped>
.tiktok {
  min-width: 0;
  width: min(100%, 360px);
  justify-self: center;
}
.track {
  display: flex;
  overflow-x: auto;
  scroll-snap-type: x mandatory;
  scrollbar-width: none;
}
@media (prefers-reduced-motion: no-preference) {
  .track {
    scroll-behavior: smooth;
  }
}
.slide {
  flex: 0 0 100%;
  min-width: 0;
  aspect-ratio: 9 / 16;
  scroll-snap-align: start;
  position: relative;
  isolation: isolate;
  display: grid;
  grid-template-rows: auto 1fr auto;
  grid-template-columns: 1fr auto;
  padding: 12px 16px;
  gap: 10px;
  color: #fff;
  outline-offset: -3px;
}
.cover,
.slide::before {
  position: absolute;
  inset: 0;
  width: 100%;
  height: 100%;
  z-index: -2;
}
.cover {
  object-fit: contain;
}
.slide::before {
  content: '';
  z-index: -1;
  background: linear-gradient(transparent 81%, #09090afc 100%);
}
.brand,
.pin,
.action,
.controls {
  display: flex;
  align-items: center;
  gap: 6px;
}
.brand {
  font:
    800 1.25rem/1 system-ui,
    sans-serif;
  letter-spacing: -0.06em;
}
.brand img {
  filter: drop-shadow(-2px -1px #25f4ee) drop-shadow(2px 1px #fe2c55);
}
.pin {
  font-size: 0.75rem;
  font-weight: 700;
}
.slide strong,
.action {
  grid-column: 1 / -1;
}
.slide strong {
  align-self: end;
  font: 600 1.5rem/1.05 var(--display);
  letter-spacing: -0.055em;
}
.action {
  font-size: 0.8125rem;
  font-weight: 650;
}
.action span {
  margin-left: auto;
  color: var(--accent);
  font-variant-numeric: tabular-nums;
}
.slide:is(:hover, :focus-visible) .play {
  filter: drop-shadow(-2px -1px #25f4ee) drop-shadow(2px 1px #fe2c55);
}
.controls {
  justify-content: space-between;
  font-size: 0.8125rem;
}
.controls button {
  padding: 13px;
  color: inherit;
}
.controls button:disabled {
  opacity: 0.35;
  cursor: default;
}
</style>
