import AboutPage from '@/views/AboutPage.vue'
import GlobalSettings from '@/views/GlobalSettings.vue'
import HowToUse from '@/views/HowToUse.vue'
import TodoList from '@/views/TodoList.vue'
import { createRouter, createWebHashHistory } from 'vue-router'

const router = createRouter({
  history: createWebHashHistory(import.meta.env.BASE_URL),
  routes: [
    {component: TodoList, path: '/'},
    {component: GlobalSettings, path: '/settings'},
    {component: AboutPage, path: '/about'},
    {component: HowToUse, path: '/help'},
  ],
})

export default router
