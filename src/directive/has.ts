//引入大仓库
import pinia from '@/store'
//引入用户小仓库
import useUserStore from '@/store/modules/user'
let userStore = useUserStore(pinia)

export const isHasButton = (app: any) => {
  //全局的自定义指令:实现按钮的权限
  app.directive('has', {
    //代表使用这个全局自定义指令的DOM|组件挂载完毕的时候会执行一次
    mounted(el: any, options: any){
      //自定义指令右侧的数值：如果在用户信息buttons数组中没有
      //从DOM树中删除这个节点
      if (!userStore.buttons.includes(options.value)){
        el.parentNode.removeChild(el)
      }
    }
  })
}