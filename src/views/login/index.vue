<template>
  <div class="login_container">
    <el-row>
      <el-col :span="12" :xs="0"></el-col>
      <el-col :span="12" :xs="24">
        <el-form class="login_form" :model="loginForm" :rules="rules" ref="loginForms">
          <h1>Hello</h1>
          <h2>欢迎来到硅谷甄选</h2>
          <el-form-item prop="username">
            <el-input :prefix-icon="User" v-model="loginForm.username"></el-input>
          </el-form-item>
          <el-form-item prop="password">
            <el-input type="password" :prefix-icon="Lock" :show-password="true" v-model="loginForm.password"></el-input>
          </el-form-item>
          <el-form-item>
            <el-button :loading="loading" class="login_btn" type="primary" size="default" @click="login">登录</el-button>
          </el-form-item>
          <el-form-item v-if="demoMode" label="演示账号">
            <el-button v-for="account in demoAccounts" :key="account.name" link type="primary" @click="selectAccount(account.name)">
              {{ account.label }}
            </el-button>
            <el-button link type="info" @click="restoreDemo">恢复演示数据</el-button>
          </el-form-item>
        </el-form>
      </el-col>
    </el-row>
  </div>
</template>

<script setup lang="ts">

import {User, Lock} from '@element-plus/icons-vue'
import { reactive, ref} from 'vue'
//引入用户相关的小仓库
import useUserStore from '@/store/modules/user'
let useStore = useUserStore()
//引入router
import {useRouter, useRoute} from 'vue-router'
import { ElMessageBox, ElNotification } from 'element-plus'
import { demoMode } from '@/api/config'
let $router = useRouter()
//获取路由对象
let $route = useRoute()
//引入获取当前时间的工具函数
import { getTime } from '@/utils/time'

//获取el-form组件
let loginForms = ref()

//收集账号与密码数据 
let loginForm = reactive({ username: demoMode ? 'admin' : '', password: demoMode ? 'demo123' : '' })
const demoAccounts = [
  { name: 'admin', label: '管理员' },
  { name: 'operator', label: '商品运营' },
  { name: 'viewer', label: '只读访客' },
]

function selectAccount(username: string) {
  Object.assign(loginForm, { username, password: 'demo123' })
  loginForms.value?.clearValidate()
}

async function restoreDemo() {
  const confirmed = await ElMessageBox.confirm('恢复当前浏览器中的初始商品和权限数据？', '恢复演示数据')
    .then(() => true, () => false)
  if (!confirmed) return
  const { resetDemoData } = await import('@/mocks/routes')
  resetDemoData()
  useStore.clearSession()
  selectAccount('admin')
  ElNotification({ type: 'success', message: '已恢复演示数据' })
}

//定义变量控制按钮加载效果
let loading = ref(false)

//登录按钮的回调
const login = async() =>{
  //保证全部表单组件通过再发送请求
  await loginForms.value.validate()
  //加载效果：开始加载
  loading.value = true
  //点击登录按钮以后需要干什么？
  //通知仓库发登录请求
  //请求成功->首页展示数据的地方
  //请求失败->弹出登录失败的登录信息
  try {
    //可以书写.then的语法
    //保证登录成功
    await useStore.userLogin(loginForm)
    //判断登录的时候是不是有query参数，如果有就跳转到query参数，没有就跳转到首页
    let redirect: any = $route.query.redirect
    $router.push({path: redirect || '/'})
    //登录成功的提示信息
    ElNotification({
      type: 'success',
      message: '欢迎回来',
      title: `HI，${getTime()}好`
    }) 
    //登录成功加载效果也消失
    loading.value = false
  } catch (error) {
    //登录失败就加载按钮加载效果消失
    loading.value = false
    ElNotification({
      type: 'error',
      message: (error as Error).message
    }) 
  }
}
//自定义校验规则需要的函数
const validatorUserName = (_rule: unknown, value: string, callback: (error?: Error) => void) => {
  //rule：即为校验规则对象
  // value：即为表单元素文本内容
  //callback是一个函数：如果符合条件callback放行即为通过
  //如果不符合callback条件，注入错误的提示信息
  if (value.length >= 5){
    callback()
  }else{
    callback(new Error('账号长度至少为5位'))
  }
}

const validatorPassword = (_rule: unknown, value: string, callback: (error?: Error) => void) => {
  if (value.length >= 6){
    callback()
  }else{
    callback(new Error('密码长度至少为6位'))
  }
}



//定义表单校验需要配置的对象
// change表示文本发生变化时校验
const rules = {
  username: [
    // {required: true, message: '用户名不能为空', trigger: 'blur'},
    // {required: true, min: 5, max: 10, message: '账号长度至少五位', trigger: 'change'}
    {trigger: 'change', validator: validatorUserName}
  ],
  password: [
    // {required: true, min: 6, max: 15, message: '密码长度至少为6位', trigger: 'change'}
    {trigger: 'change', validator: validatorPassword}
  ]
}


</script>

<style scoped lang="scss">
.login_container{
  width: 100%;
  height: 100vh;
  background: url('@/assets/images/background.jpg') no-repeat;
  background-size: cover;
}

.login_form{
  position: relative;
  width: 80%;
  top: 30vh;
  background: url('@/assets/images/login_form.png');
  background-size: cover;
  padding: 40px ;
}

h1{
  color: white;
  font-size: 40px;
}

h2{
  color: white;
  font-size: 20px;
  margin: 20px 0;
}

.login_btn{
  width: 100%;
}
</style>
