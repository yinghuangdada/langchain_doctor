<template>
  <div class="input-panel">
    <div class="upload-section">
      <el-button class="upload-btn" @click="handleUpload">
        <el-icon><Upload /></el-icon>
        上传医疗文档
      </el-button>
      <input
        ref="fileInput"
        type="file"
        accept=".pdf,.doc,.docx,.jpg,.png"
        style="display: none"
        @change="handleFileChange"
      />
    </div>
    
    <div class="input-wrapper">
      <el-input
        v-model="messageText"
        type="textarea"
        :rows="2"
        :placeholder="placeholder"
        class="message-input"
        @keydown="handleKeyDown"
      />
      <el-button
        type="primary"
        class="send-btn"
        :disabled="!messageText.trim()"
        @click="handleSend"
      >
        <el-icon><Promotion /></el-icon>
        发送
      </el-button>
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref } from 'vue'
import type { ChatInputProps, MessageEvent, UploadEvent } from '@/types'

const props = withDefaults(defineProps<ChatInputProps>(), {
  placeholder: '输入您的医疗问题，按 Enter 发送，Shift+Enter 换行'
})

const emit = defineEmits<{
  send: [MessageEvent]
  upload: [UploadEvent]
}>()

const messageText = ref<string>('')
const fileInput = ref<HTMLInputElement | null>(null)

const handleSend = (): void => {
  if (messageText.value.trim()) {
    emit('send', messageText.value.trim())
    messageText.value = ''
  }
}

const handleKeyDown = (e: KeyboardEvent): void => {
  if (e.key === 'Enter' && !e.shiftKey) {
    e.preventDefault()
    handleSend()
  }
}

const handleUpload = (): void => {
  fileInput.value?.click()
}

const handleFileChange = (e: Event): void => {
  const target = e.target as HTMLInputElement
  const file = target.files?.[0]
  if (file) {
    emit('upload', file)
  }
}
</script>

<style scoped>
.input-panel {
  background-color: #0d1117;
  border-top: 1px solid #1e3a5f;
  padding: 20px;
}

.upload-section {
  margin-bottom: 15px;
}

.upload-btn {
  background-color: transparent;
  border: 1px solid #1e90ff;
  color: #1e90ff;
}

.upload-btn:hover {
  background-color: #162131;
}

.input-wrapper {
  display: flex;
  gap: 10px;
  align-items: flex-end;
}

.message-input {
  flex: 1;
  background-color: #162131;
  border: 1px solid #1e90ff;
}

.message-input :deep(.el-textarea__inner) {
  background-color: #162131;
  color: #e6f1ff;
  border: none;
  resize: none;
}

.message-input :deep(.el-textarea__inner::placeholder) {
  color: #8892b0;
}

.send-btn {
  background-color: #1e90ff;
  border: none;
  padding: 12px 24px;
  height: auto;
  box-shadow: 0 4px 15px rgba(30, 144, 255, 0.4);
}

.send-btn:hover {
  background-color: #4da6ff;
}

.send-btn:disabled {
  background-color: #1e3a5f;
  box-shadow: none;
}
</style>