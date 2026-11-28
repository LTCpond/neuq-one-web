import '@fontsource/archivo-black/latin-400.css'
import { createApp } from 'vue'
import App from './App.vue'
import { pageFrom } from './site'
import './style.css'

const root = document.querySelector<HTMLElement>('#app')!
createApp(App, { page: pageFrom(root.dataset.page) }).mount(root)
