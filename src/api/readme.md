# API 请求封装

基于 axios 插件系统的通用请求封装，提供统一的请求/响应处理、错误处理、Token 刷新等功能。

## 安装

无需额外安装，已集成在项目中：

```typescript
import { request } from '@/api'
```

## 快速开始

### 基础用法

```typescript
import { request } from '@/api'

// GET 请求
const users = await request.get('/api/users')

// POST 请求
const newUser = await request.post('/api/users', {
  name: '张三',
  email: 'zhangsan@example.com'
})

// PUT 请求
await request.put('/api/users/1', { name: '李四' })

// DELETE 请求
await request.delete('/api/users/1')
```

### 配置参数

```typescript
// 请求时携带配置
const result = await request.get('/api/users', {
  params: { page: 1, pageSize: 10 }, // URL 查询参数
  headers: { 'X-Custom-Header': 'value' }, // 自定义请求头
  timeout: 5000 // 单独设置超时（覆盖默认值）
})
```

## API 参考

### 请求方法

| 方法                                 | 说明         | 示例                                           |
| ------------------------------------ | ------------ | ---------------------------------------------- |
| `request.get(url, config?)`          | GET 请求     | `request.get('/api/users')`                    |
| `request.post(url, data?, config?)`  | POST 请求    | `request.post('/api/users', { name: '张三' })` |
| `request.put(url, data?, config?)`   | PUT 请求     | `request.put('/api/users/1', data)`            |
| `request.patch(url, data?, config?)` | PATCH 请求   | `request.patch('/api/users/1', data)`          |
| `request.delete(url, config?)`       | DELETE 请求  | `request.delete('/api/users/1')`               |
| `request.head(url, config?)`         | HEAD 请求    | `request.head('/api/users')`                   |
| `request.options(url, config?)`      | OPTIONS 请求 | `request.options('/api/users')`                |

### 文件操作

```typescript
import { request } from '@/api'

// ===== 文件上传 =====

// 方式一：普通文件上传
const fileInput = document.querySelector('#file') as HTMLInputElement
const file = fileInput?.files?.[0]

if (file) {
  const result = await request.uploadFile('/api/upload', file, (percent, loaded, total) => {
    console.log(`上传进度: ${(percent * 100).toFixed(1)}%`)
  })
}

// 方式二：大文件分片上传（支持断点续传）
const bigFile = document.querySelector('#bigFile')?.files?.[0]
if (bigFile) {
  const result = await request.uploadChunked('/api/upload/chunked', bigFile, {
    chunkSize: 1024 * 1024, // 1MB 分片大小
    onProgress: (percent, loaded, total) => {
      console.log(`上传进度: ${(percent * 100).toFixed(1)}%`)
    },
    onHashProgress: (percent) => {
      console.log(`文件 Hash 计算: ${(percent * 100).toFixed(1)}%`)
    },
    fileId: `${bigFile.name}-${bigFile.size}` // 用于断点续传
  })
}

// ===== 文件下载 =====
await request.download('/api/files/download/123')
await request.download('/api/files/download/123', '自定义文件名.pdf')
```

### 创建自定义请求实例

```typescript
import { createRequest, createAuthRequest, createUploadRequest } from '@/api'

// 自定义配置
const customRequest = createRequest({
  baseURL: '/custom-api',
  timeout: 30000,
  loading: true,
  errorHandler: true,
  retry: true,
  logging: true
})

// 带认证的请求实例
const authRequest = createAuthRequest('https://api.example.com', 'your-jwt-token')

// 文件上传专用实例（无重试，避免上传中断）
const uploadRequest = createUploadRequest()
```

### 响应类型

```typescript
// 标准 API 响应格式
interface ApiResponse<T> {
  code: number // 状态码，0 表示成功
  data: T // 响应数据
  message: string // 提示信息
}

// 使用泛型指定 data 类型
interface User {
  id: number
  name: string
  email: string
}

const user = await request.get<User>('/api/user/1')
// user 的类型是 User: { id: number, name: string, email: string }
```

## 进阶用法

### 配置选项

```typescript
// 创建带配置的请求实例
const requestWithOptions = createRequest({
  baseURL: '/api',
  timeout: 15000,
  loading: false, // 禁用加载状态
  errorHandler: true, // 启用错误处理
  retry: true, // 启用重试
  logging: false // 禁用日志
})
```

### Token 刷新

当收到 `401 Unauthorized` 响应时，插件会自动：

1. 调用 `/auth/refresh` 接口刷新 token
2. 使用新 token 重试失败的请求
3. 如果刷新失败，清除 token 并跳转登录页

```typescript
// 自动处理流程如下：
// 1. 发送 GET /api/users 请求
// 2. 服务器返回 401（token 过期）
// 3. AuthRefreshPlugin 调用 /auth/refresh 获取新 token
// 4. 自动重试 GET /api/users（使用新 token）
// 5. 返回成功结果
```

### 自定义 Token 获取

```typescript
// 默认从 localStorage 获取 access_token
// 如需自定义，可配置 JwtBearerTokenPlugin
```

### 错误处理

已内置默认错误消息：

| 状态码 | 默认消息               |
| ------ | ---------------------- |
| 400    | 请求参数错误           |
| 401    | 登录已过期，请重新登录 |
| 403    | 没有权限访问该资源     |
| 404    | 请求的资源不存在       |
| 408    | 请求超时，请稍后重试   |
| 500    | 服务器繁忙，请稍后重试 |
| 502    | 服务器网关错误         |
| 503    | 服务暂时不可用         |
| 504    | 网关超时，请稍后重试   |

### 创建 API 模块

```typescript
// src/api/modules/user.ts
import { request } from '../index'

export interface User {
  id: number
  name: string
  email: string
  avatar?: string
}

export const userApi = {
  // 获取用户列表
  getList(params?: { page?: number; pageSize?: number }) {
    return request.get<User[]>('/api/users', { params })
  },

  // 获取用户详情
  getById(id: number) {
    return request.get<User>(`/api/users/${id}`)
  },

  // 创建用户
  create(data: Omit<User, 'id'>) {
    return request.post<User>('/api/users', data)
  },

  // 更新用户
  update(id: number, data: Partial<User>) {
    return request.put<User>(`/api/users/${id}`, data)
  },

  // 删除用户
  delete(id: number) {
    return request.delete<void>(`/api/users/${id}`)
  },

  // 上传头像
  uploadAvatar(file: File) {
    return request.uploadFile<User>('/api/users/avatar', file, (percent) => {
      console.log(`上传进度: ${(percent * 100).toFixed(1)}%`)
    })
  }
}

// 使用
import { userApi } from '@/api/modules/user'

const users = await userApi.getList({ page: 1, pageSize: 10 })
const newUser = await userApi.create({ name: '张三', email: 'zhangsan@example.com' })
```

## 常见问题

### Q: 如何修改错误提示消息？

已内置 `ErrorHandlerPlugin`，自定义消息：

```typescript
const errorHandler = new ErrorHandlerPlugin({
  messages: {
    401: '自定义错误消息'
  }
})
```

### Q: 如何禁用某个功能？

```typescript
const req = createRequest({
  loading: false, // 禁用加载状态
  errorHandler: false, // 禁用错误处理
  retry: false, // 禁用重试
  logging: false // 禁用日志
})
```

### Q: 如何跳过 Token 认证？

在配置中设置 `skipAuth: true`：

```typescript
await request.get('/public/data', { skipAuth: true } as ApiRequestConfig)
```

### Q: 如何处理上传进度？

```typescript
const progressHandler = (percent: number, loaded: number, total: number) => {
  const percentVals = (percent * 100).toFixed(1)
  console.log(`上传进度: ${percentVals}% (${loaded}/${total} bytes)`)
}

await request.uploadFile('/api/upload', file, progressHandler)
```

### Q: 如何使用第三方 API？

```typescript
import { createRequest } from '@/api'

const githubApi = createRequest({
  baseURL: 'https://api.github.com',
  timeout: 10000,
  loading: false,
  errorHandler: true
})

const user = await githubApi.get('https://api.github.com/users/octocat')
```

## 类型定义

```typescript
// 请求配置扩展
interface ApiRequestConfig<D = unknown> extends AxiosRequestConfig<D> {
  ignoreDuplicateCancel?: boolean
  retryCount?: number
  skipErrorHandler?: boolean
  skipAuth?: boolean
  fileUploadOptions?: {
    enable?: boolean
    fileId?: string
  }
}

// 请求选项
interface RequestOptions {
  baseURL?: string
  timeout?: number
  loading?: boolean
  errorHandler?: boolean
  retry?: boolean
  logging?: boolean
}
```

## 更新日志

### 2024-xx-xx

- 添加响应格式自动识别
- 优化文件上传/下载错误处理
- 修复 Token 刷新逻辑
- 添加 TypeScript 类型完整导出
