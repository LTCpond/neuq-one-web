<script setup lang="ts">
defineProps<{ compact?: boolean }>()

const weekdays = ['一', '二', '三', '四', '五', '六', '日']
const periods = ['01', '03', '05', '07']
const courses = [
  { name: '高等数学', room: '教学楼 A203', day: 1, period: 1, color: 'blue' },
  { name: '大学英语', room: '教学楼 B106', day: 2, period: 2, color: 'pink' },
  { name: '程序设计', room: '实验楼 302', day: 2, period: 4, color: 'yellow' },
  { name: '线性代数', room: '教学楼 A305', day: 3, period: 1, color: 'yellow' },
  { name: '大学物理', room: '教学楼 B201', day: 3, period: 3, color: 'blue' },
  { name: '体育', room: '体育场', day: 4, period: 3, color: 'pink' },
  { name: '程序设计', room: '实验楼 302', day: 5, period: 2, color: 'green' },
] as const
</script>

<template>
  <div class="schedule" :class="{ 'schedule--compact': compact }">
    <div class="schedule__bar">
      <span class="schedule__brand">NEUQ One</span>
      <span class="demo-label">演示数据</span>
    </div>
    <div class="schedule__body">
      <div class="schedule__heading">
        <strong>{{ compact ? '周课表' : '第 8 教学周' }}</strong>
        <span>{{ compact ? '第 8 教学周' : '周一至周日' }}</span>
      </div>
      <div
        class="schedule__scroll"
        :role="compact ? undefined : 'region'"
        :aria-label="compact ? undefined : '周课表预览'"
        :tabindex="compact ? undefined : 0"
      >
        <div class="schedule__grid" role="table" aria-label="第 8 教学周演示课表">
          <div class="schedule__row" role="row">
            <span class="schedule__day" role="columnheader">节</span>
            <span
              v-for="day in (compact ? weekdays.slice(0, 5) : weekdays)"
              :key="day"
              class="schedule__day"
              role="columnheader"
              :aria-label="'周' + day"
            >{{ day }}</span>
          </div>
          <div v-for="(period, index) in periods" :key="period" class="schedule__row" role="row">
            <span class="schedule__period" role="rowheader">{{ period }}</span>
            <div
              v-for="day in (compact ? 5 : 7)"
              :key="day"
              class="schedule__cell"
              role="cell"
            >
              <template v-for="course in courses" :key="course.name + course.day">
                <span
                  v-if="course.day === day && course.period === index + 1"
                  class="schedule__course"
                  :class="'schedule__course--' + course.color"
                >
                  <strong>{{ course.name }}</strong>
                  <small v-if="!compact">{{ course.room }}</small>
                </span>
              </template>
            </div>
          </div>
        </div>
      </div>
      <p v-if="!compact" class="schedule__hint">左右滑动查看完整一周</p>
    </div>
  </div>
</template>
