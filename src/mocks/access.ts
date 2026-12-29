import type { MenuParams } from '@/api/acl/menu/type'
import type { DemoData, DemoMenu, DemoRole, DemoUser } from './data'
import { demoImage } from './data'
import {
  cleanText,
  findRecord,
  grantedMenus,
  objectBody,
  paginate,
  requireDemo,
  route,
} from './routes'

const users = '/acl/user'
const roles = '/acl/role'
const menus = '/acl/permission'
const write = (page: string) => ({ access: `demo:write:${page}` })

type MenuNode = DemoMenu & {
  children: MenuNode[]
  select: boolean
  status: null
  toCode: string
}

function menuTree(
  data: DemoData,
  selected: number[] = [],
  pid = 0,
): MenuNode[] {
  return data.menus
    .filter((item) => item.pid === pid)
    .map((item) => ({
      ...item,
      children: menuTree(data, selected, item.id),
      select: selected.includes(item.id),
      status: null,
      toCode: '',
    }))
}

function roleNames(data: DemoData, user: DemoUser) {
  return data.roles
    .filter((item) => user.roleIds.includes(item.id))
    .map((item) => item.roleName)
}

function userSummary(data: DemoData, user: DemoUser) {
  return {
    id: user.id,
    username: user.username,
    name: user.name,
    roleName: roleNames(data, user).join('、'),
    createTime: user.createTime,
    updateTime: user.updateTime,
  }
}

function saveUser(data: DemoData, body: unknown, isUpdate: boolean) {
  const input = objectBody<Partial<DemoUser>>(body)
  const username = cleanText(input.username)
  const name = cleanText(input.name)
  const password = input.password || ''
  requireDemo(username && name, '请填写用户名和昵称')
  const old = isUpdate ? findRecord(data.users, input.id, '用户') : undefined
  requireDemo(
    !data.users.some(
      (item) => item.username === username && item.id !== old?.id,
    ),
    '用户名已存在',
    409,
  )
  requireDemo(old || password.length >= 6, '密码至少需要 6 位')
  requireDemo(
    old?.id !== 1 || username === 'admin',
    '演示管理员的用户名固定为 admin',
  )
  const now = new Date().toISOString()
  const record = {
    id: old?.id ?? data.nextId++,
    username,
    name,
    password: old?.password ?? password,
    roleIds: old?.roleIds ?? [],
    createTime: old?.createTime ?? now,
    updateTime: now,
  }
  if (old) Object.assign(old, record)
  else data.users.unshift(record)
  return userSummary(data, record)
}

function removeUsers(data: DemoData, ids: number[], activeId?: number) {
  requireDemo(ids.length, '请选择需要删除的用户')
  for (const id of ids) {
    findRecord(data.users, id, '用户')
    requireDemo(
      id !== 1 && id !== activeId,
      '无法删除演示管理员或当前登录用户',
      409,
    )
  }
  data.users = data.users.filter((item) => !ids.includes(item.id))
  for (const [token, id] of Object.entries(data.sessions)) {
    if (ids.includes(id)) delete data.sessions[token]
  }
  return null
}

function saveRole(data: DemoData, body: unknown, isUpdate: boolean) {
  const input = objectBody<Partial<DemoRole>>(body)
  const roleName = cleanText(input.roleName)
  requireDemo(roleName, '请填写角色名称')
  const old = isUpdate ? findRecord(data.roles, input.id, '角色') : undefined
  requireDemo(
    !data.roles.some(
      (item) => item.roleName === roleName && item.id !== old?.id,
    ),
    '角色名称已存在',
    409,
  )
  const now = new Date().toISOString()
  const record = {
    id: old?.id ?? data.nextId++,
    roleName,
    permissionIds: old?.permissionIds ?? [],
    remark: null,
    createTime: old?.createTime ?? now,
    updateTime: now,
  }
  if (old) Object.assign(old, record)
  else data.roles.unshift(record)
  return record
}

function saveMenu(data: DemoData, body: unknown, isUpdate: boolean) {
  const input = objectBody<MenuParams>(body)
  const name = cleanText(input.name)
  const code = cleanText(input.code)
  requireDemo(name && code, '请填写菜单名称和权限值')
  const old = isUpdate ? findRecord(data.menus, input.id, '菜单') : undefined
  const parent = findRecord(data.menus, old?.pid ?? input.pid, '父菜单')
  requireDemo(parent.level < 4, '按钮节点不能有子菜单')
  requireDemo(
    !data.menus.some((item) => item.code === code && item.id !== old?.id),
    '权限值已存在',
    409,
  )
  const now = new Date().toISOString()
  const level = parent.level + 1
  const record = {
    id: old?.id ?? data.nextId++,
    name,
    code,
    pid: parent.id,
    level,
    type: level === 4 ? 2 : 1,
    createTime: old?.createTime ?? now,
    updateTime: now,
  }
  if (old) Object.assign(old, record)
  else data.menus.push(record)
  return record
}

function idsFrom(value: unknown) {
  requireDemo(Array.isArray(value), '请求缺少 ID 列表')
  return [...new Set(value.map(Number))]
}

export const accessHandlers = [
  route(
    'post',
    '/acl/index/login',
    ({ data, body }) => {
      const { username, password } = objectBody<{
        username?: string
        password?: string
      }>(body)
      const user = data.users.find(
        (item) =>
          item.username === cleanText(username) && item.password === password,
      )
      requireDemo(user, '用户名或密码不正确', 401)
      const token = `demo-${crypto.randomUUID()}`
      data.sessions[token] = user.id
      return token
    },
    { public: true },
  ),
  route('get', '/acl/index/info', ({ data, user }) => {
    if (!user) return null
    const grants = grantedMenus(data, user)
    return {
      name: user.name,
      avatar: demoImage(user.name, user.id),
      roles: roleNames(data, user),
      routes: grants
        .filter((item) => item.level < 4 && item.code)
        .map((item) => item.code),
      buttons: grants
        .filter((item) => item.level === 4)
        .map((item) => item.code),
    }
  }),
  route(
    'post',
    '/acl/index/logout',
    ({ data, token }) => {
      delete data.sessions[token]
      return null
    },
    { public: true },
  ),
  route(
    'post',
    `${users}/save`,
    ({ data, body }) => saveUser(data, body, false),
    write('User'),
  ),
  route(
    'put',
    `${users}/update`,
    ({ data, body }) => saveUser(data, body, true),
    write('User'),
  ),
  route(
    'delete',
    `${users}/remove/:id`,
    ({ data, params, user }) =>
      removeUsers(data, [Number(params.id)], user?.id),
    write('User'),
  ),
  route(
    'delete',
    `${users}/bactchRemove`,
    ({ data, body, user }) => removeUsers(data, idsFrom(body), user?.id),
    write('User'),
  ),
  route(
    'get',
    `${users}/toAssign/:id`,
    ({ data, params }) => {
      const user = findRecord(data.users, params.id, '用户')
      return {
        assignRoles: data.roles.filter((item) =>
          user.roleIds.includes(item.id),
        ),
        allRoleList: data.roles,
      }
    },
    { access: 'User' },
  ),
  route(
    'get',
    `${users}/:page/:limit`,
    ({ data, params, query }) => {
      const keyword = (query.get('username') ?? '').trim().toLowerCase()
      return paginate(
        data.users
          .filter(
            (item) =>
              item.username.toLowerCase().includes(keyword) ||
              item.name.toLowerCase().includes(keyword),
          )
          .map((item) => userSummary(data, item)),
        params.page!,
        params.limit!,
      )
    },
    { access: 'User' },
  ),
  route(
    'post',
    `${users}/doAssignRole`,
    ({ data, body }) => {
      const input = objectBody<{ userId: number; roleIdList: number[] }>(body)
      const user = findRecord(data.users, input.userId, '用户')
      requireDemo(user.id !== 1, '演示管理员的角色固定')
      const ids = idsFrom(input.roleIdList)
      ids.forEach((id) => findRecord(data.roles, id, '角色'))
      user.roleIds = ids
      user.updateTime = new Date().toISOString()
      return null
    },
    write('User'),
  ),
  route(
    'get',
    `${roles}/:page/:limit`,
    ({ data, params, query }) => {
      const keyword = (query.get('roleName') ?? '').trim().toLowerCase()
      return paginate(
        data.roles.filter((role) =>
          role.roleName.toLowerCase().includes(keyword),
        ),
        params.page!,
        params.limit!,
      )
    },
    { access: 'Role' },
  ),
  route(
    'post',
    `${roles}/save`,
    ({ data, body }) => saveRole(data, body, false),
    write('Role'),
  ),
  route(
    'put',
    `${roles}/update`,
    ({ data, body }) => saveRole(data, body, true),
    write('Role'),
  ),
  route(
    'delete',
    `${roles}/remove/:id`,
    ({ data, params }) => {
      const role = findRecord(data.roles, params.id, '角色')
      requireDemo(role.id !== 1, '演示管理员角色不能删除')
      data.roles = data.roles.filter((item) => item.id !== role.id)
      for (const user of data.users)
        user.roleIds = user.roleIds.filter((id) => id !== role.id)
      return null
    },
    write('Role'),
  ),
  route(
    'get',
    `${menus}/toAssign/:id`,
    ({ data, params }) => {
      const role = findRecord(data.roles, params.id, '角色')
      return menuTree(
        data,
        role.id === 1 ? data.menus.map((item) => item.id) : role.permissionIds,
      )
    },
    { access: 'Role' },
  ),
  route(
    'post',
    `${menus}/doAssign`,
    ({ data, query }) => {
      const role = findRecord(data.roles, query.get('roleId'), '角色')
      requireDemo(role.id !== 1, '演示管理员角色始终拥有全部权限')
      const value = query.get('permissionId') || ''
      const ids = value ? idsFrom(value.split(',')) : []
      ids.forEach((id) => findRecord(data.menus, id, '权限节点'))
      role.permissionIds = ids
      role.updateTime = new Date().toISOString()
      return null
    },
    write('Role'),
  ),
  route('get', menus, ({ data }) => menuTree(data), { access: 'Permission' }),
  route(
    'post',
    `${menus}/save`,
    ({ data, body }) => saveMenu(data, body, false),
    write('Permission'),
  ),
  route(
    'put',
    `${menus}/update`,
    ({ data, body }) => saveMenu(data, body, true),
    write('Permission'),
  ),
  route(
    'delete',
    `${menus}/remove/:id`,
    ({ data, params }) => {
      const menu = findRecord(data.menus, params.id, '菜单')
      requireDemo(menu.pid !== 0, '根菜单不能删除')
      requireDemo(
        !data.menus.some((item) => item.pid === menu.id),
        '请先删除下级节点',
        409,
      )
      data.menus = data.menus.filter((item) => item.id !== menu.id)
      for (const role of data.roles)
        role.permissionIds = role.permissionIds.filter((id) => id !== menu.id)
      return null
    },
    write('Permission'),
  ),
]
