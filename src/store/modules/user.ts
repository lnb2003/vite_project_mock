//创建用户相关的小仓库
import {defineStore} from 'pinia'
//引入登录请求接口
import { reqLogin,reqUserInfo, reqLogout} from '@/api/user'

//引入数据类型
import type { UserState } from './types/type'
import type { loginResponseData, userInfoResponseData } from '@/api/user/type'

//引入操作本地存储的工具函数
import { SET_TOKEN, GET_TOKEN, REMOVE_TOKEN} from '@/utils/token'

//引入路由（常量路由）
import { constantRoute, asyncRoute, anyRoute } from '@/router/routers'
import router from '@/router'

//用于过滤当前用户需要展示的异步路由
function filterAsyncRoute(routeGroups: typeof asyncRoute, allowed: string[]) {
  return routeGroups.flatMap((group) => {
    if (!allowed.includes(group.name)) return []
    const children = group.children.filter((child) => allowed.includes(child.name))
    return children.length ? [{ ...group, children, redirect: children[0]!.path }] : []
  })
}



//创建用户小仓库()
let useUserStore = defineStore('user',{
  // 小仓库存储数据的地方
  state: (): UserState => {
    return {
      token: GET_TOKEN(),//用户唯一标识token
      menuRouters: constantRoute,//仓库存储生成菜单需要数组（路由）
      username: '',
      avatar: '',
      //存储用户是否包含某一个按钮
      buttons: []
    }
  },
  //异步|逻辑的地方
  actions: {
    //用户登录的方法
    async userLogin(data: any){
      //登录请求
      let result: loginResponseData = await reqLogin(data)
      //登录请求：成功200->token
      //登录请求：失败201->登录失败错误的信息
      if (result.code === 200){
        //pinia仓库存储一下token
        //由于pinia|vuex存储数据其实利用js对象
        this.token = (result.data as string)
        //本地存储持久化存储一份
        SET_TOKEN(result.data as string)
        //能保证当前async函数返回一个成功的promise
        return 'ok'
      }else{
        return Promise.reject(new Error(result.data))
      }
    },

    //获取用户信息方法
    async userinfo(){
      // console.log(123)
      //获取用户的信息
      let userinfo: userInfoResponseData = await reqUserInfo()
      //如果获取用户的信息成功，存储用户信息
      if(userinfo.code == 200){
        console.log(1234)
        this.username = userinfo.data.name
        this.avatar = userinfo.data.avatar
        this.buttons = userinfo.data.buttons
        //计算当前用户需要展示的异步路由,在使用asyncRoute之前先进行一份深拷贝，不使得原本的数据修改
        const userAsyncRoute = filterAsyncRoute(asyncRoute, userinfo.data.routes)
        //菜单需要的数据整理完毕(anyRoute是一个路由对象)
        this.menuRouters = [...constantRoute, ...userAsyncRoute, anyRoute];
        //目前路由器管理的只有常量路由：用户计算完毕异步路由、任意路由动态追加
        [...userAsyncRoute, anyRoute].forEach((route) => {
            router.addRoute(route)
          })
        return 'ok'
      }else{
        return Promise.reject('获取用户信息失败')
      }
    },

    //用户退出登录的方法
    // 用户退出登录的方法
    async userLogout() {
      let result: any = await reqLogout()

      if (result.code === 200) {
        this.clearSession()
      } else {
        throw new Error(result.message)
      }
    },

    clearSession() {
      for (const route of [...asyncRoute, anyRoute]) {
        if (router.hasRoute(route.name)) router.removeRoute(route.name)
      }
      this.token = null
      this.username = ''
      this.avatar = ''
      this.buttons = []
      this.menuRouters = constantRoute
      REMOVE_TOKEN()
    },

  }, // 注意：这里关闭 actions

  getters: {

  }

})

export default useUserStore
