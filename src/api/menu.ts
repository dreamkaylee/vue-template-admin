/**
 * 菜单 API 模块
 *
 * 通过 api/request.ts 的 get 方法获取菜单数据
 *
 * @module api/menu
 */

import { request } from './request'
import type { BackendMenuItem } from '@/router/types'

/**
 * API 响应结构
 */
interface MenuApiResponse {
  code: number
  message: string
  data: BackendMenuItem[]
}

/**
 * 获取菜单列表
 *
 * 从 mock/menu.json 获取模拟菜单数据
 * 生产环境替换为真实 API 地址
 *
 * 注意：request.get() 会自动提取响应中的 data 字段
 *
 * @returns 菜单列表
 *
 * @example
 * ```typescript
 * import { getMenuList } from '@/api/menu'
 *
 * const menus = await getMenuList()
 * console.log(menus) // BackendMenuItem[]
 * ```
 */
export async function getMenuList(): Promise<BackendMenuItem[]> {
  // request.get() 已经自动提取了 data 字段，直接返回即可
  return await request.get<BackendMenuItem[]>('/mock/menu.json')
}

/**
 * 获取用户菜单（根据用户权限过滤）
 *
 * @param userId 用户ID（可选，用于服务端权限过滤）
 * @returns 菜单列表
 */
export async function getUserMenus(userId?: string): Promise<BackendMenuItem[]> {
  // 当前使用 mock 数据，生产环境替换为真实 API
  // 可以根据 userId 参数在服务端进行权限过滤
  return await request.get<BackendMenuItem[]>('/mock/menu.json', {
    params: userId ? { userId } : undefined
  })
}
