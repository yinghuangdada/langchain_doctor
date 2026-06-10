<template>
  <div class="conversation-panel">
    <div class="conversation-header">
      <span class="panel-title">会话</span>
      <el-button class="new-chat-btn" size="small" @click="handleNewChat">
        <el-icon><Plus /></el-icon>
        新会话
      </el-button>
    </div>
    
    <div class="conversation-list">
      <div
        v-for="conv in conversations"
        :key="conv.id"
        :class="['conversation-item', { active: conv.id === activeId }]"
        @click="handleSelectConversation(conv.id)"
      >
        <div class="conv-info">
          <div class="conv-title">{{ conv.title }}</div>
          <div class="conv-time">{{ conv.time }}</div>
        </div>
        <el-button
          class="delete-btn"
          size="small"
          type="danger"
          text
          @click.stop="handleDeleteConversation(conv.id)"
        >
          <el-icon><Delete /></el-icon>
        </el-button>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { Delete } from '@element-plus/icons-vue'
import type { ConversationListProps, ConversationSelectEvent, NewChatEvent } from '@/types'

const props = withDefaults(defineProps<ConversationListProps>(), {
  conversations: () => [],
  activeId: ''
})

const emit = defineEmits<{
  'new-chat': [NewChatEvent]
  'select-conversation': [ConversationSelectEvent]
  'delete-conversation': [(id: string) => void]
}>()

const handleNewChat = (): void => {
  emit('new-chat')
}

const handleSelectConversation = (id: string): void => {
  emit('select-conversation', id)
}

const handleDeleteConversation = (id: string): void => {
  emit('delete-conversation', id)
}
</script>

<style scoped>
.conversation-panel {
  width: 280px;
  background-color: #0d1117;
  border-right: 1px solid #1e3a5f;
  display: flex;
  flex-direction: column;
}

.conversation-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding: 15px;
  border-bottom: 1px solid #1e3a5f;
}

.panel-title {
  color: #1e90ff;
  font-size: 16px;
  font-weight: 600;
}

.new-chat-btn {
  background-color: transparent;
  border: 1px solid #1e90ff;
  color: #1e90ff;
  padding: 5px 10px;
}

.new-chat-btn:hover {
  background-color: #1e3a5f;
}

.conversation-list {
  flex: 1;
  overflow-y: auto;
  padding: 10px;
}

.conversation-item {
  padding: 15px;
  margin-bottom: 10px;
  background-color: #162131;
  border: 1px solid #1e3a5f;
  border-radius: 8px;
  cursor: pointer;
  transition: all 0.3s;
  display: flex;
  justify-content: space-between;
  align-items: center;
  position: relative;
}

.conversation-item:hover {
  background-color: #1e3a5f;
  border-color: #1e90ff;
}

.conversation-item.active {
  background-color: #1e3a5f;
  border-color: #1e90ff;
  box-shadow: 0 0 10px rgba(30, 144, 255, 0.3);
}

.conv-info {
  flex: 1;
}

.conv-title {
  color: #e6f1ff;
  font-size: 14px;
  margin-bottom: 5px;
  font-weight: 500;
}

.conv-time {
  color: #8892b0;
  font-size: 12px;
}

.delete-btn {
  opacity: 0;
  transition: opacity 0.3s;
  margin-left: 10px;
  flex-shrink: 0;
}

.conversation-item:hover .delete-btn {
  opacity: 1;
}
</style>