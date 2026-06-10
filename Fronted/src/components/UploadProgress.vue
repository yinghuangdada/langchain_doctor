<template>
  <Transition name="fade">
    <div v-if="visible" class="upload-progress-overlay">
      <div class="upload-progress-dialog">
        <div class="upload-icon">
          <el-icon class="download-icon" :size="48">
            <Download />
          </el-icon>
        </div>
        
        <h3 class="dialog-title">{{ title }}</h3>
        <p class="dialog-subtitle">{{ subtitle }}</p>
        
        <div class="progress-wrapper">
          <el-progress
            :percentage="progress"
            :stroke-width="8"
            :show-text="false"
            color="#4facfe"
          />
        </div>
      </div>
    </div>
  </Transition>
</template>

<script setup lang="ts">
import { ref, watch, onUnmounted } from 'vue'
import type { UploadProgressProps, CloseEvent, CompleteEvent } from '@/types'

const props = withDefaults(defineProps<UploadProgressProps>(), {
  visible: false,
  title: '正在上传并分析文档...',
  subtitle: '请稍候，系统正在提取医疗信息',
  duration: 3000
})

const emit = defineEmits<{
  close: [CloseEvent]
  complete: [CompleteEvent]
}>()

const progress = ref<number>(0)
let timer: ReturnType<typeof setInterval> | null = null

const startProgress = (): void => {
  progress.value = 0
  const interval: number = 50
  const increment: number = 100 / (props.duration / interval)
  
  timer = setInterval(() => {
    progress.value += increment
    if (progress.value >= 100) {
      progress.value = 100
      clearInterval(timer!)
      
      setTimeout(() => {
        emit('complete')
        emit('close')
      }, 300)
    }
  }, interval)
}

watch(() => props.visible, (newVal: boolean) => {
  if (newVal) {
    startProgress()
  } else {
    if (timer) {
      clearInterval(timer)
      progress.value = 0
    }
  }
})

onUnmounted(() => {
  if (timer) {
    clearInterval(timer)
  }
})
</script>

<style scoped>
.upload-progress-overlay {
  position: fixed;
  top: 0;
  left: 0;
  right: 0;
  bottom: 0;
  background-color: rgba(0, 0, 0, 0.85);
  display: flex;
  justify-content: center;
  align-items: center;
  z-index: 2000;
  backdrop-filter: blur(5px);
}

.upload-progress-dialog {
  background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
  padding: 40px 50px;
  border-radius: 16px;
  text-align: center;
  min-width: 400px;
  box-shadow: 0 10px 40px rgba(102, 126, 234, 0.4);
  animation: slideIn 0.3s ease-out;
}

@keyframes slideIn {
  from {
    opacity: 0;
    transform: translateY(-30px) scale(0.95);
  }
  to {
    opacity: 1;
    transform: translateY(0) scale(1);
  }
}

.upload-icon {
  margin-bottom: 20px;
}

.download-icon {
  color: #ffffff;
  animation: bounce 2s infinite;
}

@keyframes bounce {
  0%, 20%, 50%, 80%, 100% {
    transform: translateY(0);
  }
  40% {
    transform: translateY(-10px);
  }
  60% {
    transform: translateY(-5px);
  }
}

.dialog-title {
  color: #ffffff;
  font-size: 20px;
  font-weight: 600;
  margin: 0 0 10px 0;
}

.dialog-subtitle {
  color: rgba(255, 255, 255, 0.9);
  font-size: 14px;
  margin: 0 0 25px 0;
}

.progress-wrapper {
  margin-top: 20px;
}

.progress-wrapper :deep(.el-progress-bar__outer) {
  background-color: rgba(255, 255, 255, 0.3);
  border-radius: 4px;
  overflow: hidden;
}

.progress-wrapper :deep(.el-progress-bar__inner) {
  border-radius: 4px;
  transition: width 0.3s ease;
}

.fade-enter-active,
.fade-leave-active {
  transition: opacity 0.3s ease;
}

.fade-enter-from,
.fade-leave-to {
  opacity: 0;
}
</style>