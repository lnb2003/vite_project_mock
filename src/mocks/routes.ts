import { http, HttpResponse } from 'msw'
import { createDemoData, type DemoData, type DemoUser } from './data'

export const demoStorageKey = 'sg-product-console-demo-v1'

function loadData(): DemoData {
  try {
    const saved = localStorage.getItem(demoStorageKey)
    if (saved) return JSON.parse(saved) as DemoData
  } catch {
    // A corrupt or inaccessible snapshot falls back to the initial records.
  }
  return createDemoData()
}

export function resetDemoData() {
  localStorage.removeItem(demoStorageKey)
}

export function grantedMenus(data: DemoData, user: DemoUser) {
  if (user.id === 1) return data.menus
  const menuIds = new Set(
    data.roles
      .filter((role) => user.roleIds.includes(role.id))
      .flatMap((role) => role.permissionIds),
  )
  // Ancestor routes must be present when a child menu is assigned.
  const byId = new Map(data.menus.map((menu) => [menu.id, menu]))
  for (const id of menuIds) {
    const parent = byId.get(id)?.pid
    if (parent) menuIds.add(parent)
  }
  return data.menus.filter((menu) => menuIds.has(menu.id))
}

class DemoError extends Error {
  readonly code: number

  constructor(code: number, message: string) {
    super(message)
    this.code = code
  }
}

export function requireDemo(
  condition: unknown,
  message: string,
  code = 400,
): asserts condition {
  if (!condition) throw new DemoError(code, message)
}

export function findRecord<T extends { id?: number }>(
  records: T[],
  id: unknown,
  label: string,
) {
  const record = records.find((item) => item.id === Number(id))
  requireDemo(record, `${label}不存在`, 404)
  return record
}

export function cleanText(value: unknown) {
  return typeof value === 'string' ? value.trim() : ''
}

export function objectBody<T extends object>(body: unknown) {
  requireDemo(
    body && typeof body === 'object' && !Array.isArray(body),
    '请求内容无效',
  )
  return body as T
}

export function paginate<T>(records: T[], page: string, limit: string) {
  const current = Math.max(1, Number.parseInt(page) || 1)
  const size = Math.min(100, Math.max(1, Number.parseInt(limit) || 10))
  const total = records.length
  return {
    records: records.slice((current - 1) * size, current * size),
    total,
    size,
    current,
    pages: Math.ceil(total / size),
    searchCount: true,
    optimizeCountSql: true,
    hitCount: false,
    orders: [],
    countId: null,
    maxLimit: null,
  }
}

export function success<T>(data: T) {
  return HttpResponse.json({ code: 200, ok: true, message: '成功', data })
}

export function failure(code: number, message: string, status = 200) {
  return HttpResponse.json(
    { code, ok: false, message, data: message },
    { status },
  )
}

interface Context {
  data: DemoData
  params: Record<string, string>
  query: URLSearchParams
  request: Request
  body: unknown
  user?: DemoUser
  token: string
}

interface Options {
  public?: boolean
  access?: string | string[]
  persist?: boolean
  form?: boolean
  transportError?: boolean
}

export function route(
  method: 'get' | 'post' | 'put' | 'delete',
  path: string,
  resolve: (context: Context) => unknown | Promise<unknown>,
  options: Options = {},
) {
  return http[method](`/api/admin${path}`, async ({ request, params }) => {
    try {
      const body = options.form
        ? await request.formData()
        : request.headers.get('content-type')?.includes('application/json')
          ? await request.json()
          : null
      const data = loadData()
      const token = request.headers.get('token') || ''
      const user = data.users.find((item) => item.id === data.sessions[token])
      if (!options.public) requireDemo(user, '登录已过期，请重新登录', 401)
      if (user && options.access) {
        const permissions = new Set(
          grantedMenus(data, user).map((menu) => menu.code),
        )
        const required =
          typeof options.access === 'string' ? [options.access] : options.access
        requireDemo(
          required.some((code) => permissions.has(code)),
          '当前账号没有此操作权限',
          403,
        )
      }
      const result = resolve({
        data,
        params: params as Record<string, string>,
        query: new URL(request.url).searchParams,
        request,
        body,
        user,
        token,
      })
      const resolved = result instanceof Promise ? await result : result
      if (options.persist ?? method !== 'get') {
        try {
          localStorage.setItem(demoStorageKey, JSON.stringify(data))
        } catch {
          throw new DemoError(
            507,
            '浏览器演示存储不可用或已满，请清理演示图片后重试',
          )
        }
      }
      return success(resolved)
    } catch (error) {
      if (error instanceof DemoError) {
        return failure(
          error.code,
          error.message,
          options.transportError ? error.code : 200,
        )
      }
      console.error(
        '演示接口执行失败',
        request.method,
        new URL(request.url).pathname,
        error,
      )
      return failure(
        500,
        '演示接口执行失败',
        options.transportError ? 500 : 200,
      )
    }
  })
}
