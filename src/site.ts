export const repository = 'https://github.com/LTCpond/neuq-one'
export const releasesPage = repository + '/releases'

export const features = {
  timetable: {
    label: '课表',
    english: 'TIMETABLE',
    intro: '按教学周查看上课时间和教室。左右滑动切换周次，提前收到上课提醒。',
  },
  academic: {
    label: '学业',
    english: 'ACADEMIC',
    intro: '看这一学期的成绩，对照培养方案跟进学分，再把考试时间和地点记下来。',
  },
  services: {
    label: '校园服务',
    english: 'CAMPUS SERVICES',
    intro: '查空教室、管理校园卡、收发校园邮箱。常用的校园服务随手就能打开。',
  },
} as const

export type Feature = keyof typeof features
