
export interface Conversation {
  id: string
  title: string
  time: string
}

export interface Message {
  id: number
  content: string
  isUser: boolean
  senderName: string
  time: string
  conversationId: string
}

export interface UploadProgressProps {
  visible: boolean
  title?: string
  subtitle?: string
  duration?: number
}

export interface HeaderProps {
  username: string
}

export interface ConversationListProps {
  conversations: Conversation[]
  activeId: string
}

export interface ChatMessageProps {
  content: string
  isUser?: boolean
  senderName?: string
  time?: string
}

export interface ChatInputProps {
  placeholder?: string
}

export interface ChatContainerProps {
  messages: Message[]
}

export type MessageEvent = (text: string) => void
export type UploadEvent = (file: File) => void
export type ConversationSelectEvent = (id: string) => void
export type NewChatEvent = () => void
export type LogoutEvent = () => void
export type CloseEvent = () => void
export type CompleteEvent = () => void