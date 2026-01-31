<script setup lang="ts">
// 本地化
import { ElConfigProvider } from 'element-plus'
import zhCn from 'element-plus/es/locale/lang/zh-cn'

// 管 Element Plus 的组件的时间
import 'dayjs/locale/zh-cn'
import { onMounted } from 'vue';
import { defaultSettings } from './stores/settings';

// 初始化
onMounted(() => {
  if (!localStorage.getItem("todoList")) {
    localStorage.setItem("todoList", "[]")
  }
  if (!localStorage.getItem("settings")) {
    localStorage.setItem("settings", JSON.stringify(defaultSettings))
  }
})

// 然后是我自己瞎写的组件，放这里

// 以及一些杂七杂八的数据
</script>

<template>
  <el-config-provider :locale="zhCn">
    <el-container>
      <el-aside width="120px" id="fixed-aside">
        <el-menu router>
          <el-menu-item index="/"><font-awesome-icon icon="fas fa-list-check" />待办列表</el-menu-item>
          <el-menu-item index="/settings"><font-awesome-icon icon="fas fa-gear" />设置</el-menu-item>
          <el-menu-item index="/about"><font-awesome-icon icon="fas fa-info" />关于</el-menu-item>
          <el-menu-item index="/help"><font-awesome-icon icon="fas fa-question" />帮助</el-menu-item>
        </el-menu>
      </el-aside>
      <el-container>
        <el-main id="main">
          <RouterView />
        </el-main>
      </el-container></el-container>
  </el-config-provider>
</template>

<style scoped lang="scss">
body {
  font-family:
    Inter, 'Helvetica Neue', Helvetica, 'PingFang SC', 'Hiragino Sans GB', 'Microsoft YaHei',
    '微软雅黑', Arial, sans-serif;
}

.shadow-example {
  display: flex;
  gap: 32px;
}

.el-row {
  margin-bottom: 20px;

  &:last-child {
    margin-bottom: 0;
  }
}

#main {
  // padding: 16px;
  margin-left: 120px;
}

#fixed-aside {
  position: fixed;
  top: 0;
  left: 0;
  height: 100vh;
  z-index: 999;
}
</style>
