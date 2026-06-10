# HTTP 请求封装使用说明

## 目录结构

```
src/
├── utils/
│   ├── request.ts    # axios 实例配置和拦截器
│   └── http.ts       # 封装的公共请求方法
├── api/
│   └── user.ts       # 用户相关 API 接口示例
```

## 功能特性

### 1. 请求拦截器
- 自动添加 JWT Token 到请求头
- 支持自定义 loading 效果（已注释，可按需启用）

### 2. 响应拦截器
- 统一处理响应数据
- 统一错误提示（使用 Element Plus Message）
- 401 未授权自动跳转登录页
- 各种 HTTP 状态码的错误处理

### 3. 封装的请求方法
- `get()` - GET 请求
- `post()` - POST 请求
- `put()` - PUT 请求
- `del()` - DELETE 请求
- `patch()` - PATCH 请求
- `uploadFile()` - 文件上传
- `downloadFile()` - 文件下载

## 使用方法

### 基础用法

```typescript
import { get, post } from '@/utils/http'

// GET 请求
const data = await get('/api/users', { page: 1, size: 10 })

// POST 请求
const result = await post('/api/users', { name: '张三', age: 25 })
```

### 带类型定义

```typescript
import { get, post } from '@/utils/http'

interface User {
  id: number
  name: string
  age: number
}

// 指定返回类型
const users = await get<User[]>('/api/users')
const newUser = await post<User>('/api/users', { name: '李四', age: 30 })
```

### 在组件中使用

```vue
<script setup lang="ts">
import { ref, onMounted } from 'vue'
import { getUserInfo } from '@/api/user'
import type { UserInfo } from '@/api/user'

const userInfo = ref<UserInfo | null>(null)

onMounted(async () => {
  try {
    userInfo.value = await getUserInfo()
  } catch (error) {
    console.error('获取用户信息失败:', error)
  }
})
</script>
```

### 文件上传

```typescript
import { uploadFile } from '@/utils/http'

const handleUpload = async (file: File) => {
  try {
    const result = await uploadFile('/api/upload', file, 'file', {
      description: '文件描述'
    })
    console.log('上传成功:', result)
  } catch (error) {
    console.error('上传失败:', error)
  }
}
```

### 文件下载

```typescript
import { downloadFile } from '@/utils/http'

const handleDownload = async () => {
  try {
    await downloadFile('/api/download', { id: 1 }, 'example.pdf')
  } catch (error) {
    console.error('下载失败:', error)
  }
}
```

## 配置说明

### 环境变量

在项目根目录创建 `.env.development` 和 `.env.production` 文件：

```bash
# .env.development
VITE_API_BASE_URL=/api

# .env.production
VITE_API_BASE_URL=https://api.example.com
```

### 自定义配置

如需修改 axios 配置，编辑 `src/utils/request.ts`：

```typescript
const service: AxiosInstance = axios.create({
  baseURL: import.meta.env.VITE_API_BASE_URL || '/api',
  timeout: 15000, // 修改超时时间
  headers: {
    'Content-Type': 'application/json;charset=UTF-8'
  }
})
```

## 新增 API 接口

在 `src/api/` 目录下创建新的模块文件：

```typescript
// src/api/product.ts
import { get, post, put, del } from '@/utils/http'

export interface Product {
  id: number
  name: string
  price: number
}

export function getProductList(params: any) {
  return get<Product[]>('/products', params)
}

export function createProduct(data: Partial<Product>) {
  return post<Product>('/products', data)
}

export function updateProduct(id: number, data: Partial<Product>) {
  return put<Product>(`/products/${id}`, data)
}

export function deleteProduct(id: number) {
  return del(`/products/${id}`)
}
```

## 注意事项

1. 所有请求都会自动携带 localStorage 中的 token
2. 响应拦截器会自动处理 code !== 200 的情况
3. 401 错误会自动清除 token 并跳转到登录页
4. 错误信息会通过 Element Plus Message 自动提示
5. 建议在调用接口时使用 try-catch 捕获异常
