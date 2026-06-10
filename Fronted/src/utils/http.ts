import request from './request'
import type { AxiosRequestConfig } from 'axios'

/**
 * GET 请求
 * @param url 请求地址
 * @param params 请求参数
 * @param config 其他配置
 */
export function get<T = any>(url: string, params?: any, config?: AxiosRequestConfig): Promise<T> {
  return request.get(url, { params, ...config })
}

/**
 * POST 请求
 * @param url 请求地址
 * @param data 请求数据
 * @param config 其他配置
 */
export function post<T = any>(url: string, data?: any, config?: AxiosRequestConfig): Promise<T> {
  return request.post(url, data, config)
}

/**
 * PUT 请求
 * @param url 请求地址
 * @param data 请求数据
 * @param config 其他配置
 */
export function put<T = any>(url: string, data?: any, config?: AxiosRequestConfig): Promise<T> {
  return request.put(url, data, config)
}

/**
 * DELETE 请求
 * @param url 请求地址
 * @param params 请求参数
 * @param config 其他配置
 */
export function del<T = any>(url: string, params?: any, config?: AxiosRequestConfig): Promise<T> {
  return request.delete(url, { params, ...config })
}

/**
 * PATCH 请求
 * @param url 请求地址
 * @param data 请求数据
 * @param config 其他配置
 */
export function patch<T = any>(url: string, data?: any, config?: AxiosRequestConfig): Promise<T> {
  return request.patch(url, data, config)
}

/**
 * 上传文件
 * @param url 请求地址
 * @param file 文件对象
 * @param fieldName 字段名，默认为 'file'
 * @param extraData 额外的表单数据
 */
export function uploadFile<T = any>(
  url: string,
  file: File,
  fieldName: string = 'file',
  extraData?: Record<string, any>
): Promise<T> {
  const formData = new FormData()
  formData.append(fieldName, file)
  
  // 添加额外的表单数据
  if (extraData) {
    Object.keys(extraData).forEach(key => {
      formData.append(key, extraData[key])
    })
  }
  
  return request.post(url, formData, {
    headers: {
      'Content-Type': 'multipart/form-data'
    }
  })
}

/**
 * 下载文件
 * @param url 请求地址
 * @param params 请求参数
 * @param filename 文件名
 */
export function downloadFile(
  url: string,
  params?: any,
  filename?: string
): Promise<void> {
  return request.get(url, {
    params,
    responseType: 'blob'
  }).then((response: any) => {
    const blob = new Blob([response])
    const link = document.createElement('a')
    link.href = window.URL.createObjectURL(blob)
    
    // 从响应头获取文件名或使用默认文件名
    const contentDisposition = response.headers?.['content-disposition']
    const defaultFilename = filename || 'download'
    
    if (contentDisposition) {
      const filenameMatch = contentDisposition.match(/filename[^;=\n]*=((['"]).*?\2|[^;\n]*)/)
      if (filenameMatch && filenameMatch[1]) {
        link.download = decodeURIComponent(filenameMatch[1].replace(/['"]/g, ''))
      } else {
        link.download = defaultFilename
      }
    } else {
      link.download = defaultFilename
    }
    
    link.click()
    window.URL.revokeObjectURL(link.href)
  })
}
