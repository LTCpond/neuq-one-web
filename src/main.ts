import { createApp } from 'vue'
import App from './App.vue'
import './style.css'

createApp(App).mount('#app')

// Deep links can be loaded before Vue mounts their targets.
const anchor = window.location.hash.slice(1)
document.getElementById(anchor)?.scrollIntoView({ behavior: 'instant' })
