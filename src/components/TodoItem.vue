<script setup lang="ts">
import { useTodoListStore, type TodoItem } from '@/stores/todoList';
import { useSettingsStore } from '@/stores/settings';
import { reactive, ref } from 'vue'

const todoListStore = useTodoListStore()
const settingsStore = useSettingsStore()

const props = defineProps<{
  uuid: string,
  showTime?: boolean
}>()

defineEmits(['edit'])

const formatTime = (time: Date | string) => {
  const date = time instanceof Date ? time : new Date(time)
  const formatted = {
    year: date.getFullYear().toString(),
    month: (date.getMonth() + 1).toString().padStart(2, '0'),
    day: date.getDate().toString().padStart(2, '0'),
    hour: date.getHours().toString().padStart(2, '0'),
    minute: date.getMinutes().toString().padStart(2, '0'),
    second: date.getSeconds().toString().padStart(2, '0'),
  }
  return `${formatted.year}.${formatted.month}.${formatted.day} ${formatted.hour}:${formatted.minute}:${formatted.second}`
}

const todoItem = reactive(todoListStore.getTodoItemByUUID(props.uuid) as TodoItem)

const deleteTodoItemDialogStatus = ref(false)
const deleteTodoItemUUID = ref('')

const handleDeleteTodoItemDialogOpen = (uuid: string) => {
  if (settingsStore.settings.confirmations.deleteOneTodoItem) {
    deleteTodoItemDialogStatus.value = true
    deleteTodoItemUUID.value = uuid
  } else {
    todoListStore.deleteTodoItem(uuid)
  }
}

const handleDeleteTodoItem = (uuid: string) => {
  todoListStore.deleteTodoItem(uuid)
  deleteTodoItemDialogStatus.value = false
}

const handleChange = () => {
  todoItem.isDone = !todoItem.isDone
  todoListStore.toggleTodoItemStatus(props.uuid)
}
</script>

<template>
  <div>
    <el-card>
      <el-row justify="space-between">
        <el-col :span="20">
          <el-checkbox size="large" v-model="todoItem.isDone" @change="handleChange" />
          <el-text class="todo-item-thing"
            :class="{ 'todo-item-thing-important': todoItem.importance === 'important', 'todo-item-thing-very-important': todoItem.importance === 'veryImportant', 'todo-item-thing-is-done': todoItem.isDone }">
            <template v-if="todoItem.showTime">({{ formatTime(todoItem.time) }})&nbsp;</template>{{ todoItem.thing }}
          </el-text>
          <br>
          <el-text v-if="settingsStore.settings.showUUID">
            UUID: {{ todoItem.uuid }}
          </el-text>
        </el-col>
        <el-col :span="4" style="text-align: right;">
          <el-button @click="$emit('edit', uuid)"><font-awesome-icon icon="fas fa-pen" />修改</el-button>
          <el-button @click="handleDeleteTodoItemDialogOpen(uuid)" type="danger"><font-awesome-icon
              icon="fas fa-xmark" />删除</el-button>
        </el-col>
      </el-row>
    </el-card>
  </div>
  <el-dialog title="警告" v-model="deleteTodoItemDialogStatus">
    <p>你即将删除待办项“{{ todoListStore.getTodoItemByUUID(uuid)?.thing }}”
      <template v-if="settingsStore.settings.showUUID">
        （UUID: {{ todoListStore.getTodoItemByUUID(uuid)?.uuid }}）
      </template>
      ，此操作不可撤销！！！确定吗？
    </p>
    <el-checkbox v-model="settingsStore.settings.confirmations.deleteOneTodoItem">每次删除时提醒</el-checkbox>
    <template #footer>
      <el-button @click="deleteTodoItemDialogStatus = false">点错了（取消）</el-button>
      <el-button type="danger" @click="handleDeleteTodoItem(uuid)">我不做这个待办了（确定）</el-button>
    </template>
  </el-dialog>
</template>

<style lang="scss" scoped>
.todo-item-thing {
  margin-left: 16px;
  font-size: 1em;
}

.todo-item-thing-important {
  font-weight: bold;
  color: var(--el-color-warning)
}

.todo-item-thing-very-important {
  font-weight: bold;
  color: var(--el-color-danger)
}

.todo-item-thing-is-done {
  text-decoration: line-through;
  font-weight: normal;
}
</style>
