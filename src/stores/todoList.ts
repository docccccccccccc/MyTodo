import { ref, computed, watch } from 'vue'
import { defineStore } from 'pinia'
import { v4 as uuidv4 } from 'uuid'
import { ElMessage } from 'element-plus'

export type Importance = 'normal' | 'important' | 'veryImportant'

export interface TodoItem {
  time: Date,
  uuid: string,
  isDone: boolean,
  thing: string,
  importance: Importance,
  showTime: boolean
}

export const useTodoListStore = defineStore('todoList', () => {
  const savedTodoList = localStorage.getItem("todoList");
  const parsedTodoList = savedTodoList ? JSON.parse(savedTodoList) : []
  const todoList = ref<TodoItem[]>(parsedTodoList)

  const getTodoList = computed(() => {
    return todoList
  })

  watch(todoList, (value) => {
    localStorage.setItem('todoList', JSON.stringify(value))
  })

  function addTodoItem(thing: string, importance: Importance, time: Date, showTime: boolean) {
    todoList.value.push({
      time: time,
      uuid: uuidv4(),
      isDone: false,
      thing: thing,
      importance: importance,
      showTime: showTime
    })
    localStorage.setItem('todoList', JSON.stringify(todoList.value))
  }

  function getTodoItemByUUID(uuid: string) {
    const index = todoList.value.findIndex(item => item.uuid === uuid)
    if (index !== -1){
      // 找到了就处理
      return todoList.value[index]
    }
  }

  // 编辑待办项
  function editTodoItem(uuid: string, newThing: string, newImportance: Importance, newTime: Date, newShowTime: boolean) {
    const index = todoList.value.findIndex(item => item.uuid === uuid) // 先找一找索引
    if (index !== -1){
      // 找到了就处理
      (todoList.value[index] as TodoItem).thing = newThing;
      (todoList.value[index] as TodoItem).importance = newImportance;
      (todoList.value[index] as TodoItem).time = newTime;
      (todoList.value[index] as TodoItem).showTime = newShowTime;
      localStorage.setItem('todoList', JSON.stringify(todoList.value))
    }else{
      // 找不到就弹出提示
      ElMessage({
        message: "编辑失败：该待办项不存在",
        type: 'error'
      })
    }
  }

  // 切换待办项状态
  function toggleTodoItemStatus(uuid: string) {
    const index = todoList.value.findIndex(item => item.uuid === uuid) // 先找一找索引
    if (index !== -1){
      // 找到了就处理
      (todoList.value[index] as TodoItem).isDone = !(todoList.value[index] as TodoItem).isDone
      localStorage.setItem('todoList', JSON.stringify(todoList.value))
    }else{
      // 找不到就弹出提示
      ElMessage({
        message: "勾选失败：该待办项不存在",
        type: 'error'
      })
    }
  }

  // 删除某一项
  function deleteTodoItem(uuid: string) {
    const index = todoList.value.findIndex(item => item.uuid === uuid) // 先找一找索引
    if (index !== -1){
      todoList.value.splice(index, 1)
      ElMessage({
        message: "删除成功",
        type: "success"
      })
      localStorage.setItem('todoList', JSON.stringify(todoList.value))
    }else{
      // 找不到就弹出提示
      ElMessage({
        message: "删除失败：该待办项不存在",
        type: 'error'
      })
    }
  }

  // 清除已完成待办项
  function clearDoneTodoItem() {
    const itemCount = todoList.value.filter(item => item.isDone).length
    if (itemCount > 0) {
      todoList.value = todoList.value.filter(item => !item.isDone)
      ElMessage({
        message: `已成功删除 ${itemCount} 个待办项`,
        type: 'success'
      })
      localStorage.setItem('todoList', JSON.stringify(todoList.value))
    }else{
      ElMessage({
        message: `没有要删除的待办项`,
        type: 'warning'
      })
    }
  }

  // 清空待办项列表
  function clearTodoList() {
    todoList.value = []
    ElMessage({
      message: "已成功清空待办列表",
      type: "success"
    })
    localStorage.setItem('todoList', JSON.stringify(todoList.value))
  }

  return {
    todoList,
    getTodoList,
    getTodoItemByUUID,
    addTodoItem,
    editTodoItem,
    toggleTodoItemStatus,
    deleteTodoItem,
    clearDoneTodoItem,
    clearTodoList
  }
})
