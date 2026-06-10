<template>
  <div class="chat-container">
    <div class="messages-wrapper" ref="messagesWrapper">
      <ChatMessage
        v-for="(msg, index) in messages"
        :key="index"
        :content="msg.content"
        :is-user="msg.isUser"
        :sender-name="msg.senderName"
        :time="msg.time"
      />
    </div>
    
    <ChatInput @send="handleSendMessage" @upload="handleFileUpload" />
  </div>
</template>

<script setup lang="ts">
import { ref, nextTick, watch } from 'vue'
import type { Message, ChatContainerProps, MessageEvent, UploadEvent } from '@/types'
import ChatMessage from './ChatMessage.vue'
import ChatInput from './ChatInput.vue'

const props = withDefaults(defineProps<ChatContainerProps>(), {
  messages: () => []
})

const emit = defineEmits<{
  'send-message': [MessageEvent]
  'upload-file': [UploadEvent]
}>()

const messagesWrapper = ref<HTMLElement | null>(null)

const handleSendMessage = (text: string): void => {
  emit('send-message', text)
}

const handleFileUpload = (file: File): void => {
  emit('upload-file', file)
}

watch(() => props.messages, async () => {
  await nextTick()
  if (messagesWrapper.value) {
    messagesWrapper.value.scrollTop = messagesWrapper.value.scrollHeight
  }
}, { deep: true })
</script>

<style scoped>
.chat-container {
  flex: 1;
  display: flex;
  flex-direction: column;
  background-color: #0d1117;
  overflow: hidden;
}

.messages-wrapper {
  flex: 1;
  overflow-y: auto;
  padding: 20px;
  display: flex;
  flex-direction: column;
}

.messages-wrapper::-webkit-scrollbar {
  width: 8px;
}

.messages-wrapper::-webkit-scrollbar-track {
  background: #0d1117;
}

.messages-wrapper::-webkit-scrollbar-thumb {
  background: #1e3a5f;
  border-radius: 4px;
}

.messages-wrapper::-webkit-scrollbar-thumb:hover {
  background: #1e90ff;
}
</style>