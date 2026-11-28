<script setup lang="ts">
import { channelLabels } from '../releases/manifest'
import type { VersionState } from '../releases/version-service'
import { releasesPage } from '../site'
import ApkDownload from './ApkDownload.vue'

defineProps<{ version: VersionState }>()

const dateFormat = new Intl.DateTimeFormat('zh-CN', {
  dateStyle: 'medium',
  timeZone: 'Asia/Shanghai',
})
</script>

<template>
  <section id="download" class="download" aria-labelledby="download-title">
    <div class="shell download__layout">
      <div class="section-lead">
        <p class="eyebrow section-lead__label"><span class="mark" aria-hidden="true"></span>NEUQ ONE / ANDROID</p>
        <h2 id="download-title">下载<br />Android 版</h2>
        <p class="download__note">安装后，可使用学校统一身份认证账号连接教务。</p>
      </div>
      <div class="download__options">
        <div role="status" class="download__status">
          <p v-if="version.status === 'loading'">正在检查 Android 版本…</p>
          <p v-else-if="version.status === 'cached' && version.releases.length">
            暂时无法刷新，正在显示上次获取的版本信息。
          </p>
          <p v-else-if="version.status === 'unavailable' || version.status === 'cached'">
            暂时无法获取版本信息，请前往 GitHub Releases。
          </p>
          <p v-else-if="!version.releases.length">当前清单暂无 Android 版本。</p>
          <p v-else class="sr-only">已获取 Android 版本信息。</p>
        </div>

        <section
          v-for="(release, index) in version.releases"
          :key="release.channel + release.tag"
          class="download__release"
          :aria-labelledby="'release-' + release.channel"
        >
          <div class="download__heading">
            <h3 :id="'release-' + release.channel">{{ channelLabels[release.channel] }} <span>{{ release.tag }}</span></h3>
            <span v-if="index === 0 && version.releases.length > 1" class="download__badge">推荐</span>
          </div>
          <p v-if="release.date" class="download__date">
            更新于 <time :datetime="release.date">{{ dateFormat.format(new Date(release.date)) }}</time>
          </p>
          <ul v-if="release.downloads.length" class="download__files">
            <ApkDownload
              v-for="apk in release.downloads"
              :key="apk.abi"
              :apk="apk"
              :release-label="channelLabels[release.channel] + ' ' + release.tag"
            />
          </ul>
          <p v-else>请到 GitHub 发布页选择对应架构的 APK。</p>
          <details v-if="release.changelog.length" class="download__changes">
            <summary>本次更新<span class="sr-only">（{{ channelLabels[release.channel] }} {{ release.tag }}）</span></summary>
            <ul>
              <li v-for="(change, offset) in release.changelog" :key="offset">{{ change }}</li>
            </ul>
          </details>
          <a class="text-link" :href="release.pageUrl">
            GitHub 发布说明与附件<span class="sr-only">（{{ channelLabels[release.channel] }} {{ release.tag }}）</span>
          </a>
        </section>

        <a class="text-link" :href="releasesPage">查看所有 GitHub Releases</a>
      </div>
    </div>
  </section>
</template>
