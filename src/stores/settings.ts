import { ElMessage } from "element-plus";
import { defineStore } from "pinia";
import { ref, watch } from 'vue'

interface Settings {
  confirmations: {
    clearTodoList: boolean,
    deleteDoneTodoItem: boolean,
    deleteOneTodoItem: boolean
  },
  alwaysShowTimeOnAddTodoItem: boolean
  showUUID: boolean
}

export const defaultSettings: Settings = {
  confirmations: {
    clearTodoList: true,
    deleteDoneTodoItem: true,
    deleteOneTodoItem: true
  },
  alwaysShowTimeOnAddTodoItem: false,
  showUUID: false
}

export const useSettingsStore = defineStore('settingsStore', () => {
  const savedSettings = localStorage.getItem("settings")
  const parsedSettings = savedSettings ? JSON.parse(savedSettings) : defaultSettings
  const settings = ref<Settings>(parsedSettings)

  watch(settings, (newSettings) => {
    localStorage.setItem('settings', JSON.stringify(newSettings))
  }, {deep: true})

  function resetSettings(){
    settings.value = defaultSettings
    ElMessage({
      message: '重置成功！',
      type: 'success'
    })
  }

  return {
    settings,
    resetSettings
  }
})
