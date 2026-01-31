<script setup lang="ts">
import TodoItem from '@/components/TodoItem.vue';
import { useTodoListStore, type Importance } from '@/stores/todoList';
import { useSettingsStore } from '@/stores/settings';
import { ElMessage } from 'element-plus';
import { storeToRefs } from 'pinia';
import { reactive, computed } from 'vue'

const todoListStore = useTodoListStore()
const settingsStore = useSettingsStore()
const { todoList } = storeToRefs(todoListStore)
// 对话框状态
const dialogStatus = reactive({
  addTodoItem: false, // 添加待办项
  clearDoneTodoItem: false, // 删除已完成的待办项
  clearTodoList: false, // 清空待办列表
  editTodoItem: false // 编辑待办项
})

const addTodoItemFormDefaultData = reactive({
  // 添加待办项表单的默认值
  time: new Date(),
  thing: '',
  importance: 'normal',
  showTime: settingsStore.settings.alwaysShowTimeOnAddTodoItem
})

const addTodoItemFormData = reactive(addTodoItemFormDefaultData)
const editTodoItemFormData = reactive({
  uuid: '',
  time: new Date(),
  thing: '',
  importance: 'normal',
  showTime: true
})

const filterFormData = reactive({
  keyword: '',
  importance: ['normal', 'important', 'veryImportant'],
  isDone: 'any'
})

const handleAddTodoItem = () => {
  const formData = addTodoItemFormData
  if (formData.thing !== '') {
    todoListStore.addTodoItem(formData.thing, formData.importance as Importance, formData.time, formData.showTime)
    ElMessage({
      message: "添加成功！",
      type: "success"
    })
    dialogStatus.addTodoItem = false
  }
}

const handleEditTodoItemDialogOpen = (uuid: string) => {
  Object.assign(editTodoItemFormData, todoListStore.getTodoItemByUUID(uuid))
  dialogStatus.editTodoItem = true
}

const handleAddTodoItemDialogOpen = () => {
  addTodoItemFormData.time = new Date()
  addTodoItemFormData.thing = ''
  addTodoItemFormData.importance = 'normal'
  addTodoItemFormData.showTime = settingsStore.settings.alwaysShowTimeOnAddTodoItem
  dialogStatus.addTodoItem = true
}

const handleClearTodoListDialogOpen = () => {
  if (settingsStore.settings.confirmations.clearTodoList) {
    dialogStatus.clearTodoList = true
  } else {
    todoListStore.clearTodoList()
  }
}

const handleClearDontTodoItemDialogOpen = () => {
  if (settingsStore.settings.confirmations.deleteDoneTodoItem) {
    dialogStatus.clearDoneTodoItem = true
  } else {
    todoListStore.clearDoneTodoItem()
  }
}

const handleEditTodoItem = () => {
  const formData = editTodoItemFormData
  if (formData.thing !== '') {
    todoListStore.editTodoItem(formData.uuid, formData.thing, formData.importance as Importance, formData.time, formData.showTime)
    ElMessage({
      message: '修改成功！',
      type: 'success'
    })
    dialogStatus.editTodoItem = false
  }
}

const handleClearTodoList = () => {
  todoListStore.clearTodoList()
  dialogStatus.clearTodoList = false
}

const handleClearDoneTodoItem = () => {
  todoListStore.clearDoneTodoItem()
  dialogStatus.clearDoneTodoItem = false
}

const filteredTodoList = computed(() => {
  const isDone = (isDone: boolean) => {
    return filterFormData.isDone === 'any' ? true : String(isDone) === filterFormData.isDone
  }

  const isFilteredImportance = (importance: Importance) => {
    return filterFormData.importance.includes(importance)
  }

  const includesKeyword = (thing: string) => {
    return filterFormData.keyword ? thing.includes(filterFormData.keyword) : true
  }

  return todoList.value.filter(item => isDone(item.isDone) && isFilteredImportance(item.importance) && includesKeyword(item.thing))
})
</script>

<template>
  <div>
    <h1>待办列表（共 {{ todoList.length }} 项，已显示 {{ filteredTodoList.length }} 项）</h1>
    <el-row>
      <el-col :span="12">
        <el-card style="height: 100%">
          <template #header>操作</template>
          <el-button @click="handleAddTodoItemDialogOpen" type="primary">添加待办项</el-button>
          <el-button @click="handleClearTodoListDialogOpen" type="danger">清空待办列表</el-button>
          <el-button @click="handleClearDontTodoItemDialogOpen" type="warning">清空已完成的待办项</el-button>
        </el-card>
      </el-col>
      <el-col :span="12">
        <el-card style="height: 100%">
          <template #header>筛选</template>
          <el-form>
            <el-form-item label="搜索">
              <el-input placeholder="输入待办名称" v-model="filterFormData.keyword" />
            </el-form-item>
            <el-form-item label="重要性">
              <el-checkbox-group v-model="filterFormData.importance" :min="1">
                <el-checkbox value="normal">一般</el-checkbox>
                <el-checkbox value="important">重要</el-checkbox>
                <el-checkbox value="veryImportant">非常重要</el-checkbox>
              </el-checkbox-group>
            </el-form-item>
            <el-form-item label="完成状态">
              <el-radio-group v-model="filterFormData.isDone">
                <el-radio-button label="未完成" value="false" />
                <el-radio-button label="已完成" value="true" />
                <el-radio-button label="未指定" value="any" />
              </el-radio-group>
            </el-form-item>
          </el-form>
        </el-card>
      </el-col>
    </el-row>
    <div>
      <el-divider v-if="filteredTodoList.length !== 0" />
      <el-space direction="vertical" fill wrap :fill-ratio="100" style="width: 100%">
        <TodoItem v-for="todoItem in filteredTodoList" :key="todoItem.uuid" :uuid="todoItem.uuid"
          :show-time="todoItem.showTime" @edit="handleEditTodoItemDialogOpen" />
      </el-space>
      <el-empty v-if="filteredTodoList.length === 0" description="无" />
    </div>
  </div>
  <el-dialog v-model="dialogStatus.editTodoItem" title="修改待办项" :show-close="false" :close-on-click-modal="false">
    <el-form>
      <el-form-item label="想做点什么（必填）">
        <el-input v-model="editTodoItemFormData.thing" placeholder="比如喝喝水、出门买东西" maxlength="60" show-word-limit />
      </el-form-item>
      <el-form-item label="重要性">
        <el-radio-group v-model="editTodoItemFormData.importance">
          <el-radio-button label="一般" value="normal" />
          <el-radio-button label="重要" value="important" />
          <el-radio-button label="非常重要" value="veryImportant" />
        </el-radio-group>
      </el-form-item>
      <el-form-item label="显示时间">
        <el-switch v-model="editTodoItemFormData.showTime" />
      </el-form-item>
      <el-form-item label="时间" v-if="editTodoItemFormData.showTime">
        <el-date-picker v-model="editTodoItemFormData.time" type="datetime" placeholder="选择一个时间"
          format="YYYY.MM.DD HH:mm:ss" />
      </el-form-item>
    </el-form>

    <template #footer>
      <el-button @click="dialogStatus.editTodoItem = false">取消</el-button>
      <el-button @click="handleEditTodoItem" type="primary"
        :disabled="editTodoItemFormData.thing.length === 0">确定</el-button>
    </template>
  </el-dialog>
  <el-dialog v-model="dialogStatus.addTodoItem" title="添加待办项" :show-close="false" :close-on-click-modal="false">
    <el-form>
      <el-form-item label="想做点什么（必填）">
        <el-input v-model="addTodoItemFormData.thing" placeholder="比如喝喝水、出门买东西" maxlength="60" show-word-limit />
      </el-form-item>
      <el-form-item label="重要性">
        <el-radio-group v-model="addTodoItemFormData.importance">
          <el-radio-button label="一般" value="normal" />
          <el-radio-button label="重要" value="important" />
          <el-radio-button label="非常重要" value="veryImportant" />
        </el-radio-group>
      </el-form-item>
      <el-form-item label="显示时间">
        <el-switch v-model="addTodoItemFormData.showTime" />
      </el-form-item>
      <el-form-item label="时间" v-if="addTodoItemFormData.showTime">
        <el-date-picker v-model="addTodoItemFormData.time" type="datetime" placeholder="选择一个时间"
          format="YYYY.MM.DD HH:mm:ss" />
      </el-form-item>
    </el-form>

    <template #footer>
      <el-button @click="dialogStatus.addTodoItem = false">取消</el-button>
      <el-button @click="handleAddTodoItem" type="primary"
        :disabled="addTodoItemFormData.thing.length === 0">确定</el-button>
    </template>
  </el-dialog>
  <el-dialog v-model="dialogStatus.clearTodoList" title="警告">
    <p>即将清除所有的待办项，且不可撤销！！！确定吗？</p>
    <el-checkbox v-model="settingsStore.settings.confirmations.clearTodoList">每次清除时提醒</el-checkbox>
    <template #footer>
      <el-button @click="dialogStatus.clearTodoList = false">取消</el-button>
      <el-button type="danger" @click="handleClearTodoList">确定</el-button>
    </template>
  </el-dialog>
  <el-dialog v-model="dialogStatus.clearDoneTodoItem" title="警告">
    <p>即将清除所有已完成的待办项，且不可撤销！！！确定吗？</p>
    <el-checkbox v-model="settingsStore.settings.confirmations.deleteDoneTodoItem">每次清除时提醒</el-checkbox>
    <template #footer>
      <el-button @click="dialogStatus.clearDoneTodoItem = false">取消</el-button>
      <el-button type="warning" @click="handleClearDoneTodoItem">确定</el-button>
    </template>
  </el-dialog>
</template>

<style lang="scss" scoped>
.el-row .el-col {
  padding: 16px;
}
</style>
