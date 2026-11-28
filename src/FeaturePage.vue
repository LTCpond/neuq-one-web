<script setup lang="ts">
import { onMounted, onUnmounted, ref } from 'vue'
import FeatureTabs from './components/FeatureTabs.vue'
import SchedulePreview from './components/SchedulePreview.vue'
import { featurePages, type FeaturePage } from './site'

const props = defineProps<{ page: FeaturePage; embedded?: boolean }>()
const panel = ref<HTMLElement | null>(null)
let observer: IntersectionObserver | undefined

onMounted(() => {
  const target = panel.value
  if (!props.embedded || !target || !('IntersectionObserver' in window) ||
      window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
    return
  }

  const revealInset = Math.min(160, Math.round(window.innerHeight / 4))
  target.dataset.reveal = 'pending'
  observer = new IntersectionObserver(([entry]) => {
    if (!entry.isIntersecting) return
    target.dataset.reveal = 'shown'
    observer?.disconnect()
  }, { rootMargin: `0px 0px -${revealInset}px 0px` })
  observer.observe(target)
})

function finishEntrance() {
  observer?.disconnect()
  if (panel.value) delete panel.value.dataset.reveal
}

onUnmounted(() => observer?.disconnect())

const featureTabs = {
  academic: [
    {
      id: 'grades',
      label: '本学期成绩',
      title: '这学期，学得怎么样？',
      description: '查看各门课的成绩和本学期 GPA，也可以切换学期或查看 GPA 趋势。',
    },
    {
      id: 'plan',
      label: '培养方案',
      title: '还差几门，多少学分？',
      description: '对照培养方案查看不同类别的学分完成进度，以及各门课程的完成状态。',
    },
    {
      id: 'exams',
      label: '考试安排',
      title: '考什么，在哪考？',
      description: '手动记录考试时间和地点，支持同步到周课表。可在课表设置中调整是否显示考试。',
    },
  ],
  services: [
    {
      id: 'classrooms',
      label: '空教室',
      title: '找个地方自习。',
      description: '在 App 里按日期、楼栋和节次查看空教室。结果会标出数据采集时间。',
    },
    {
      id: 'campus-card',
      label: '校园卡',
      title: '余额、充值、付款码。',
      description: '通过学校统一身份认证查询校园卡余额，前往校方页面办理充值，也可出示校园卡付款二维码。',
    },
    {
      id: 'campus-mail',
      label: '校园邮箱',
      title: '学校邮件，随手收发。',
      description: '用学生邮箱的客户端专用密码连接。可以查看文件夹、搜索和收发邮件，也可以保存附件。',
    },
  ],
} as const

const grades = [
  { name: '高等数学', score: 92 },
  { name: '大学英语', score: 87 },
  { name: '程序设计', score: 95 },
]

const credits = [
  { name: '通识课程', earned: 24, required: 30 },
  { name: '专业课程', earned: 31, required: 50 },
  { name: '实践环节', earned: 6, required: 16 },
]

const exams = [
  { name: '线性代数', date: '12 月 18 日', time: '09:00–11:00', room: '教学楼 A203' },
  { name: '程序设计', date: '12 月 21 日', time: '14:00–16:00', room: '实验楼 302' },
]

const messages = [
  { subject: '实验报告提交时间', sender: '课程助教', time: '10:24' },
  { subject: '图书借阅到期提醒', sender: '图书馆服务台', time: '08:30' },
]
</script>

<template>
  <section
    :id="page"
    class="detail-page"
    :class="['detail-page--' + page, { 'detail-page--embedded': embedded }]"
    :aria-labelledby="page + '-title'"
  >
    <div class="shell detail-page__layout">
      <div class="detail-page__lead">
        <p class="eyebrow"><span class="mark" aria-hidden="true"></span>NEUQ ONE / {{ featurePages[page].english }}</p>
        <component :is="embedded ? 'h2' : 'h1'" :id="page + '-title'">
          <template v-if="page === 'services'">校园<br />服务</template>
          <template v-else>{{ featurePages[page].label }}</template>
        </component>
        <p>{{ featurePages[page].intro }}</p>
      </div>

      <div v-if="page === 'timetable'" ref="panel" class="detail-page__body" @focusin="finishEntrance" @animationend.self="finishEntrance">
        <SchedulePreview />
        <dl class="timetable-details">
          <div><dt>12 个节次</dt><dd>按学校作息时间显示周课表，可以编辑本机课表。</dd></div>
          <div><dt>课程提醒</dt><dd>可在上课前 5、10、15 或 30 分钟提醒。</dd></div>
          <div><dt>日历导出</dt><dd>导出 ICS 文件，在常用日历里查看课程。</dd></div>
          <div><dt>桌面小组件</dt><dd>在 Android 桌面查看今日课表或周课表。可在 App 内的「我的 → 桌面小组件」预览。</dd></div>
        </dl>
      </div>

      <div v-else ref="panel" class="detail-page__body" @focusin="finishEntrance" @animationend.self="finishEntrance">
        <FeatureTabs :tabs="featureTabs[page]" :embedded="embedded" v-slot="{ tab }">
          <div class="sample">
            <div class="sample__bar">
              <strong>{{ tab.label }}</strong>
              <span class="demo-label">演示数据</span>
            </div>

            <template v-if="tab.id === 'grades'">
              <div class="sample__summary">
                <span>本学期 GPA</span>
                <strong>3.72</strong>
              </div>
              <ul class="sample__rows">
                <li v-for="grade in grades" :key="grade.name">
                  <span>{{ grade.name }}</span>
                  <span class="sample__meter" aria-hidden="true">
                    <span :style="{ width: grade.score + '%' }"></span>
                  </span>
                  <strong>{{ grade.score }} 分</strong>
                </li>
              </ul>
            </template>

            <ul v-else-if="tab.id === 'plan'" class="sample__rows">
              <li v-for="credit in credits" :key="credit.name">
                <span>{{ credit.name }}</span>
                <span class="sample__meter" aria-hidden="true">
                  <span :style="{ width: (credit.earned / credit.required) * 100 + '%' }"></span>
                </span>
                <strong>{{ credit.earned }} / {{ credit.required }} 学分</strong>
              </li>
            </ul>

            <ul v-else-if="tab.id === 'exams'" class="sample__exams">
              <li v-for="exam in exams" :key="exam.name">
                <span>{{ exam.date }}</span>
                <div>
                  <strong>{{ exam.name }}</strong>
                  <p>{{ exam.time }} · {{ exam.room }}</p>
                </div>
              </li>
            </ul>

            <div v-else-if="tab.id === 'classrooms'" class="room-sample">
              <div class="room-sample__heading">
                <strong>12 月 3 日 · 第 5–6 节</strong>
                <span>12:30 采集</span>
              </div>
              <ul>
                <li>教学楼 A203</li>
                <li>教学楼 B106</li>
              </ul>
            </div>

            <div v-else-if="tab.id === 'campus-card'" class="card-sample">
              <span>校园卡余额</span>
              <strong>¥ 86.50</strong>
            </div>

            <ul v-else-if="tab.id === 'campus-mail'" class="mail-sample">
              <li v-for="message in messages" :key="message.subject">
                <div>
                  <strong>{{ message.subject }}</strong>
                  <p>{{ message.sender }}</p>
                </div>
                <time>{{ message.time }}</time>
              </li>
            </ul>
          </div>
          <div v-if="tab.id === 'campus-card'" class="feature-panel__footer">
            <small>不支持「扫一扫」，该功能依赖微信。</small>
            <a
              class="text-link"
              href="https://xxhb.neuq.edu.cn/info/1018/2223.htm"
              target="_blank"
              rel="noopener"
            >查看学校校园卡使用指南</a>
          </div>
          <a
            v-else-if="tab.id === 'campus-mail'"
            class="text-link feature-panel__link"
            href="https://mails.neu.edu.cn/"
            target="_blank"
            rel="noopener"
          >打开东北大学学生邮箱</a>
        </FeatureTabs>
      </div>
    </div>
  </section>
</template>
