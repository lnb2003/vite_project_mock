import request from "@/utils/request"
//引入菜单接口响应的数据ts类型
import type { PermissionResponseData, MenuParams } from './type'



const API = {
  //获取全部菜单与按钮的标识数据
  ALLPERMISSION: '/admin/acl/permission',
  //给某一级新增一个子菜单
  ADDMENU_URL: '/admin/acl/permission/save',
  //更新某一个已有的菜单
  UPDATE_URL: '/admin/acl/permission/update',
  //删除某一个已有的菜单
  DELETEMENU_URL: '/admin/acl/permission/remove/'
} as const

//获取菜单数据的接口
export const reqAllPermission = () => request.get<any, PermissionResponseData>(API.ALLPERMISSION)

//添加与更新菜单的接口
export const reqAddOrUpdateMenu = (data: MenuParams) => {
  if (data.id){
    return request.put<any, any>(API.UPDATE_URL, data)
  }else{
    return request.post<any, any>(API.ADDMENU_URL, data)
  }
}

//删除菜单的接口
export const reqRemoveMenu = (menuId: number) => request.delete<any, any>(API.DELETEMENU_URL + menuId)