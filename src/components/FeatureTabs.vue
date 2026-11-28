<script setup lang="ts">
import { ref } from 'vue'

interface Tab {
  id: string
  label: string
  title: string
  description: string
}

const props = defineProps<{ tabs: readonly Tab[]; embedded?: boolean }>()
const selected = ref(props.tabs[0].id)
const tablist = ref<HTMLElement | null>(null)

function handleTabKeys(event: KeyboardEvent, index: number) {
  let nextIndex: number
  switch (event.key) {
    case 'ArrowRight':
      nextIndex = (index + 1) % props.tabs.length
      break
    case 'ArrowLeft':
      nextIndex = (index - 1 + props.tabs.length) % props.tabs.length
      break
    case 'Home':
      nextIndex = 0
      break
    case 'End':
      nextIndex = props.tabs.length - 1
      break
    default:
      return
  }

  event.preventDefault()
  selected.value = props.tabs[nextIndex].id
  tablist.value?.querySelectorAll('button')[nextIndex]?.focus()
}
</script>

<template>
  <div ref="tablist" class="features__tabs" role="tablist" aria-label="功能预览">
    <button
      v-for="(tab, index) in tabs"
      :id="'tab-' + tab.id"
      :key="tab.id"
      type="button"
      role="tab"
      :aria-selected="selected === tab.id"
      :aria-controls="'panel-' + tab.id"
      :tabindex="selected === tab.id ? 0 : -1"
      @click="selected = tab.id"
      @keydown="handleTabKeys($event, index)"
    >{{ tab.label }}</button>
  </div>

  <div
    v-for="tab in tabs"
    :id="'panel-' + tab.id"
    :key="tab.id"
    class="feature-panel"
    role="tabpanel"
    :aria-labelledby="'tab-' + tab.id"
    :hidden="selected !== tab.id"
    tabindex="0"
  >
    <div class="feature-panel__copy">
      <component :is="embedded ? 'h3' : 'h2'">{{ tab.title }}</component>
      <p>{{ tab.description }}</p>
    </div>
    <slot :tab="tab"></slot>
  </div>
</template>
