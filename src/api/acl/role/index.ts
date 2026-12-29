//角色管理模块的接口
import request from "@/utils/request"
//引入数据类型
import type { RoleResponseData, RoleData, MenuResponseData } from './type'


//枚举地址
const API = {
  //获取全部职位的地址
  ALLROLE_URL: '/admin/acl/role/',
  //新增岗位的地址
  ADDROLE_URL: '/admin/acl/role/save',
  //更新已有职位的地址
  UPDATEROLE_URL: '/admin/acl/role/update',
  //获取全部的菜单和按钮的数据
  ALLPERMESSION_URL: '/admin/acl/permission/toAssign/',
  //给相应的职位分配权限
  SETPERMISTION_URL: '/admin/acl/permission/doAssign',
  //删除已有的职位
  REMOVEROLE_URL: '/admin/acl/role/remove/'
} as const

//获取全部的角色的接口
export const reqAllRoleList = (page: number, limit: number, roleName: string) =>
  request.get<unknown, RoleResponseData>(API.ALLROLE_URL + `${page}/${limit}`, { params: { roleName } })

//添加职位与更新已有职位的接口
export const reqAddOrUpdateRole = (data: RoleData) => {
  if (data.id){
    return request.put<any, any>(API.UPDATEROLE_URL, data)
  }else{
    return request.post<any, any>(API.ADDROLE_URL, data)
  }
}

//获取全部菜单与按钮数据的接口
export const reqAllMenuList = (roleId: number) => request.get<any, MenuResponseData>(API.ALLPERMESSION_URL+roleId)

//给相应的职位下发权限
export const reqSetPermission = (roleId: number, permissionId: number[]) => request.post<any, any>(API.SETPERMISTION_URL + `?roleId=${roleId}&permissionId=${permissionId}`)

//删除已有的职位的接口
export const reqRemoveRole = (roleId: number) => request.delete<any, any>(API.REMOVEROLE_URL+roleId)
