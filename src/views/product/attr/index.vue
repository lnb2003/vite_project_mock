<template>
  <div>
    <!-- 三级分类全局组件 -->
    <Category :scene="scene"/>
    <el-card margin="10px 0px">
      <div v-show="scene == 0">
        <el-button v-if="canWrite" @click="addAttr" type="primary" size="default" icon="Plus" :disabled="!categoryStore.c3Id" style="width: 150px;">添加平台属性</el-button>
        <el-table border style="margin: 10px 0px" :data="attrArr">
          <el-table-column label="序号" type="index" align="center" width="80px"></el-table-column>
          <el-table-column label="属性名称" width="120px" prop="attrName"></el-table-column>
          <el-table-column label="属性值名称">
            <template #default="{ row }">
              <el-tag style="margin: 5px" v-for="item in row.attrValueList" :key="item.id">{{ item.valueName }}</el-tag>
            </template>
          </el-table-column>
          <el-table-column v-if="canWrite" label="操作" width="120px">
            <!-- row：已有的属性对象 -->
            <template #default="{ row }">
              <!-- 修改已有属性的按钮 -->
              <el-button type="primary" size="default" icon="Edit" @click="updateAttr(row)"></el-button>
              <el-popconfirm :title="`你确定删除${row.attrName}吗？`" :width="200" @confirm="deleteAttr(row.id)">
                <template #reference>
                  <el-button type="primary" size="default" icon="Delete"></el-button>
                </template>
              </el-popconfirm>
            </template>
          </el-table-column>
        </el-table>
      </div>
      <div v-show="scene == 1">
        <!-- 展示添加属性与修改数据的结构 -->
        <el-form :inline="true">
          <el-form-item label="属性名称">
            <el-input placeholder="请您输入属性的名字" v-model="attrParams.attrName"></el-input>
          </el-form-item>
        </el-form>
        <el-button @click="addAttrValue" :disabled="attrParams.attrName?false:true" type="primary" size="default" icon="Plus">添加属性值</el-button>
        <el-button type="primary" size="default" @click="cancel">取消</el-button>
        <el-table border style="margin: 10px 0px" :data="attrParams.attrValueList">
          <el-table-column width="80px" align="center" type="index"></el-table-column>
          <el-table-column label="属性值名称">
            <template #="{ row, $index}">
              <el-input :ref="(vc: unknown) => inputArr[$index] = vc" size="small" v-if="row.flag" @blur="toLook(row, $index)" placeholder="请你输入属性值名称" v-model="row.valueName"></el-input>
              <div @click="toEdit(row, $index)" v-else>{{ row.valueName }}</div>
            </template>
          </el-table-column>
          <el-table-column label="属性值操作">
            <template #default="{ $index }">
              <el-button @click="() => attrParams.attrValueList.splice($index, 1)" type="primary" size="small" icon="Delete">删除</el-button>
            </template>
          </el-table-column>
        </el-table>
        <el-button @click="save" :disabled="attrParams.attrValueList.length>0?false:true" type="primary" size="default">保存</el-button>
        <el-button type="primary" size="default" @click="cancel">取消</el-button>
      </div>
    </el-card>
  </div>
</template>

<script setup lang="ts">
//组合式API函数watch
import {computed, watch, ref, reactive, nextTick, onBeforeUnmount} from 'vue'
//引入获取已有属性和属性值接口
import { reqAttr, reqAddOrUpdateAttr, reqRemoveAttr } from '@/api/product/attr'
//引入数据类型
import type { AttrResponseData, Attr, AttrValue } from '@/api/product/attr/type'

//获取分类的仓库
import useCategoryStore from '@/store/modules/category'
import { ElMessage } from 'element-plus'
import { demoMode } from '@/api/config'
import useUserStore from '@/store/modules/user'
let categoryStore = useCategoryStore()
const userStore = useUserStore()
const canWrite = computed(() => !demoMode || userStore.buttons.includes('demo:write:Attr'))

//存储已有的属性和属性值
let attrArr = ref<Attr[]>([])
//定义card组件内容切换的变量
let scene = ref<number>(0)//scene=0->展示table scene=1->展示添加与属性的结构
//收集新增的属性的数据
let attrParams = reactive<Attr>({
  attrName: '',
  attrValueList: [],
  categoryId: '',
  categoryLevel: ''
})
//准备一个数组：将来存储对应的组件实例el-input
let inputArr = ref<any>([])
//监听仓库三级分类Id的变化
watch(() => categoryStore.c3Id, async () => {
  //清空上一次查询的属性和属性值
  attrArr.value = []
  //保证三级分类得有才能发送请求
  if (!categoryStore.c3Id) {
    attrArr.value = []
    return
  }
  //获取分类的ID
  getAttr()
})
//获取已有的属性和属性值的方法
const getAttr = async () => {
  //获取分类的ID
  const {c1Id, c2Id, c3Id} = categoryStore
  //获取分类下的已有的属性和属性值
  let result: AttrResponseData = await reqAttr(c1Id, c2Id, c3Id)
  if (result.code == 200){
    attrArr.value = result.data
  }
}

//添加属性按钮的回调
const addAttr = () => {
  //每一个点击的时候，先清空数据再收集数据
  Object.assign(attrParams, {
    id: undefined,
    attrName: '',
    categoryId: categoryStore.c3Id,
    attrValueList: [],
    categoryLevel: 3

  })
  //切换为添加与修改属性的结构
  scene.value = 1
}

//更新属性按钮的回调
const updateAttr = (row: Attr) => {
  //切换为添加与修改属性的结构
  scene.value = 1
  //将已有的属性对象赋值给attrParams对象
  Object.assign(attrParams, { ...row, attrValueList: row.attrValueList.map((item) => ({ ...item })) })
}

//取消按钮的回调
const cancel = () => {
  scene.value = 0
}

//添加属性值的回调
const addAttrValue = () => {
  //点击添加属性值按钮的时候，向数组添加一个属性值对象
  attrParams.attrValueList.push({
    valueName: '',
    flag: true,
  })
  //获取最后el-input组件聚焦
  nextTick( () => {
    inputArr.value[attrParams.attrValueList.length-1]?.focus()
  })
}

//保存按钮的回调
const save = async () => {
  //发请求
  let result: any = await reqAddOrUpdateAttr(attrParams)
  //添加属性|修改已有的属性已经成功
  if (result.code == 200){
    //切换场景
    scene.value = 0
    //提示信息
    ElMessage({
      type: 'success',
      message: attrParams.id?'修改成功':'添加成功'
    })
    //重新获取全部已有的属性和属性值
    getAttr()
  }else{
    ElMessage({
      type: 'error',
      message: attrParams.id?'修改失败':'添加失败'
    })
  }
}

//属性值表单元素失去焦点的回调
const toLook = (row:AttrValue, $index:number) => {
  //非法的情况1判断
  if (row.valueName.trim() == ''){
    //把属性值列表中新push的空值删除
    attrParams.attrValueList.splice($index, 1)
    //提示信息
    ElMessage({
      type: 'error',
      message: '属性值不能为空'
    })
    return
  }
  //非法的情况2判断
  const repeat = attrParams.attrValueList.some((item) => item !== row && item.valueName === row.valueName)
  if (repeat) {
    attrParams.attrValueList.splice($index, 1)
    ElMessage.error('属性值不能重复')
    return
  }

  //相应的属性值对象flag：变为false，展示div
  row.flag = false
}

//属性值div点击事件
const toEdit = (row:AttrValue, $index: number) => {
  //相应的属性值对象flag：变为true，展示input
  row.flag = true
  //nextTick:响应式数据发生变化，获取更新的DOM（操作实例）
  nextTick(() => {
    inputArr.value[$index]?.focus()
  })
}

//删除某一个已有属性方法回调
const deleteAttr = async(attrId: number) => {
  //发相应的删除已有的属性的请求
  let result: any = await reqRemoveAttr(attrId)
  //删除成功
  if (result.code == 200){
    ElMessage({
      type: 'success',
      message: '删除成功'
    })
    //重新获取一次已有的属性和属性值
    getAttr()
  }else{
    ElMessage({
      type: 'error',
      message: '删除失败'
    })
  }
}

//路由组件销毁的时候，把仓库分类相关的数据清空
onBeforeUnmount( () => {
  // 清空仓库的分类数据
  categoryStore.$reset()
} )

</script>

<style scoped lang="scss">

</style>
