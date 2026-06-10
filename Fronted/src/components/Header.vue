<template>
  <header class="app-header">
    <div class="header-left">
      <h1 class="app-title">皮皮猪智能医疗助手</h1>
    </div>
    <div class="header-right">
      <el-tag class="user-tag" effect="dark">{{ username }}</el-tag>
      <el-button class="logout-btn" @click="handleLogout">登出</el-button>
    </div>
  </header>
</template>

<script setup lang="ts">
import type { HeaderProps, LogoutEvent } from '@/types'

const props = withDefaults(defineProps<HeaderProps>(), {
  username: 'admin'
})

const emit = defineEmits<{
  logout: [LogoutEvent]
}>()

const handleLogout = (): void => {
  emit('logout')
}
</script>

<style scoped>
.app-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding: 0 30px;
  height: 60px;
  background-color: #0d1117;
  border-bottom: 1px solid #1e3a5f;
}

.header-left {
  display: flex;
  align-items: center;
}

.app-title {
  color: #1e90ff;
  font-size: 20px;
  margin: 0;
  font-weight: 600;
}

.header-right {
  display: flex;
  align-items: center;
  gap: 15px;
}

.user-tag {
  background-color: #1e3a5f;
  border-color: #1e90ff;
  color: #1e90ff;
}

.logout-btn {
  background-color: transparent;
  border: 1px solid #1e3a5f;
  color: #1e90ff;
}

.logout-btn:hover {
  background-color: #1e3a5f;
  border-color: #1e90ff;
}
</style>