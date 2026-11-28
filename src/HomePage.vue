<script setup lang="ts">
import SchedulePreview from './components/SchedulePreview.vue'
import FeaturePageView from './FeaturePage.vue'
import { featurePages, repository, version } from './site'

const release = `${repository}/releases/tag/${version}`
const downloads = [
  { arch: 'arm64-v8a', description: '大多数 Android 手机' },
  { arch: 'armeabi-v7a', description: '32 位 ARM 设备' },
  { arch: 'x86_64', description: 'x86-64 设备或模拟器' },
]

function downloadUrl(architecture: string) {
  return `https://download.neuq.one/releases/${version}/neuq-one-${version}-${architecture}.apk`
}
</script>

<template>
  <section class="hero" aria-labelledby="hero-title">
    <div class="shell hero__layout">
      <div class="hero__content">
        <p class="eyebrow hero__eyebrow"><span class="mark" aria-hidden="true"></span>东北大学秦皇岛分校 · 非官方校园工具</p>
        <h1 id="hero-title" class="hero__title" aria-label="NEUQ One">
          <span aria-hidden="true">NEUQ</span>
          <span class="hero__title-offset" aria-hidden="true">ONE.</span>
        </h1>
        <div class="hero__intro">
          <p class="hero__tagline">校园日程，自己掌握。</p>
          <p class="hero__description">课表、成绩、考试安排，集中在一个地方。<br class="hero__line-break" />空教室和校园卡，也能顺手查。</p>
          <div class="hero__actions">
            <a class="button button--yellow" href="#download">下载 Android 版</a>
            <a class="text-link" href="#timetable">看看课表</a>
          </div>
        </div>
      </div>

      <div class="hero__art">
        <div class="hero__edition">
          <span>ANDROID 公测</span>
          <span>{{ version }}</span>
        </div>
        <div class="hero__photo">
          <img src="./assets/campus-print.webp" alt="" fetchpriority="high" width="1440" height="960" />
        </div>
        <div class="hero__paper" aria-hidden="true">
          <SchedulePreview compact />
        </div>
        <span class="hero__cross" aria-hidden="true"></span>
      </div>
    </div>
  </section>

  <FeaturePageView v-for="(_, key) in featurePages" :key="key" :page="key" embedded />

  <section id="security" class="security" aria-labelledby="security-title">
    <div class="shell security__layout">
      <div class="section-lead">
        <p class="eyebrow section-lead__label"><span class="mark" aria-hidden="true"></span>数据安全 / PRIVACY</p>
        <h2 id="security-title">账号与<br />本机数据</h2>
      </div>
      <div class="security__detail">
        <dl>
          <div>
            <dt>学校账号</dt>
            <dd>学校账号交由校方统一身份认证入口验证。Android 可选择在本机加密保存密码，在「我的」随时删除。退出登录会清除已保存的学校密码和登录状态。</dd>
          </div>
          <div>
            <dt>本机缓存</dt>
            <dd>学业快照和最近一次同步的校园卡余额按学校账号保存在设备上。在「我的」可以查看和清理缓存。</dd>
          </div>
          <div>
            <dt>导出课表</dt>
            <dd>ICS 日历文件包含明文课表。分享前请检查其中的个人信息。</dd>
          </div>
        </dl>
        <div class="security__links">
          <a class="text-link" :href="repository + '#隐私与许可'">项目隐私说明</a>
          <a class="text-link" :href="repository + '/blob/main/SECURITY.md'">报告安全问题</a>
        </div>
      </div>
    </div>
  </section>

  <section id="download" class="download" aria-labelledby="download-title">
    <div class="shell download__layout">
      <div class="section-lead">
        <p class="eyebrow section-lead__label"><span class="mark" aria-hidden="true"></span>{{ version }} / 公开测试</p>
        <h2 id="download-title">下载<br />Android 版</h2>
        <p class="download__note">安装后，可使用学校统一身份认证账号连接教务。</p>
      </div>
      <div class="download__options">
        <ul>
          <li v-for="item in downloads" :key="item.arch">
            <a :href="downloadUrl(item.arch)" :aria-label="'下载 ' + item.arch + ' APK'">
              <div>
                <strong>{{ item.arch }}</strong>
                <span>{{ item.description }}</span>
              </div>
              <span class="download__file">APK</span>
            </a>
          </li>
        </ul>
        <a class="text-link" :href="release">查看 GitHub 发布说明</a>
      </div>
    </div>
  </section>
</template>
