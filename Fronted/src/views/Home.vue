<template>
  <div class="app-container">
    <Header :username="username" @logout="handleLogout" />
    
    <div class="main-content">
      <ConversationList
        :conversations="conversations"
        :active-id="activeConversationId"
        @new-chat="handleNewChat"
        @select-conversation="handleSelectConversation"
      />
      
      <ChatContainer
        :messages="currentMessages"
        @send-message="handleSendMessage"
        @upload-file="handleFileUpload"
      />
    </div>
    
    <Footer />
    
    <UploadProgress
      :visible="showUploadProgress"
      title="正在上传并分析文档..."
      subtitle="请稍候，系统正在提取医疗信息"
      @close="showUploadProgress = false"
    />
  </div>
</template>

<script setup lang="ts">
import { ref, computed, onMounted } from 'vue'
import { useRouter } from 'vue-router'
import { ElMessage } from 'element-plus'
import type { Conversation, Message } from '@/types'
import Header from '@/components/Header.vue'
import ConversationList from '@/components/ConversationList.vue'
import ChatContainer from '@/components/ChatContainer.vue'
import Footer from '@/components/Footer.vue'
import UploadProgress from '@/components/UploadProgress.vue'
import { createConversation, getConversationList, sendMessage, getConversationDetail, uploadDocument } from '@/api/user'

const router = useRouter()
const username = ref<string>(localStorage.getItem('username') || 'admin')
const userId = ref<number>(Number(localStorage.getItem('user_id')) || 0)

const conversations = ref<Conversation[]>([])

const activeConversationId = ref<string>('')

const messages = ref<Message[]>([
  {
    id: 1,
    content: '你好，我肚子痛',
    isUser: true,
    senderName: '我',
    time: '11:24:34',
    conversationId: 'conv_u7lk8qtt6'
  },
  {
    id: 2,
    content: `【体检员】

您好，我是体检员。为了更好地了解您的情况，请问：
1. 您的姓名、年龄和性别？
2. 肚子痛持续多久了？疼痛程度如何（轻微/中等/严重）？

您也可以点击下方的「上传医疗文档」按钮，上传病历或体检报告，系统会自动提取信息。`,
    isUser: false,
    senderName: '医疗助手',
    time: '11:24:35',
    conversationId: 'conv_u7lk8qtt6'
  }
])

const currentMessages = computed<Message[]>(() => {
  return messages.value.filter(msg => msg.conversationId === activeConversationId.value)
})

const showUploadProgress = ref<boolean>(false)
const uploadedFile = ref<File | null>(null)

const handleNewChat = async (): Promise<void> => {
  const newId: string = `conv_${Date.now()}`
  const now: Date = new Date()
  const timeStr: string = now.toLocaleString('zh-CN', { 
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
    hour: '2-digit',
    minute: '2-digit'
  })
  
  try {
    // 调用后端接口创建会话
    await createConversation({
      data:{
        id: newId,
        title:""
      },
      user_id: userId.value
    })
    
    conversations.value.unshift({
      id: newId,
      title: newId,
      time: timeStr
    })
    
    activeConversationId.value = newId
    
    ElMessage.success('新会话已创建')
  } catch (error) {
    console.error('创建会话失败:', error)
    // 即使接口失败，也在前端创建会话（降级处理）
    conversations.value.unshift({
      id: newId,
      title: newId,
      time: timeStr
    })
    activeConversationId.value = newId
    ElMessage.warning('创建会话失败，已本地创建')
  }
}

const handleSelectConversation = async (id: string): Promise<void> => {
  activeConversationId.value = id
  
  // 加载会话详情
  await loadConversationDetail(id)
}

const handleSendMessage = async (text: string): Promise<void> => {
  if (!activeConversationId.value) {
    ElMessage.warning('请先选择或创建一个会话')
    return
  }
  
  const now: Date = new Date()
  const timeStr: string = now.toLocaleTimeString('zh-CN')
  
  // 先显示用户消息
  messages.value.push({
    id: Date.now(),
    content: text,
    isUser: true,
    senderName: '我',
    time: timeStr,
    conversationId: activeConversationId.value
  })
  
  try {
    // 调用后端接口发送消息
    const result = await sendMessage({
      user_id: userId.value+'',
      message: text,
      thread_id: activeConversationId.value
    })
    
    console.log('发送消息响应:', result)
    
    // 显示助手回复
    const responseContent = result.response || result.message || '收到您的问题，我正在处理中...'
    
    messages.value.push({
      id: Date.now() + 1,
      content: responseContent,
      isUser: false,
      senderName: '医疗助手',
      time: new Date().toLocaleTimeString('zh-CN'),
      conversationId: activeConversationId.value
    })
  } catch (error) {
    console.error('发送消息失败:', error)
    
    // 错误时显示提示
    messages.value.push({
      id: Date.now() + 1,
      content: '抱歉，消息发送失败，请稍后重试。',
      isUser: false,
      senderName: '医疗助手',
      time: new Date().toLocaleTimeString('zh-CN'),
      conversationId: activeConversationId.value
    })
    
    ElMessage.error('发送消息失败')
  }
}

const handleFileUpload = async (file: File): Promise<void> => {
  uploadedFile.value = file
  showUploadProgress.value = true
  
  try {
    // 调用后端接口上传文档
    const result = await uploadDocument({
      file: file,
      document_type: 'medical', // 医疗文档类型，可根据实际情况调整
      user_id: String(userId.value)
    })
    
    console.log('上传文档响应:', result)
    
    // 显示上传成功的消息
    const now: Date = new Date()
    messages.value.push({
      id: Date.now(),
      content: `已成功上传并分析文件 **${file.name}**\n\n **文档摘要：**\n- 检测到医疗相关信息\n- 已提取关键指标\n- 建议进一步咨询专业医生\n\n如需更详细的分析，请继续提问。`,
      isUser: false,
      senderName: '医疗助手',
      time: now.toLocaleTimeString('zh-CN'),
      conversationId: activeConversationId.value
    })
    
    ElMessage.success('文档上传并分析完成')
    uploadedFile.value = null
  } catch (error) {
    console.error('上传文档失败:', error)
    ElMessage.error('文档上传失败，请稍后重试')
    uploadedFile.value = null
  } finally {
    showUploadProgress.value = false
  }
}

const handleLogout = (): void => {
  // 清除登录状态
  localStorage.removeItem('isAuthenticated')
  localStorage.removeItem('username')
  localStorage.removeItem('user_id')
  localStorage.removeItem('token')
  
  ElMessage.success('已退出登录')
  
  // 跳转到登录页
  router.push('/')
}

// 加载会话列表
const loadConversations = async (): Promise<void> => {
  if (!userId.value) {
    console.warn('用户ID不存在')
    return
  }
  
  try {
    const data = await getConversationList(userId.value)
    const list = data.conversations
    console.log('会话列表:', list)
    
    // 转换数据格式
    conversations.value = list.map(item => ({
      id: item.id,
      title: item.title || item.last_message,
      time: item.last_active || item.created_at || new Date().toLocaleString('zh-CN')
    }))
    
    // 如果有会话，默认选中第一个
    if (conversations.value.length > 0 && !activeConversationId.value) {
      activeConversationId.value = conversations.value[0].id
      // 加载第一个会话的详情
      await loadConversationDetail(activeConversationId.value)
    } else if (activeConversationId.value) {
      // 如果已有选中的会话，加载其详情
      await loadConversationDetail(activeConversationId.value)
    }
  } catch (error) {
    console.error('获取会话列表失败:', error)
    ElMessage.warning('获取会话列表失败')
  }
}

// 加载会话详情
const loadConversationDetail = async (conversationId: string): Promise<void> => {
  try {
    const detail = await getConversationDetail(conversationId)
    console.log('会话详情:', detail)
    
    // 如果后端返回了消息列表，更新当前会话的消息
    if (detail.messages && Array.isArray(detail.messages)) {
      // 过滤掉当前会话的旧消息
      messages.value = messages.value.filter(msg => msg.conversationId !== conversationId)
      
      // 添加从后端获取的消息
      const newMessages = detail.messages.map((msg: any, index: number) => ({
        id: Date.now() + index,
        content: msg.content || msg.message || '',
        isUser: msg.role === 'user' || msg.isUser || false,
        senderName: msg.role === 'user' ? '我' : '医疗助手',
        time: msg.created_at || msg.time || new Date().toLocaleTimeString('zh-CN'),
        conversationId: conversationId
      }))
      
      messages.value.push(...newMessages)
    }
  } catch (error) {
    console.error('获取会话详情失败:', error)
    // 静默失败，不显示错误提示（避免刷新时弹出太多提示）
  }
}

onMounted(() => {
  // 检查登录状态
  const isAuthenticated = localStorage.getItem('isAuthenticated')
  if (!isAuthenticated) {
    router.push('/login')
    return
  }
  
  // 加载会话列表
  loadConversations()
})
</script>

<style>
* {
  margin: 0;
  padding: 0;
  box-sizing: border-box;
}

body {
  font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, 'Helvetica Neue', Arial, sans-serif;
  background-color: #0d1117;
  color: #e6f1ff;
}

.app-container {
  height: 100vh;
  display: flex;
  flex-direction: column;
}

.main-content {
  flex: 1;
  display: flex;
  overflow: hidden;
}

::-webkit-scrollbar {
  width: 8px;
  height: 8px;
}

::-webkit-scrollbar-track {
  background: #0d1117;
}

::-webkit-scrollbar-thumb {
  background: #1e3a5f;
  border-radius: 4px;
}

::-webkit-scrollbar-thumb:hover {
  background: #1e90ff;
}
</style>
