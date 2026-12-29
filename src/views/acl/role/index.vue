<template>
  <div>
    <el-card>
      <el-form :inline="true" class="form">
        <el-form-item label="职位搜索">
          <el-input placeholder="请你输入搜索职位关键字" v-model="keyword"></el-input>
        </el-form-item>
        <el-form-item>
          <el-button @click="search" type="primary" size="small" :disabled="keyword?false:true">搜索</el-button>
          <el-button @click="reset" type="primary" size="small">重置</el-button>
        </el-form-item>
      </el-form>
    </el-card>
    <el-card style="margin: 10px 0px">
      <el-button @click="addRole" type="primary" size="small" icon="Plus">添加职位</el-button>
      <el-table border style="margin: 10px 0px" :data="allRole">
        <el-table-column type="index" align="center" label="#"></el-table-column>
        <el-table-column label="ID" align="center" prop="id"></el-table-column>
        <el-table-column label="职位名称" align="center" show-overflow-tooltip prop="roleName"></el-table-column>
        <el-table-column label="创建时间" align="center" show-overflow-tooltip prop="createTime"></el-table-column>
        <el-table-column label="更新时间" align="center" show-overflow-tooltip prop="updateTime"></el-table-column>
        <el-table-column label="操作" width="280px" align="center">
          <!-- row表示一个已有的职位对象 -->
          <template #default="{ row }">
            <el-button @click="setPermission(row)" type="primary" size="small" icon="User">分配权限</el-button>
            <el-button @click="updateRole(row)" type="primary" size="small" icon="Edit">编辑</el-button>
            <el-popconfirm :title="`你确定要删除${row.roleName}吗？`" @confirm="deleteRole(row.id)">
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
        :page-sizes="[10, 20, 30, 40]"
        :background="true"
        layout="prev, pager, next, jumper, ->, sizes, total"
        :total="total"
        @current-change="getAllRole"
        @size-change="sizeChange"
      />
    </el-card>
    <!-- 添加职位与更新已有职位的对话框 -->
    <el-dialog v-model="dialogVisible" :title="roleParams.id?'更新职位':'添加职位'">
      <el-form :model="roleParams" :rules="rules" ref="form">
        <el-form-item label="职位名称" prop="roleName">
          <el-input placeholder="请你输入职位名称" v-model="roleParams.roleName"></el-input>
        </el-form-item>
      </el-form>
      <template #footer>
        <el-button @click="dialogVisible=false" type="primary" size="default">取消</el-button>
        <el-button @click="confirm" type="primary" size="default">确定</el-button>
      </template>
    </el-dialog>
    <!-- 抽屉组件：分配职位菜单权限和按钮的权限 -->
    <el-drawer v-model="drawer">
      <template #header>
        <h4>分配角色权限</h4>
      </template>
      <template #default>
        <el-tree ref="tree"
          style="max-width: 600px"
          :data="menuArr"
          :props="{ label: 'name' }"
          :check-strictly="demoMode"
          show-checkbox
          node-key="id"
          default-expand-all
          :default-checked-keys="selectArr"
        />
      </template>
      <template #footer>
        <div style="flex: auto">
          <el-button @click="drawer=false">取消</el-button>
          <el-button @click="permissionConfirm" type="primary">确定</el-button>
        </div>
      </template>
    </el-drawer>
  </div>
</template>

<script setup lang="ts">
//从vue中引入
import { ref, onMounted, reactive, nextTick } from 'vue'
import { reqAllRoleList, reqAddOrUpdateRole, reqAllMenuList, reqSetPermission, reqRemoveRole } from '@/api/acl/role'
import type { RoleResponseData, Records, RoleData, MenuResponseData, MenuList } from '@/api/acl/role/type'
import { demoMode } from '@/api/config'
import useLayOutSettingStore from '@/store/modules/setting'
import { ElMessage } from 'element-plus'

//当前页码
let pageNo = ref<number>(1)
//一页展示几条数据
let pageSize = ref<number>(10)
//一共有多少条数据
let total = ref<number>(0)
//搜索职位的关键字
let keyword = ref<string>('')
//存储所有的职位信息
let allRole = ref<Records>([])
//实例化仓库
let settingStore = useLayOutSettingStore()
//控制对话框的显示与隐藏
let dialogVisible = ref<boolean>(false)
//收集新增岗位的数据
let roleParams = reactive<RoleData>({
  roleName: '',
})
//获取需要校验的表单实例
let form = ref<any>()
//控制设置权限的抽屉显示或隐藏
let drawer = ref<boolean>(false)
//定义数组存储用户权限的数据
let menuArr = ref<MenuList>([])
//准备一个数组：数组用于存储勾选的节点的ID（四级）
let selectArr = ref<number[]>([])
//获取树形组件的实例
let tree = ref<any>()


//页面挂载的时候发请求获取数据
onMounted( () => {
  //发请求获取职位信息
  getAllRole()
} )

//获取全部职位的接口
const getAllRole = async (pager=1) => {
  // 修改当前页码
  pageNo.value = pager
  let result: RoleResponseData = await reqAllRoleList(pageNo.value, pageSize.value, keyword.value)
  if (result.code == 200){
    total.value = result.data.total
    allRole.value = result.data.records
  }
}

//分页器页码发生变化需要重新获取数据并且跳转到第一页
const sizeChange = () => {
  getAllRole()
}

//搜索按钮的回调
const search = () => {
  getAllRole()
}

//重置按钮的回调
const reset = () => {
  settingStore.refresh = !settingStore.refresh
}

//第二个card中添加职位按钮的回调
const addRole = () => {
  //让dialog显示
  dialogVisible.value = true
  //清空校验提示信息
  nextTick(() => form.value?.clearValidate('roleName'))
  // 清空数据
  Object.assign(roleParams, {
    roleName: '',
    id: 0
  })
}

//第二个card中编辑按钮的回调
const updateRole = (row: RoleData) => {
  //让dialog显示
  dialogVisible.value = true
  //清空校验提示信息
  nextTick(() => form.value?.clearValidate('roleName'))
  //获取更新职位数据
  Object.assign(roleParams, row)
}

//dialog中确定按钮的回调
const confirm = async () => {
  //确保form组件的表单校验全部通过后续才能继续发请求
  await form.value.validate()
  //发请求
  let result:any  = await reqAddOrUpdateRole(roleParams)
  if (result.code == 200){
    //提示文字
    ElMessage({type: 'success', message: roleParams.id?'更新成功':'添加成功'})
    //对话框消失
    dialogVisible.value = false
    //重新获取全部职位信息（更新数据就留在当前页 添加数据就返回第一页）
    getAllRole(roleParams.id?pageNo.value:1)
  } else {
    ElMessage.error(result.message)
  }
}

//roleName的校验规则
const validatorRoleName = (_rule: unknown, value: string, callBack: (error?: Error) => void) => {
  if (value.trim().length >= 2){
    callBack()
  }else{
    callBack(new Error('职位名称至少两位'))
  }
}

//职位校验的规则
const rules = {
  roleName: [
    {required: true, trigger: 'blur', validator: validatorRoleName}
  ]
}

//分配权限按钮的回调
// 已有的职位的数据
const setPermission = async (row: RoleData) => {
  // 显示抽屉
  drawer.value = true
  //收集当前要分类权限的职位的数据
  Object.assign(roleParams, row)
  //根据职位获取权限的数据
  let result: MenuResponseData = await reqAllMenuList(roleParams.id as number)
  if (result.code == 200){
    menuArr.value = result.data
    selectArr.value = []
    filterSelectArr(menuArr.value, selectArr.value)
    await nextTick()
    tree.value?.setCheckedKeys(selectArr.value)
  } else {
    drawer.value = false
    ElMessage.error(result.message)
  }
}

//找到所有需要勾选的四级选项
const filterSelectArr = (allData: MenuList, initArr: number[]) => {
  allData.forEach((item) => {
    if (item.select && (demoMode || item.level === 4)){
      initArr.push(item.id)
    }
    if (item.children && item.children.length > 0){
      filterSelectArr(item.children, initArr)
    }
  })
}

//权限设置抽屉中确定按钮的回调
const permissionConfirm = async () => {
  //获取当前设置的职位的ID
  const roleId: number = (roleParams.id as number)
  //获取所有勾选的节点ID，目前只有四级节点ID组成的数组，还缺少半选节点的ID
  //获取全选的ID（四级）
  let arr1: any = tree.value.getCheckedKeys()
  //获取半选的ID
  let arr2: any = tree.value.getHalfCheckedKeys()
  //全选ID和半选ID合并成一个数组
  const arr: any = arr1.concat(arr2)
  //发请求
  let result: any = await reqSetPermission(roleId, arr)
  if (result.code == 200){
    //抽屉关闭
    drawer.value = false
    //提示信息
    ElMessage({type: 'success', 'message': '分配权限成功'})
  } else {
    ElMessage.error(result.message)
  }

}

//职位删除按钮的回调
const deleteRole = async (id: number) => {
  let result: any = await reqRemoveRole(id)
  if (result.code == 200){
    ElMessage({type: 'success', message: '删除成功'})
    getAllRole(allRole.value.length > 1 ? pageNo.value : Math.max(1, pageNo.value - 1))
  } else {
    ElMessage.error(result.message)
  }
}


</script>

<style scoped>

.form{
  display: flex;
  justify-content: space-between;
  align-items: center;
  height: 50px;
}

</style>
