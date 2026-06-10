<template>
  <div class="login-container">
    <div class="login-box">
      <div class="login-header">
        <h1 class="logo-title">皮皮猪智能医疗助手</h1>
        <p class="logo-subtitle">您的专属医疗健康顾问</p>
      </div>

      <el-tabs v-model="activeTab" class="login-tabs">
        <el-tab-pane label="登录" name="login">
          <el-form
            ref="loginFormRef"
            :model="loginForm"
            :rules="loginRules"
            class="login-form"
          >
            <el-form-item prop="username">
              <el-input
                v-model="loginForm.username"
                placeholder="请输入用户名"
                prefix-icon="User"
                size="large"
              />
            </el-form-item>

            <el-form-item prop="password">
              <el-input
                v-model="loginForm.password"
                type="password"
                placeholder="请输入密码"
                prefix-icon="Lock"
                size="large"
                show-password
                @keyup.enter="handleLogin"
              />
            </el-form-item>

            <el-form-item>
              <el-checkbox v-model="loginForm.rememberMe">记住我</el-checkbox>
            </el-form-item>

            <el-form-item>
              <el-button
                type="primary"
                size="large"
                class="submit-btn"
                :loading="loading"
                @click="handleLogin"
              >
                登录
              </el-button>
            </el-form-item>
          </el-form>
        </el-tab-pane>

        <el-tab-pane label="注册" name="register">
          <el-form
            ref="registerFormRef"
            :model="registerForm"
            :rules="registerRules"
            class="login-form"
          >
            <el-form-item prop="username">
              <el-input
                v-model="registerForm.username"
                placeholder="请输入用户名"
                prefix-icon="User"
                size="large"
              />
            </el-form-item>

            <el-form-item prop="email">
              <el-input
                v-model="registerForm.email"
                placeholder="请输入邮箱"
                prefix-icon="Message"
                size="large"
              />
            </el-form-item>

            <el-form-item prop="password">
              <el-input
                v-model="registerForm.password"
                type="password"
                placeholder="请输入密码"
                prefix-icon="Lock"
                size="large"
                show-password
              />
            </el-form-item>

            <el-form-item prop="confirmPassword">
              <el-input
                v-model="registerForm.confirmPassword"
                type="password"
                placeholder="请确认密码"
                prefix-icon="Lock"
                size="large"
                show-password
              />
            </el-form-item>

            <el-form-item>
              <el-button
                type="primary"
                size="large"
                class="submit-btn"
                :loading="loading"
                @click="handleRegister"
              >
                注册
              </el-button>
            </el-form-item>
          </el-form>
        </el-tab-pane>
      </el-tabs>

      <div class="login-footer">
        <p>© 2026 皮皮猪智能医疗助手. All rights reserved.</p>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref, reactive } from 'vue'
import { useRouter } from 'vue-router'
import { ElMessage, type FormInstance, type FormRules } from 'element-plus'
import { register, login } from '@/api/user'

const router = useRouter()
const activeTab = ref<string>('login')
const loading = ref<boolean>(false)

// 登录表单
const loginFormRef = ref<FormInstance>()
const loginForm = reactive({
  username: '',
  password: '',
  rememberMe: false
})

const validateUsername = (rule: any, value: string, callback: any) => {
  if (!value) {
    callback(new Error('请输入用户名'))
  } else if (value.length < 3) {
    callback(new Error('用户名至少3个字符'))
  } else {
    callback()
  }
}

const validatePassword = (rule: any, value: string, callback: any) => {
  if (!value) {
    callback(new Error('请输入密码'))
  } else if (value.length < 6) {
    callback(new Error('密码至少6个字符'))
  } else {
    callback()
  }
}

const loginRules: FormRules = {
  username: [{ validator: validateUsername, trigger: 'blur' }],
  password: [{ validator: validatePassword, trigger: 'blur' }]
}

// 注册表单
const registerFormRef = ref<FormInstance>()
const registerForm = reactive({
  username: '',
  email: '',
  password: '',
  confirmPassword: ''
})

const validateEmail = (rule: any, value: string, callback: any) => {
  const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/
  if (!value) {
    callback(new Error('请输入邮箱'))
  } else if (!emailRegex.test(value)) {
    callback(new Error('请输入有效的邮箱地址'))
  } else {
    callback()
  }
}

const validateConfirmPassword = (rule: any, value: string, callback: any) => {
  if (!value) {
    callback(new Error('请确认密码'))
  } else if (value !== registerForm.password) {
    callback(new Error('两次输入的密码不一致'))
  } else {
    callback()
  }
}

const registerRules: FormRules = {
  username: [{ validator: validateUsername, trigger: 'blur' }],
  email: [{ validator: validateEmail, trigger: 'blur' }],
  password: [{ validator: validatePassword, trigger: 'blur' }],
  confirmPassword: [{ validator: validateConfirmPassword, trigger: 'blur' }]
}

// 登录处理
const handleLogin = async () => {
  if (!loginFormRef.value) return
  
  await loginFormRef.value.validate(async (valid) => {
    if (valid) {
      loading.value = true
      
      try {
        // 调用登录接口
        const loginData = {
          username: loginForm.username,
          password: loginForm.password
        }
        console.log('发送登录请求:', loginData)
        
        const result = await login(loginData)
        console.log('登录响应:', result)
        
        // 保存 token 和登录状态
        if (result.access_token) {
          localStorage.setItem('token', result.access_token)
        }
        if (result.user_id) {
          localStorage.setItem('user_id', String(result.user_id))
        }
        localStorage.setItem('isAuthenticated', 'true')
        localStorage.setItem('username', loginForm.username)
        
        ElMessage.success('登录成功')
        router.push('/Home')
      } catch (error) {
        console.error('登录失败:', error)
        // 错误信息已在响应拦截器中处理
      } finally {
        loading.value = false
      }
    }
  })
}

// 注册处理
const handleRegister = async () => {
  if (!registerFormRef.value) return
  
  await registerFormRef.value.validate(async (valid) => {
    if (valid) {
      loading.value = true
      
      try {
        // 调用注册接口
        await register({
          username: registerForm.username,
          email: registerForm.email,
          password: registerForm.password
        })
        
        ElMessage.success('注册成功，请登录')
        activeTab.value = 'login'
        
        // 清空注册表单
        registerForm.username = ''
        registerForm.email = ''
        registerForm.password = ''
        registerForm.confirmPassword = ''
      } catch (error) {
        console.error('注册失败:', error)
        // 错误信息已在响应拦截器中处理
      } finally {
        loading.value = false
      }
    }
  })
}
</script>

<style scoped>
.login-container {
  min-height: 100vh;
  display: flex;
  justify-content: center;
  align-items: center;
  background: linear-gradient(135deg, #0d1117 0%, #1e3a5f 100%);
  padding: 20px;
}

.login-box {
  width: 100%;
  max-width: 450px;
  background-color: rgba(13, 17, 23, 0.95);
  border: 1px solid #1e3a5f;
  border-radius: 12px;
  padding: 40px;
  box-shadow: 0 8px 32px rgba(30, 58, 95, 0.3);
}

.login-header {
  text-align: center;
  margin-bottom: 30px;
}

.logo-title {
  color: #1e90ff;
  font-size: 28px;
  font-weight: 600;
  margin: 0 0 10px 0;
}

.logo-subtitle {
  color: #8b949e;
  font-size: 14px;
  margin: 0;
}

.login-tabs {
  margin-bottom: 20px;
}

.login-tabs :deep(.el-tabs__header) {
  margin-bottom: 30px;
}

.login-tabs :deep(.el-tabs__item) {
  color: #8b949e;
  font-size: 16px;
}

.login-tabs :deep(.el-tabs__item.is-active) {
  color: #1e90ff;
}

.login-tabs :deep(.el-tabs__active-bar) {
  background-color: #1e90ff;
}

.login-form {
  margin-top: 20px;
}

.login-form :deep(.el-input__wrapper) {
  background-color: #161b22;
  border: 1px solid #1e3a5f;
  box-shadow: none;
}

.login-form :deep(.el-input__wrapper:hover) {
  border-color: #1e90ff;
}

.login-form :deep(.el-input__wrapper.is-focus) {
  border-color: #1e90ff;
  box-shadow: 0 0 0 1px #1e90ff inset;
}

.login-form :deep(.el-input__inner) {
  color: #e6f1ff;
}

.login-form :deep(.el-input__prefix) {
  color: #1e90ff;
}

.login-form :deep(.el-checkbox__label) {
  color: #8b949e;
}

.login-form :deep(.el-checkbox__input.is-checked .el-checkbox__inner) {
  background-color: #1e90ff;
  border-color: #1e90ff;
}

.submit-btn {
  width: 100%;
  background-color: #1e90ff;
  border-color: #1e90ff;
  font-size: 16px;
  font-weight: 500;
}

.submit-btn:hover {
  background-color: #1876d2;
  border-color: #1876d2;
}

.login-footer {
  text-align: center;
  margin-top: 30px;
  padding-top: 20px;
  border-top: 1px solid #1e3a5f;
}

.login-footer p {
  color: #8b949e;
  font-size: 12px;
  margin: 0;
}

/* Element Plus 组件深色主题适配 */
:deep(.el-message) {
  background-color: #161b22;
  border: 1px solid #1e3a5f;
}

:deep(.el-message__content) {
  color: #e6f1ff;
}
</style>
