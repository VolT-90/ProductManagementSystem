import { createApp } from 'vue'
import App from './App.vue'
import router from './router'
import './assets/css/main.css'
import './assets/css/mediaQuery.css'
import PrimeVue from 'primevue/config';
import Aura from '@primeuix/themes/aura';
import 'primeicons/primeicons.css'

const app = createApp(App)

app.use(router)

console.log('PrimeVue:', PrimeVue)
console.log('PrimeVue type:', typeof PrimeVue)

app.use(PrimeVue, {
  theme: {
    preset: Aura,
  }
})

app.mount('#app')
