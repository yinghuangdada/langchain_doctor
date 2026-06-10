NEW_FILE_CODE
<template>
  <footer class="app-footer">
    <p>© {{ year }} 皮皮猪智能医疗助手 | 基于 LangChain 构建</p>
  </footer>
</template>

<script setup>
import { ref } from 'vue'

const year = ref(new Date().getFullYear())
</script>

<style scoped>
.app-footer {
  background-color: #0d1117;
  border-top: 1px solid #1e3a5f;
  padding: 15px;
  text-align: center;
  color: #8892b0;
  font-size: 13px;
}
</style>