<template>
  <el-table :data="permissionArr" style="width: 100%; margin-bottom: 20px" row-key="id" default-expand-all border>
    <el-table-column label="名称" prop="name"></el-table-column>
    <el-table-column label="权限值" prop="code"></el-table-column>
    <el-table-column label="修改时间" prop="updateTime"></el-table-column>
    <el-table-column label="操作">
      <!-- row就是已有的菜单对象|按钮对象的数据 -->
      <template #default="{ row }">
        <el-button @click="addPermission(row)" type="primary" size="small" :disabled="row.level==4?true:false">{{ row.level==3?'添加功能':'添加菜单' }}</el-button>
        <el-button @click="updatePremission(row)" type="primary" size="small" :disabled="row.level==1?true:false">编辑</el-button>
        <el-popconfirm :title="`你确定要删除${row.name}吗？`" :width="260" @confirm="removeMenu(row.id)">
          <template #reference>
            <el-button type="primary" size="small" :disabled="row.level==1?true:false">删除</el-button>
          </template>
        </el-popconfirm>
      </template>
    </el-table-column>
  </el-table>
  <el-dialog v-model="dialogVisible" :title="menuData.id ? '更新菜单' : '添加菜单'">
    <el-form>
      <el-form-item label="名称">
        <el-input placeholder="请你输入菜单的名称" v-model="menuData.name"></el-input>
      </el-form-item>
      <el-form-item label="权限">
        <el-input placeholder="请你输入相应的权限值" v-model="menuData.code"></el-input>
      </el-form-item>
    </el-form>
    <template #footer>
      <span class="dialog-footer">
        <el-button @click="dialogVisible = false">取消</el-button>
        <el-button type="primary" @click="confirm">
          确定
        </el-button>
      </span>
    </template>
  </el-dialog>






</template>

<script setup lang="ts">
//引入生命周期函数
import { onMounted, reactive, ref } from 'vue'
//引入接口
import {reqAddOrUpdateMenu, reqAllPermission, reqRemoveMenu} from '@/api/acl/menu/index'
//引入数据类型
import type { PermissionResponseData, PermissionList, MenuParams, Permission } from '@/api/acl/menu/type'
import { ElMessage } from 'element-plus'



//存储菜单的数据
let permissionArr = ref<PermissionList>([])
//控制对话框的显示与隐藏
let dialogVisible = ref<boolean>(false)
//携带的参数
let menuData = reactive<MenuParams>({
  code: '',//权限数值
  level: 0,//几级菜单
  name: '',
  pid: 0//父菜单的ID
})



//组件挂载完毕发请求
onMounted( async () => {
  getHasPermission()
})

//封装发请求获取全部数据的接口
const getHasPermission = async () => {
  let result: PermissionResponseData = await reqAllPermission()
  if (result.code == 200){
    //存储数据
    permissionArr.value = result.data
  }
}



//添加菜单按钮的回调
const addPermission = (row: Permission) => {
  //清空之前的数据
  Object.assign(menuData, {
    code: '',//权限数值
    level: 0,//几级菜单
    name: '',
    pid: 0,//父菜单的ID
    id: 0
  })
  //显示对话框
  dialogVisible.value = true
  //收集pid数据
  menuData.pid = (row.id as number)
  //收集level数据
  menuData.level = row.level + 1
}

//编辑按钮的回调
const updatePremission =  (row: Permission) => {
  //清空之前的数据
  Object.assign(menuData, {
    code: '',//权限数值
    level: 0,//几级菜单
    name: '',
    pid: 0,//父菜单的ID
    id: 0
  })
  //获取点击的row的数据
  Object.assign(menuData, row)
  //对话框显示
  dialogVisible.value = true
}

//对话框中确定按钮的回调
const confirm = async () => {
  //发请求
  let result: any = await reqAddOrUpdateMenu(menuData)
  if (result.code == 200){
    //对话框关闭
    dialogVisible.value = false
    //提示信息
    ElMessage({type: 'success', message: menuData.id?'修改成功':'添加成功'})
    //重新发请求获取数据
    getHasPermission()
  } else {
    ElMessage.error(result.message)
  }
}

//删除菜单按钮的回调
const removeMenu = async (id: number) => {
  let result: any = await reqRemoveMenu(id)
  if (result.code == 200){
    //提示信息
    ElMessage({type: 'success', message: '删除成功'})
    //重新获取全部菜单信息
    getHasPermission()
  } else {
    ElMessage.error(result.message)
  }
}


</script>

<style scoped>

</style>
