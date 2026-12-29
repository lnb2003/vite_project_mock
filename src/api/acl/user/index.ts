//用户管理模块的接口
import request from "@/utils/request"
//导入相关的数据ts类型
import type { User, UserResponseData, AllRoleResponseData, SetRoleData } from './type'

//枚举地址
const API = {
  //获取全部已有用户账号信息
  ALLUSER_URL: '/admin/acl/user/',
  //添加一个新的用户的账号
  ADDUSER_URL: '/admin/acl/user/save',
  //更新已有的用户账号
  UPDATEUSER_URL: '/admin/acl/user/update',
  //获取全部职位，当前账号绑定的职位
  ALLROLE_URL: '/admin/acl/user/toAssign/',
  //给已有的用户分配角色接口
  SETROLE_URL: '/admin/acl/user/doAssignRole',
  //删除某一个用户
  DELETEUSER_URL: '/admin/acl/user/remove/',
  //批量删除用户
  DELETEALLUSER_URL: '/admin/acl/user/bactchRemove',
  //
} as const

//获取用户账号信息的接口
export const reqUserInfo = (page: number, limit: number, username: string) =>
  request.get<unknown, UserResponseData>(API.ALLUSER_URL + `${page}/${limit}`, { params: { username } })

//添加用户与更新已有用户的接口
export const reqAddorUpdateUser = (data: User) => {
  if (data.id){
    //更新已有用户信息
    return request.put<any, any>(API.UPDATEUSER_URL, data)
  }else{
    //新增用户
    return request.post<any, any>(API.ADDUSER_URL, data)
  }
}

//获取全部的职位以及包含当前用户已有的职位的接口
export const reqAllRole = (userId: number) => request.get<any, AllRoleResponseData>(API.ALLROLE_URL+userId)

//分配职位的接口
export const reqSetUserRole = (data: SetRoleData) => request.post(API.SETROLE_URL, data)

//删除某一个用户的接口
export const reqRemoveUser = (userId: number) => request.delete<any, any>(API.DELETEUSER_URL+userId)

//批量删除的接口
export const reqSelectUser = (idList: []) => request.delete(API.DELETEALLUSER_URL, {data: idList})
