<script lang="ts" setup>
// 颜色主题切换
import { isDark } from '@/utils/colorScheme'

import { useSettingsStore } from '@/stores/settings';
import { storeToRefs } from 'pinia';
import { ref } from 'vue';

const settingsStore = useSettingsStore()

const { settings } = storeToRefs(settingsStore)

const resetSettingsDialogStatus = ref(false)

const handleResetSettings = () => {
  settingsStore.resetSettings()
  resetSettingsDialogStatus.value = false
}
</script>

<template>
  <div>
    <h1>全局设置</h1>
    <el-card>
      <template #header>
        外观
      </template>
      <el-form>
        <el-form-item label="深色模式">
          <el-switch v-model="isDark" />
        </el-form-item>
      </el-form>
    </el-card>
    <el-divider />
    <el-card>
      <template #header>
        确认
      </template>
      <el-form>
        <el-form-item label="在清空待办列表时进行确认">
          <el-switch v-model="settings.confirmations.clearTodoList" />
        </el-form-item>
        <el-form-item label="在清空已完成待办项时进行确认">
          <el-switch v-model="settings.confirmations.deleteDoneTodoItem" />
        </el-form-item>
        <el-form-item label="在清空单个待办项时进行确认">
          <el-switch v-model="settings.confirmations.deleteOneTodoItem" />
        </el-form-item>
      </el-form>
    </el-card>
    <el-divider />
    <el-card>
      <template #header>
        其他
      </template>
      <el-form>
        <el-form-item label="添加待办项时总是默认显示时间">
          <el-switch v-model="settings.alwaysShowTimeOnAddTodoItem" />
        </el-form-item>
        <el-form-item label="显示每个待办项的 UUID">
          <el-switch v-model="settings.showUUID" />
        </el-form-item>
      </el-form>
      <el-button type="danger" @click="resetSettingsDialogStatus = true">重置设置</el-button>
    </el-card>
  </div>
  <el-dialog v-model="resetSettingsDialogStatus" title="警告">
    你即将重置所有设置！这是不可逆的，你确定吗？
    <template #footer>
      <el-button @click="resetSettingsDialogStatus = false">取消</el-button>
      <el-button type="danger" @click="handleResetSettings">确定</el-button>
    </template>
  </el-dialog>
</template>
