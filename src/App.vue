<script setup lang="ts">
import HomePage from './HomePage.vue'
import { features, repository } from './site'

const appIcon = import.meta.env.BASE_URL + 'app-icon.png'
</script>

<template>
  <a class="skip-link" href="#main">跳到主要内容</a>

  <header class="masthead">
    <div class="shell masthead__inner">
      <a class="brand" href="./" aria-label="NEUQ One 首页" aria-current="page">
        <img :src="appIcon" alt="" width="34" height="34" />
        <span>NEUQ ONE</span>
      </a>
      <nav class="main-nav" aria-label="主导航">
        <a
          v-for="(feature, key) in features"
          :key="key"
          :href="'#' + key"
        >{{ feature.label }}</a>
        <a href="#security">数据安全</a>
        <a href="#download">下载</a>
      </nav>
      <a class="source-link" :href="repository">GitHub</a>
    </div>
  </header>

  <main id="main" tabindex="-1">
    <HomePage />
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
