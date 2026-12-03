import { createApp } from 'vue'
import { createPinia } from 'pinia'
import App from './App.vue'
import { localStoragePersist } from './stores/persist'
import './style.css'

const pinia = createPinia()
pinia.use(localStoragePersist)

createApp(App).use(pinia).mount('#app')
