import { get, post, put, del } from '@/utils/http'
import request from '@/utils/request'

// 用户相关接口
export interface LoginParams {
  username: string
  password: string
}

export interface RegisterParams {
  username: string
  email: string
  password: string
}

export interface UserInfo {
  id: number
  username: string
  email: string
  avatar?: string
}

/**
 * 用户登录
 */
export function login(data: LoginParams) {
  console.log('login', data)
  
  // 使用 FormData 格式发送请求
  const formData = new FormData()
  formData.append('username', data.username)
  formData.append('password', data.password)
  
  return post<{ token: string; userInfo: UserInfo; userId: number }>('/auth/token', formData, {
    headers: {
      'Content-Type': 'multipart/form-data'
    }
  })
}

/**
 * 用户注册
 */
export function register(data: RegisterParams) {
  return post('/auth/register', data)
}

/**
 * 获取用户信息
 */
export function getUserInfo() {
  return get<UserInfo>('/user/info')
}

/**
 * 用户登出
 */
export function logout() {
  return post('/auth/logout')
}

/**
 * 创建新会话
 */
export interface CreateConversationParams {
  user_id: number
  data: {
    id: string
    title: string
  }
}

export function createConversation(data: CreateConversationParams) {
  return post(`/conversations/create?user_id=${data.user_id}`, data.data)
}

/**
 * 获取会话列表
 */
export interface ConversationItem {
  id: string
  title: string
  created_at?: string
  updated_at?: string
}

export function getConversationList(userId: number) {
  return get<ConversationItem[]>(`/conversations/list?user_id=${userId}`)
}

/**
 * 获取会话详情
 */
export interface ConversationDetail {
  id: string
  title: string
  messages?: any[]
  created_at?: string
  updated_at?: string
  [key: string]: any
}

export function getConversationDetail(conversationId: string) {
  return get<ConversationDetail>(`/conversations/detail?conversation_id=${conversationId}`)
}

/**
 * 发送消息
 */
export interface SendMessageParams {
  user_id: string
  message: string
  thread_id: string
}

export interface SendMessageResponse {
  message_id?: string
  response?: string
  [key: string]: any
}

export function sendMessage(data: SendMessageParams) {
  return post<SendMessageResponse>('/chat/send', data)
}

/**
 * 上传文档
 */
export interface UploadDocumentParams {
  file: File
  document_type: string
  user_id: string
}

export interface UploadDocumentResponse {
  document_id?: string
  filename?: string
  [key: string]: any
}

export function uploadDocument(data: UploadDocumentParams): Promise<UploadDocumentResponse> {
  const formData = new FormData()
  formData.append('file', data.file)
  formData.append('document_type', data.document_type)
  formData.append('user_id', data.user_id)
  
  return request.post<UploadDocumentResponse>('/documents/upload', formData, {
    headers: {
      'Content-Type': 'multipart/form-data'
    }
  })
}

/**
 * 更新用户信息
 */
export function updateUserInfo(data: Partial<UserInfo>) {
  return put<UserInfo>('/user/info', data)
}
