<template>
  <div :class="['message-item', { 'user-message': isUser, 'assistant-message': !isUser }]">
    <div class="message-content">
      <div class="message-header">
        <span class="sender-name">{{ senderName }}</span>
      </div>
      <div class="message-body" v-html="renderedContent"></div>
      <div class="message-time">{{ time }}</div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { computed } from 'vue'
import MarkdownIt from 'markdown-it'
import type { ChatMessageProps } from '@/types'

const props = withDefaults(defineProps<ChatMessageProps>(), {
  isUser: false,
  senderName: '助手',
  time: ''
})

const md: MarkdownIt = new MarkdownIt()

const renderedContent = computed<string>(() => {
  return md.render(props.content)
})
</script>

<style scoped>
.message-item {
  margin-bottom: 20px;
  display: flex;
}

.user-message {
  justify-content: flex-end;
}

.assistant-message {
  justify-content: flex-start;
}

.message-content {
  max-width: 70%;
  padding: 15px 20px;
  border-radius: 12px;
  position: relative;
}

.user-message .message-content {
  background-color: #162131;
  border: 1px solid #1e3a5f;
  box-shadow: 0 4px 15px rgba(30, 144, 255, 0.2);
}

.assistant-message .message-content {
  background-color: #162131;
  border: 1px solid #1e3a5f;
}

.message-header {
  margin-bottom: 8px;
}

.sender-name {
  color: #1e90ff;
  font-size: 14px;
  font-weight: 600;
}

.message-body {
  color: #e6f1ff;
  font-size: 15px;
  line-height: 1.6;
}

.message-body :deep(p) {
  margin: 5px 0;
}

.message-body :deep(ul), .message-body :deep(ol) {
  margin: 8px 0;
  padding-left: 20px;
}

.message-body :deep(li) {
  margin: 3px 0;
}

.message-time {
  color: #8892b0;
  font-size: 12px;
  margin-top: 8px;
  text-align: right;
}
</style>