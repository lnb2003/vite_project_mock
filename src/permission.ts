//路由鉴权
// 鉴权：项目中的路由能不能被访问的权限的设置（某一个路由什么条件下可以访问，什么条件下不能被访问）

import router from '@/router'

import setting from '@/setting'
//引入进度条
import nprogress from 'nprogress'
//引入进度条样式
import 'nprogress/nprogress.css'
nprogress.configure({showSpinner: false})
//获取用户相关的小仓库内部token数据去判断用户是否登录成功
//需要先引入大仓库？因为在perssion执行之前可能main.ts还未执行，大仓库还没有安装
import pinia from './store'
import useUserStore from './store/modules/user'
let userStore = useUserStore(pinia)
// console.log(userStore.token)

//全局守卫：项目中任意路由切换都会触发的钩子
//全局前置守卫
router.beforeEach(async (to, _from, next) => {
  document.title = `${setting.title}-${to.meta.title}`
  //to：将要访问的路由
  //from：从哪个路由而来
  //next（return）：路由的放行函数
  //访问某一个路由之前的守卫
  nprogress.start()
  //获取token去判断用户是不是登录了
  let token = userStore.token
  //获取用户的名字
  let username = userStore.username
  //用户登录判断
  if(token){
    console.log('token已生成')
    //登录成功，访问login，不能访问，需要指向首页
    if(to.path == '/login'){
      next({path: '/'})
    }else{
      //登录成功访问其余的路由
      //有用户信息
      if(username){
        //放行
        next()
      }else{
        console.log('username没有获取')
        //如果没有用户信息，在守卫这里携带token向服务器发请求获取到用户信息再放行
        try{
          //获取用户信息
          await userStore.userinfo()
          //放行
          //存在的情况：万一：刷新的时候是异步路由，有可能获取到用户信息、异步路由还没有加载完毕，出现空白的效果
          next({ path: to.path, query: to.query, hash: to.hash, replace: true })
        }catch{
          //token过期：获取不到用户信息了
          //用户手动修改本地存储的token
          //处理方式：退出登录->用户相关的数据清空
          userStore.clearSession()
          next({path: '/login', query: {redirect: to.path}})
        }
      }
    }
  }else{
    //用户未登录的判断
    if(to.path == '/login'){
      next()
    }else{
      next({path: '/login', query: {redirect: to.path}})
    }
  }
})

//全局后置守卫
router.afterEach(() => {
  nprogress.done()
})

//第一个问题：任意路由的切换实现进度条业务——nprogress
//第二个问题：路由鉴权问题（路由组件访问权限设置）
//所有的路由：登录|404|任意路由|首页|数据大屏|权限管理（三个子路由）|商品管理（四个子路由）


//用户未登录：可以访问login，其余六个路由不能访问（指向login）
//用户登录成功：不可以访问login（指向首页），其余的路由都可以访问
