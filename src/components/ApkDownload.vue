<script setup lang="ts">
import { computed, ref } from 'vue'
import { architectures, type Apk } from '../releases/manifest'

const { apk, releaseLabel } = defineProps<{ apk: Apk; releaseLabel: string }>()
const copyStatus = ref('')
const sizeFormat = new Intl.NumberFormat('zh-CN', { maximumFractionDigits: 1 })
const sizeLabel = computed(() => {
  const bytes = apk.size
  if (bytes === undefined) return
  if (bytes >= 1024 ** 2) return `${sizeFormat.format(bytes / 1024 ** 2)} MiB`
  if (bytes >= 1024) return `${sizeFormat.format(bytes / 1024)} KiB`
  return `${sizeFormat.format(bytes)} B`
})

async function copyChecksum() {
  if (!apk.sha256) return
  copyStatus.value = ''
  try {
    await navigator.clipboard.writeText(apk.sha256)
    copyStatus.value = '已复制 SHA-256。'
  } catch {
    copyStatus.value = '无法自动复制，请选中上方校验值后手动复制。'
  }
}
</script>

<template>
  <li class="download__apk" :class="{ 'download__apk--preferred': apk.abi === 'arm64-v8a' }">
    <a
      class="download__primary"
      :href="apk.url ?? apk.fallbackUrl"
      :aria-label="`下载 ${releaseLabel} ${apk.abi} APK（${apk.url ? 'R2' : 'GitHub'}）`"
    >
      <span>
        <strong>{{ apk.abi }}<small v-if="apk.abi === 'arm64-v8a'" class="download__badge">推荐架构</small></strong>
        <span>{{ architectures[apk.abi] }}<template v-if="sizeLabel"> · {{ sizeLabel }}</template></span>
      </span>
      <span class="download__file">{{ apk.url ? '下载 APK' : 'GitHub APK' }}</span>
    </a>
    <div v-if="(apk.url && apk.fallbackUrl) || apk.sha256" class="download__apk-links">
      <a
        v-if="apk.url && apk.fallbackUrl"
        class="text-link"
        :href="apk.fallbackUrl"
      >GitHub 备用下载<span class="sr-only">（{{ releaseLabel }} {{ apk.abi }}）</span></a>
      <details v-if="apk.sha256" class="download__checksum">
        <summary>SHA-256<span class="sr-only">（{{ releaseLabel }} {{ apk.abi }}）</span></summary>
        <code>{{ apk.sha256 }}</code>
        <button type="button" class="text-link" @click="copyChecksum">复制校验值</button>
        <p class="download__copy-status" role="status">{{ copyStatus }}</p>
      </details>
    </div>
  </li>
</template>
