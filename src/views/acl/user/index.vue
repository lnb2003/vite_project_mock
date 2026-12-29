<template>
  <el-card style="height: 80px">
    <el-form :line="true" class="form">
      <el-form-item label="用户名：">
        <el-input placeholder="请你输入搜索用户名" v-model="keyword"></el-input>
      </el-form-item>
      <el-form-item>
        <el-button @click="search" type="primary" size="default" :disabled="keyword?false:true">搜索</el-button>
        <el-button @click="reset" type="primary" size="default">重置</el-button>
      </el-form-item>
    </el-form>
  </el-card>
  <el-card style="margin: 10px 0px">
    <el-button @click="addUser" type="primary" size="default">添加用户</el-button>
    <el-button @click="deleteSelectUser" type="primary" size="default" :disabled="selectIdArr.length?false:true">批量删除</el-button>
    <!-- table展示用户信息 -->
    <el-table @selection-change="selectChange" style="margin: 10px 0px" :data="userArr">
      <el-table-column type="selection" align="center"></el-table-column>
      <el-table-column label="#" align="center" type="index"></el-table-column>
      <el-table-column label="ID" align="center" prop="id"></el-table-column>
      <el-table-column label="用户名字" align="center" prop="username" show-overflow-tooltip></el-table-column>
      <el-table-column label="用户名称" align="center" prop="name" show-overflow-tooltip></el-table-column>
      <el-table-column label="用户角色" align="center" prop="roleName" show-overflow-tooltip></el-table-column>
      <el-table-column label="创建时间" align="center" prop="createTime" show-overflow-tooltip></el-table-column>
      <el-table-column label="更新时间" align="center" prop="updateTime" show-overflow-tooltip></el-table-column>
      <el-table-column label="操作" width="300px" align="center">
        <template #default="{ row }">
          <el-button @click="setRole(row)" type="primary" size="small" icon="User">分配角色</el-button>
          <el-button @click="updateUser(row)" type="primary" size="small" icon="Edit">编辑</el-button>
          <el-popconfirm :title="`你确定要删除${row.username}?`" width="260px" @confirm="deleteUser(row.id)">
            <template #reference>
              <el-button type="primary" size="small" icon="Delete">删除</el-button>
            </template>
          </el-popconfirm>
        </template>
      </el-table-column>
    </el-table>
     <el-pagination
      v-model:current-page="pageNo"
      v-model:page-size="pageSize"
      :page-sizes="[5, 7, 9, 11]"
      :background="true"
      layout="prev, pager, next, jumper, ->, sizes, total"
      :total="total"
      @current-change="getHasUser"
      @size-change="handler"
    />
  </el-card>
  <!-- 抽屉的结构：完成添加新的用户账号|更新已有的账号信息 -->
  <el-drawer v-model="drawer">
    <template #header>
      <!-- 头部标题：将来文字的内容应该是动态的 -->
      <h4>{{ userParams.id?'更新用户':'添加用户' }}}</h4>
    </template>
    <!-- 身体部分 -->
    <template #default>
      <el-form  :model="userParams" :rules="rules" ref="formRef">
        <el-form-item label="用户的姓名" prop="username">
          <el-input placeholder="请你输入用户的姓名" v-model="userParams.username"></el-input>
        </el-form-item>
        <el-form-item label="用户的昵称" prop="name">
          <el-input placeholder="请你输入用户的昵称" v-model="userParams.name"></el-input>
        </el-form-item>
        <el-form-item label="用户的密码" prop="password" v-if="!userParams.id">
          <el-input placeholder="请你输入用户的密码" v-model="userParams.password"></el-input>
        </el-form-item>
      </el-form>
    </template>
    <!-- 尾部 -->
    <template #footer>
      <div style="flex: auto">
        <el-button @click="cancel">取消</el-button>
        <el-button @click="save" type="primary">确定</el-button>
      </div>
    </template>
  </el-drawer>
  <!-- 抽屉结构：用户某一个已有的账号进行职位分配 -->
  <el-drawer v-model="drawer1">
    <template #header>
      <h4>分配角色</h4>
    </template>
    <template #default>
      <el-form>
        <el-form-item label="用户姓名">
          <el-input v-model="userParams.name" :disabled="true"></el-input>
        </el-form-item>
        <el-form-item label="角色列表">
          <el-checkbox v-model="checkAll" :indeterminate="isIndeterminate" @change="handlerCheckAllChange">全选</el-checkbox>
          <!-- 显示职位的复选框 -->
          <el-checkbox-group @change="handlerCheckedUserRoleChange" v-model="userRole">
            <el-checkbox v-for="(role, index) in allRole" :key="index" :label="role" :value="role">{{ role.roleName }}</el-checkbox>
          </el-checkbox-group>
        </el-form-item>
      </el-form>
    </template>
    <template #footer>
      <div style="flex: auto">
        <el-button @click="drawer1=false">取消</el-button>
        <el-button type="primary" @click="confirm">确定</el-button>
      </div>
    </template>
  </el-drawer>
</template>

<script setup lang="ts">
import { ref, onMounted, reactive, nextTick } from 'vue'
import { reqUserInfo, reqAddorUpdateUser, reqAllRole, reqSetUserRole, reqRemoveUser, reqSelectUser } from '@/api/acl/user/index'
import type { UserResponseData, Reords, User, AllRoleResponseData, AllRole, SetRoleData } from '@/api/acl/user/type'
import { ElMessage } from 'element-plus'
import type { CheckboxValueType } from 'element-plus'
import useLayOutSettingStore from '@/store/modules/setting'


//默认页码
let pageNo = ref<number>(1)
//每页展示数据的数量
let pageSize = ref<number>(5)
//用户的总个数
let total = ref<number>(0)
//存储全部用户信息的数组
let userArr = ref<Reords>([])
//定义响应式数据控制抽屉的显示与隐藏
let drawer = ref<boolean>(false)
//收集用户信息的响应式数据
let userParams = reactive<User>({
  username: '',
  name: '',
  password: ''
})
//保存form组件实例
let formRef = ref<any>()
//定义响应式数据控制分配角色抽屉的显示与隐藏
let drawer1 = ref<boolean>(false)
//全选复选框收集数据：是否全选
let checkAll = ref<boolean>(false)
//设置不确定状态，仅负责样式控制
const isIndeterminate = ref<boolean>(true)
//所有职位的数组
let allRole = ref<AllRole>([])
//选中的职位信息
let userRole = ref<AllRole>([])
//准备一个数组存储批量删除的用户Id
let selectIdArr = ref<User[]>([])
//定义一个响应式数据来存储收集用户输入进来的关键字
let keyword = ref<string>('')
//获取模板setting仓库
let settingStore = useLayOutSettingStore()




//页码挂载后发请求获取全部用户信息
onMounted(() => getHasUser())

//发请求获取全部已有的用户信息
const getHasUser = async (pager=1) => {
  //收集当前页码
  pageNo.value = pager
  let result: UserResponseData = await reqUserInfo(pageNo.value, pageSize.value, keyword.value)
  if (result.code == 200){
    total.value = result.data.total
    userArr.value = result.data.records
  }
}

//分页器下拉菜单自定义事件的回调
const handler = () => {
  getHasUser()
}

//添加用户按钮的回调
const addUser = () => {
  //抽屉显示出来
  drawer.value = true
  //将抽屉中的数据进行清空
  Object.assign(userParams, {
  username: '',
  name: '',
  password: '',
  id: ''
  })
  //将抽屉中的表单验证提示信息清空
  nextTick( () => {
    formRef.value.clearValidate('username')
    formRef.value.clearValidate('name')
    formRef.value.clearValidate('password')
  } )
}

//表格中编辑用户信息按钮的回调
//row:已有的用户账号信息
const updateUser = (row: User) => {
  //抽屉显示
  drawer.value = true
  //存储收集已有的账号信息
  Object.assign(userParams, row)
  //将抽屉中的表单验证信息清空
  nextTick( () => {
    formRef.value.clearValidate('username')
    formRef.value.clearValidate('name')
    formRef.value.clearValidate('password')
  } )
}

//抽屉中保存按钮的回调
const save = async () => {
  //保证所有表单校验都通过才能发请求
  await formRef.value.validate()
  //保存按钮：添加新的用户 | 更新已有用户账号的信息
  let result: any = await reqAddorUpdateUser(userParams)
  if (result.code == 200){
    drawer.value = false
    ElMessage({
      type: 'success',
      message: userParams.id?'更新成功':'添加成功'
    })
    getHasUser(userParams.id ? pageNo.value : 1)
  }else{
    ElMessage({
      type: 'error',
      message: result.message || (userParams.id ? '更新失败' : '添加失败')
    })
  }
}

//抽屉中取消按钮的回调
const cancel = () => {
  //关闭抽屉
  drawer.value = false
}

//表单校验用户名字的回调函数
const validatorUsername = (_rule: unknown, value: any, callBack: any) => {
  //用户名字|昵称，长度至少是5位
  if (value.trim().length >= 5){
    callBack()
  }else{
    callBack(new Error('用户名字至少是5位'))
  }
}

//表单校验名字的回调函数
const validatorname = (_rule: unknown, value: any, callBack: any) => {
  //用户名字|昵称，长度至少是5位
  if (value.trim().length >= 5){
    callBack()
  }else{
    callBack(new Error('用户昵称至少是5位'))
  }
}

//表单校验密码的回调函数
const validatorpassword = (_rule: unknown, value: any, callBack: any) => {
  //用户名字|昵称，长度至少是5位
  if (value.trim().length >= 6){
    callBack()
  }else{
    callBack(new Error('用户密码至少是6位'))
  }
}

//表单校验的规则对象
const rules = {
  //用户名字
  username: [{required: true, trigger: 'blur', validator: validatorUsername}],
  //用户昵称
  name: [{required: true, trigger: 'blur', validator: validatorname}],
  //密码
  password: [{required: true, trigger: 'blur', validator: validatorpassword}],
}

//分配角色按钮的回调
const setRole = async (row: User) => {
  // 存储已有的用户信息
  Object.assign(userParams, row)
  //根据当前用户的Id获取职位信息
  let result: AllRoleResponseData = await reqAllRole((userParams.id as number))
  if (result.code == 200){
    //存储全部的职位
    allRole.value = result.data.allRoleList
    //存储当前用户已有的职位
    userRole.value = result.data.assignRoles
    syncRoleCheck(userRole.value.length)
    //抽屉显示
    drawer1.value = true
  }
}

//全选复选框的回调
const handlerCheckAllChange = (val: CheckboxValueType) => {
  userRole.value = val?allRole.value:[]
  isIndeterminate.value = false
}

//底部复选框的change事件的回调
const handlerCheckedUserRoleChange = (value: CheckboxValueType[]) => {
  syncRoleCheck(value.length)
}

const syncRoleCheck = (checkedCount: number) => {
  //已有的职位和全部职位数量相等就相当于全选
  checkAll.value = checkedCount === allRole.value.length
  // 不确定样式就是：除了全选和全部选之外的情况
  isIndeterminate.value = checkedCount > 0 && checkedCount < allRole.value.length
}

//分配职位抽屉中确定按钮的回调
const confirm = async () => {
  //收集参数
  let data: SetRoleData = {
    roleIdList: userRole.value.map((item) => (item.id as number)),
    userId: (userParams.id as number)
  }
  //分配用户的职位
  let result: any = await reqSetUserRole(data)
  if (result.code == 200){
    ElMessage({type: 'success', message: '分配职位成功'})
    //关闭抽屉
    drawer1.value = false
    //重新获取信息
    getHasUser(pageNo.value)
  } else {
    ElMessage.error(result.message)
  }
}

//气泡确认框中确定按钮的回调
const deleteUser = async (id: number) => {
  let result: any = await reqRemoveUser(id)
  if (result.code == 200){
    ElMessage({type: 'success', message: '删除成功'})
    //重新获取数据
    getHasUser(userArr.value.length > 1 ? pageNo.value : Math.max(1, pageNo.value - 1))
  } else {
    ElMessage.error(result.message)
  }
}

//table复选框勾选的时候会触发的事件（在批量删除的时候使用）
const selectChange = (value: any) => {
  //保存需要批量删除的用户Id
  selectIdArr.value = value
  console.log(selectIdArr)
}

//批量删除按钮的回调
const deleteSelectUser = async () => {
  //整理批量删除的参数
  let idsList: any = selectIdArr.value.map((item) => {
    return (item.id as number)
  })
  //批量删除的请求
  let result: any = await reqSelectUser(idsList)
  if (result.code == 200){
    ElMessage({type: 'success', message: '批量删除成功'})
    getHasUser(userArr.value.length > idsList.length ? pageNo.value : Math.max(1, pageNo.value - 1))
  } else {
    ElMessage.error(result.message)
  }
}

//搜索按钮的回调
const search = () => {
  //发送请求获取用户列表数据
  getHasUser()
}

//重置按钮的回调
const reset = () => {
  settingStore.refresh = !settingStore.refresh
}


</script>

<style scoped>

/* 上方卡片el-form的样式 */
.form{
  display: flex;
  justify-content: space-between;
}

</style>
