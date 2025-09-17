<template>
  <div class="calendar-task">
    <h1>日历任务页面</h1>
    <div class="layout-container">
      <div class="calendar-section">
        <div class="calendar-container">
          <div class="calendar-header">
            <button @click="prevMonth">上个月</button>
            <span class="current-month">{{ currentMonth }}</span>
            <button @click="nextMonth">下个月</button>
          </div>
          <div class="calendar-grid">
            <div
              v-for="day in calendarDays"
              :key="day.date"
              class="calendar-day"
              :class="{
                'current-day': day.isCurrentDay,
                'other-month': day.isOtherMonth,
                'selected-day': day.date === selectedDate
              }"
              @click="selectDay(day.date)"
            >
              <div class="day-number">{{ day.day }}</div>
              <div class="tasks">
                <div
                  v-for="task in getTasksForDay(day.date)"
                  :key="task.id"
                  class="task-item"
                  :style="{ backgroundColor: task.color }"
                >
                  <div class="task-time">{{ task.startTime }} - {{ task.endTime }}</div>
                  <div class="task-title">{{ task.title }}</div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
      <div class="task-section">
        <form class="task-form" @submit.prevent="addTask">
          <h3>添加新任务</h3>
          <input v-model="newTask.title" placeholder="任务标题" required />
          <input v-model="newTask.date" type="date" required />
          <div class="time-selection">
            <label>开始时间:</label>
            <select v-model="newTask.startTime">
              <option v-for="timeSlot in timeSlots" :key="'start-' + timeSlot" :value="timeSlot">{{ timeSlot }}</option>
            </select>
            <label>结束时间:</label>
            <select v-model="newTask.endTime">
              <option v-for="timeSlot in timeSlots" :key="'end-' + timeSlot" :value="timeSlot">{{ timeSlot }}</option>
            </select>
          </div>
          <input v-model="newTask.color" type="color" />
          <button type="submit">添加任务</button>
        </form>
      </div>
    </div>
  </div>
</template>

<script setup>
import { ref, computed, onMounted } from 'vue'

const currentDate = ref(new Date())
const tasks = ref([])
const selectedDate = ref('')
const newTask = ref({
  title: '',
  date: '',
  startTime: '09:00',
  endTime: '09:15',
  color: '#4CAF50'
})

const currentMonth = computed(() => {
  return currentDate.value.toLocaleString('zh-CN', {
    year: 'numeric',
    month: 'long'
  })
})

const calendarDays = computed(() => {
  const year = currentDate.value.getFullYear()
  const month = currentDate.value.getMonth()
  const firstDay = new Date(year, month, 1)
  const lastDay = new Date(year, month + 1, 0)
  const daysInMonth = lastDay.getDate()
  const firstDayOfWeek = firstDay.getDay()

  const days = []

  // 添加上个月的最后几天
  const prevMonthLastDay = new Date(year, month, 0).getDate()
  for (let i = firstDayOfWeek - 1; i >= 0; i--) {
    const date = new Date(year, month - 1, prevMonthLastDay - i)
    days.push({
      date: date.toISOString().split('T')[0],
      day: date.getDate(),
      isOtherMonth: true,
      isCurrentDay: false
    })
  }

  // 添加当前月的天数
  const today = new Date().toISOString().split('T')[0]
  for (let i = 1; i <= daysInMonth; i++) {
    const date = new Date(year, month, i)
    const dateStr = date.toISOString().split('T')[0]
    days.push({
      date: dateStr,
      day: i,
      isOtherMonth: false,
      isCurrentDay: dateStr === today
    })
  }

  // 添加下个月的前几天
  const remainingCells = 42 - days.length // 6行7列
  for (let i = 1; i <= remainingCells; i++) {
    const date = new Date(year, month + 1, i)
    days.push({
      date: date.toISOString().split('T')[0],
      day: i,
      isOtherMonth: true,
      isCurrentDay: false
    })
  }

  return days
})

const prevMonth = () => {
  currentDate.value = new Date(currentDate.value.getFullYear(), currentDate.value.getMonth() - 1, 1)
}

const nextMonth = () => {
  currentDate.value = new Date(currentDate.value.getFullYear(), currentDate.value.getMonth() + 1, 1)
}

const getTasksForDay = date => {
  return tasks.value.filter(task => task.date === date)
}

const selectDay = date => {
  selectedDate.value = date
  newTask.value.date = date
}

const generateTimeSlots = () => {
  const slots = []
  for (let hour = 0; hour < 24; hour++) {
    for (let minute = 0; minute < 60; minute += 15) {
      const time = `${hour.toString().padStart(2, '0')}:${minute.toString().padStart(2, '0')}`
      slots.push(time)
    }
  }
  return slots
}

const timeSlots = ref(generateTimeSlots())

const addTask = () => {
  if (newTask.value.title && newTask.value.date && newTask.value.startTime && newTask.value.endTime) {
    tasks.value.push({
      id: Date.now(),
      title: newTask.value.title,
      date: newTask.value.date,
      startTime: newTask.value.startTime,
      endTime: newTask.value.endTime,
      color: newTask.value.color
    })
    newTask.value = {
      title: '',
      date: selectedDate.value,
      startTime: '09:00',
      endTime: '09:15',
      color: '#4CAF50'
    }
  }
}

onMounted(() => {
  // 设置默认日期为今天
  const today = new Date()
  newTask.value.date = today.toISOString().split('T')[0]
})
</script>

<style scoped>
.calendar-task {
  padding: 20px 20px 20px 120px; /* 左边距120px避免与导航重叠 */
  height: 100vh;
  overflow: hidden;
  display: flex;
  flex-direction: column;
}

.layout-container {
  display: flex;
  flex: 1;
  gap: 20px;
  overflow: hidden;
  max-width: calc(100vw - 160px); /* 限制最大宽度，避免影响左侧导航 */
}

.calendar-section {
  flex: 3;
  overflow: auto;
  max-height: calc(100vh - 100px); /* 限制高度并启用滚动 */
}

.task-section {
  flex: 1;
  min-width: 300px;
  overflow: auto;
}

.calendar-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 20px;
  padding: 10px;
  background-color: #f5f5f5;
  border-radius: 8px;
}

.calendar-header button {
  padding: 8px 16px;
  border: none;
  border-radius: 4px;
  background-color: #007bff;
  color: white;
  cursor: pointer;
}

.calendar-header button:hover {
  background-color: #0056b3;
}

.current-month {
  font-size: 1.2em;
  font-weight: bold;
}

.calendar-grid {
  display: grid;
  grid-template-columns: repeat(7, 1fr);
  gap: 8px;
  margin-bottom: 20px;
}

.calendar-day {
  border: 1px solid #ddd;
  border-radius: 4px;
  padding: 8px;
  min-height: 100px;
  background-color: white;
}

.calendar-day.other-month {
  background-color: #f8f9fa;
  color: #6c757d;
}

.calendar-day.current-day {
  border: 2px solid #007bff;
  background-color: #e3f2fd;
}

.calendar-day.selected-day {
  border: 2px solid #28a745;
  background-color: #d4edda;
}

.day-number {
  font-weight: bold;
  margin-bottom: 8px;
}

.tasks {
  display: flex;
  flex-direction: column;
  gap: 4px;
  max-height: 80px;
  overflow-y: auto;
  scrollbar-width: thin;
}

.tasks::-webkit-scrollbar {
  width: 4px;
}

.tasks::-webkit-scrollbar-track {
  background: #f1f1f1;
  border-radius: 2px;
}

.tasks::-webkit-scrollbar-thumb {
  background: #888;
  border-radius: 2px;
}

.tasks::-webkit-scrollbar-thumb:hover {
  background: #555;
}

.task-item {
  padding: 4px 6px;
  border-radius: 4px;
  font-size: 0.8em;
  color: white;
  cursor: pointer;
  margin-bottom: 2px;
}

.task-time {
  font-size: 0.7em;
  opacity: 0.9;
  margin-bottom: 2px;
}

.task-title {
  font-weight: 500;
}

.time-selection {
  margin: 8px;
  display: flex;
  align-items: center;
  gap: 8px;
}

.time-selection label {
  font-size: 0.9em;
  color: #666;
}

.time-selection select {
  padding: 6px;
  border: 1px solid #ddd;
  border-radius: 4px;
  background-color: white;
}

.task-form {
  padding: 20px;
  background-color: #f8f9fa;
  border-radius: 8px;
  margin-top: 20px;
}

.task-form input {
  margin: 8px;
  padding: 8px;
  border: 1px solid #ddd;
  border-radius: 4px;
}

.task-form button {
  padding: 8px 16px;
  border: none;
  border-radius: 4px;
  background-color: #28a745;
  color: white;
  cursor: pointer;
}

.task-form button:hover {
  background-color: #218838;
}
</style>
