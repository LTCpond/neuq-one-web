<script setup lang="ts">
import FeaturePageView from './FeaturePage.vue'
import HomePage from './HomePage.vue'
import { featurePages, repository, type Page } from './site'

const props = defineProps<{ page: Page }>()

const appIcon = import.meta.env.BASE_URL + 'app-icon.png'

function homeSection(id: string) {
  return (props.page === 'home' ? '' : './') + '#' + id
}
</script>

<template>
  <a class="skip-link" href="#main">跳到主要内容</a>

  <header class="masthead">
    <div class="shell masthead__inner">
      <a class="brand" href="./" aria-label="NEUQ One 首页" :aria-current="page === 'home' ? 'page' : undefined">
        <img :src="appIcon" alt="" width="34" height="34" />
        <span>NEUQ ONE</span>
      </a>
      <nav class="main-nav" aria-label="主导航">
        <a
          v-for="(feature, key) in featurePages"
          :key="key"
          :href="homeSection(key)"
        >{{ feature.label }}</a>
        <a :href="homeSection('security')">数据安全</a>
        <a :href="homeSection('download')">下载</a>
      </nav>
      <a class="source-link" :href="repository">GitHub</a>
    </div>
  </header>

  <main id="main" tabindex="-1">
    <HomePage v-if="page === 'home'" />
    <FeaturePageView v-else :page="page" />
  </main>

  <footer class="site-footer">
    <div class="shell site-footer__inner">
      <p><strong>NEUQ One</strong> · 东北大学秦皇岛分校非官方校园工具</p>
      <nav aria-label="项目链接">
        <a :href="repository">源代码</a>
        <a :href="repository + '/issues'">问题反馈</a>
      </nav>
    </div>
  </footer>
</template>
