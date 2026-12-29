<template>
  <div>
    <!-- 三级分类 -->
    <Category :scene="scene"></Category>
    <el-card style="margin: 10px 0px">
      <!-- v-if | v-show都科研实现显示与隐藏 -->
      <div v-show="scene==0">
        <el-button v-if="canWrite" @click="addSpu" type="primary" size="default" icon="Plus" :disabled="!categoryStore.c3Id">添加SPU</el-button>
        <el-table  border :data="records">
          <el-table-column label="序号" type="index" align="center" width="80px"></el-table-column>
          <el-table-column label="SPU名称" prop="spuName"></el-table-column>
          <el-table-column label="SPU描述" prop="description" show-overflow-tooltip="true"></el-table-column>
          <el-table-column label="SPU操作">
            <!-- row：已有的属性对象 -->
            <template #="{row}">
              <el-button v-if="canWrite" @click="addSku(row)" type="primary" size="small" icon="Plus" title="添加SKU"></el-button>
              <el-button v-if="canWrite" @click="updateSpu(row)" type="primary" size="small" icon="Edit" title="修改SPU"></el-button>
              <el-button @click="findSku(row)" type="primary" size="small" icon="View" title="查看SKU列表"></el-button>
              <el-popconfirm v-if="canWrite" :title="`你确定删除${row.spuName}吗？`" :width="200" @confirm="deleteSpu(row)">
                <template #reference>
                  <el-button type="primary" size="small" icon="Delete" title="删除SPU"></el-button>
                </template>
              </el-popconfirm>
            </template>
          </el-table-column>
        </el-table>
        <el-pagination
        v-model:current-page="pageNo"
        v-model:page-size="pageSize"
        :page-sizes="[3, 5, 7, 9]"
        :background="true"
        layout="prev, pager, next, jumper, ->, sizes, total"
        :total="total"
        @current-change="getHasSpu"
        @size-change="changeSize"
        />
      </div>
      <!-- 添加SPU|修改SPU子组件 -->
      <!-- 切换场景绑定自定义事件 -->
      <spuForm ref="spu" v-show="scene==1" @changeScene="changeScene"></spuForm>
      <!-- 添加SKU的子组件 -->
      <skuForm ref="sku" v-show="scene==2" @changeScene="changeScene"></skuForm>
      <!-- dialog对话框：展示已有的SKU数据 -->
      <el-dialog v-model="show" title="SKU列表">
        <el-table border :data="skuArr">
          <el-table-column label="SKU名字" prop="skuName"></el-table-column>
          <el-table-column label="SKU价格" prop="price"></el-table-column>
          <el-table-column label="SKU重量" prop="weight"></el-table-column>
          <el-table-column label="SKU图片">
            <template #="{row}">
              <img :src="row.skuDefaultImg" alt="" style="width: 100px; height: 100px">
            </template>
          </el-table-column>
        </el-table>
      </el-dialog>
    </el-card>
  </div>
</template>

<script setup lang="ts">
import {computed, ref, watch, onBeforeUnmount} from 'vue'
//引入获取SPU数据的方法
import { reqHasSpu, reqSkuList, reqRemoveSpu } from '@/api/product/spu'
//引入卡片中切换的组件
import spuForm from './spuForm.vue'
import skuForm from './skuForm.vue'

//引入数据类型
import type { HasSpuResponseData, Records, SpuData, SkuInfoData, SkuData } from '@/api/product/spu/type'
//引入分类的仓库
import useCategoryStore from '@/store/modules/category'
import { ElMessage } from 'element-plus'
import { demoMode } from '@/api/config'
import useUserStore from '@/store/modules/user'
let categoryStore = useCategoryStore()
const userStore = useUserStore()
const canWrite = computed(() => !demoMode || userStore.buttons.includes('demo:write:Spu'))

//场景的数据
let scene = ref<number>(0) //0：显示已有的SPU 1：添加或者修改已有的SPU 2：添加SKU
//分页器默认页码
let pageNo = ref<number>(1)
//每一页展示数据的数量
let pageSize = ref<number>(3)
//数组用来存储当前三级分类ID下的SPU数据
let records = ref<Records>([])
//存储已有的SPU总个数
let total = ref<number>(0)
//存储子组件
let spu = ref<any>()
let sku = ref<any>()
//存储SKU数据
let skuArr = ref<SkuData[]>([])
//控制对话框的显示与隐藏
let show = ref<boolean>(false)

//监听三级分类ID的变化
watch(() => categoryStore.c3Id, () => {
  //三级分类发生变化而且务必需要保证三级分类ID存在
  if (!categoryStore.c3Id) {
    records.value = []
    total.value = 0
    return
  }
  //发送请求
  getHasSpu()
})
//此方法执行可以获取某三级分类下当前页的SPU
const getHasSpu = async(pager=1) => {
  pageNo.value = pager
  let result:HasSpuResponseData = await reqHasSpu(pageNo.value, pageSize.value, categoryStore.c3Id)
  if (result.code == 200){
    records.value = result.data.records
    total.value = result.data.total
  }
}
//分页器下拉菜单发生变化的时候触发
const changeSize = () => {
  getHasSpu()
}
//添加SPU按钮的回调
const addSpu = () => {
  //切换场景1：添加与修改已有SPU结构->SpuForm
  scene.value = 1
  //点击添加SPU按钮，调用子组件的方法初始化数据
  spu.value.initAddSpu(categoryStore.c3Id)
}
//修改已有的SPU的按钮的回调
const updateSpu = (row: SpuData) => {
  //切换场景1：添加与修改已有SPU结构->SpuForm
  scene.value = 1
  //调用子组件实例的方法获取完整的已有的SPU的数据
  spu.value.initHasSpuData(row)
}

//子组件SpuForm绑定自定义事件：目前是让子组件通知父组件切换场景0
const changeScene = (obj: any) => {
  //子组件SpuForm点击取消变为场景0，展示已有的SPU
  scene.value = obj.flag
  if (obj.params == 'update'){
    //更新留在当前页
    getHasSpu(pageNo.value)
  }else{
    //添加留在第一页
    getHasSpu()
  }
}

//添加SKU按钮的回调
const addSku = (row: SpuData) => {
  //点击添加SKU按钮，切换场景为2
  scene.value = 2
  //调用子组件的方法初始化添加SKU的数据
  sku.value.initSkuData(categoryStore.c1Id, categoryStore.c2Id, row)
}

//查看SKU列表按钮的回调
const findSku = async (row: SpuData) => {
  // 发送请求获取SKU数据列表
  let result: SkuInfoData = await reqSkuList((row.id as number))
  if (result.code == 200){
    skuArr.value = result.data
    //让对话框显示
    show.value = true
  }
}

//删除SPU起泡确认框按钮的回调
const deleteSpu = async (row: SpuData) => {
  const result = await reqRemoveSpu(row.id as number)
  if (result.code == 200){
    ElMessage({
      type: 'success',
      message: '删除成功'
    })
    getHasSpu(records.value.length > 1 ? pageNo.value : Math.max(1, pageNo.value - 1))
  }else{
    ElMessage({
      type: 'error',
      message: result.message || '删除失败'
    })
  }
}

//路由组件销毁前，清空仓库关于分类的数据
onBeforeUnmount(() => {
  categoryStore.$reset()
})

</script>

<style scoped>

</style>
