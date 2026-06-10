import axios from 'axios'
import type { AxiosInstance, AxiosRequestConfig, AxiosResponse, InternalAxiosRequestConfig } from 'axios'
import { ElMessage } from 'element-plus'
import router from '@/router'

// 创建 axios 实例
const service: AxiosInstance = axios.create({
  baseURL: import.meta.env.VITE_API_BASE_URL || '/api', // API 基础路径
  timeout: 1500000, // 请求超时时间
  headers: {
    'Content-Type': 'application/json;charset=UTF-8'
  }
})

// 请求拦截器
service.interceptors.request.use(
  (config: InternalAxiosRequestConfig) => {
    // 在发送请求之前做些什么
    const token = localStorage.getItem('token')
    if (token) {
      // 让每个请求携带自定义 token
      config.headers.Authorization = `Bearer ${token}`
    }
    
    // 可以在这里添加 loading 效果
    // ElLoading.service({ fullscreen: true })
    
    return config
  },
  (error: any) => {
    // 对请求错误做些什么
    console.error('请求错误:', error)
    ElMessage.error('请求失败，请稍后重试')
    return Promise.reject(error)
  }
)

// 响应拦截器
service.interceptors.response.use(
  (response: AxiosResponse) => {
    // 对响应数据做点什么
    const res = response.data
    
    // 如果返回的状态码不是 200，则认为是错误
    if (res.code !== 200 && res.code !== undefined) {
      ElMessage.error(res.message || '请求失败')
      
      // 401: 未授权，跳转到登录页
      if (res.code === 401) {
        localStorage.removeItem('token')
        localStorage.removeItem('isAuthenticated')
        router.push('/login')
      }
      
      return Promise.reject(new Error(res.message || '请求失败'))
    }
    
    return res
  },
  (error: any) => {
    // 对响应错误做点什么
    console.error('响应错误:', error)
    
    let message = '网络异常，请检查网络连接'
    
    if (error.response) {
      // 打印详细的错误信息，帮助调试
      console.error('错误详情:', {
        status: error.response.status,
        data: error.response.data,
        headers: error.response.headers
      })
      
      switch (error.response.status) {
        case 400:
          message = '请求参数错误'
          break
        case 401:
          message = '未授权，请重新登录'
          localStorage.removeItem('token')
          localStorage.removeItem('isAuthenticated')
          router.push('/login')
          break
        case 403:
          message = '拒绝访问'
          break
        case 404:
          message = '请求地址不存在'
          break
        case 422:
          // 422 通常表示验证错误，尝试从响应中获取详细错误信息
          const validationErrors = error.response.data?.detail
          if (validationErrors) {
            if (Array.isArray(validationErrors)) {
              // FastAPI 等框架的格式
              message = validationErrors.map((err: any) => err.msg || err.message).join('; ')
            } else if (typeof validationErrors === 'string') {
              message = validationErrors
            } else if (typeof validationErrors === 'object') {
              // 对象格式的验证错误
              message = Object.values(validationErrors).join('; ')
            }
          } else {
            message = '请求数据验证失败'
          }
          break
        case 500:
          message = '服务器内部错误'
          break
        case 502:
          message = '网关错误'
          break
        case 503:
          message = '服务不可用'
          break
        case 504:
          message = '网关超时'
          break
        default:
          message = `连接错误 ${error.response.status}`
      }
    } else if (error.code === 'ECONNABORTED') {
      message = '请求超时'
    }
    
    ElMessage.error(message)
    return Promise.reject(error)
  }
)

export default service
