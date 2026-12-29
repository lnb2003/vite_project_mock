<template>
  <el-card>
    <el-table border style="margin: 10px 0px;" :data="skuArr">
      <el-table-column label="序号" type="index" align="center" width="80px"></el-table-column>
      <el-table-column label="名称" show-overflow-tooltip width="150px" prop="skuName"></el-table-column>
      <el-table-column label="描述" show-overflow-tooltip width="150px" prop="skuDesc"></el-table-column>
      <el-table-column label="图片" width="150px">
        <template #="{row}">
          <img :src="row.skuDefaultImg" alt="" width="100px" height="100px">
        </template>
      </el-table-column>
      <el-table-column label="重量" width="150px" prop="weight"></el-table-column>
      <el-table-column label="价格" width="150px" prop="price"></el-table-column>
      <el-table-column label="操作" width="250px" fixed="right">
        <template #="{row}">
          <el-button v-if="canWrite" @click="updateSale(row)" type="primary" size="small" :icon="row.isSale === 1 ? 'Bottom' : 'Top'" :title="row.isSale === 1 ? '下架' : '上架'"></el-button>
          <el-button v-if="canWrite && demoMode" @click="updateSku(row)" type="primary" size="small" icon="Edit" title="编辑SKU"></el-button>
          <el-button @click="findSku(row)" type="primary" size="small" icon="InfoFilled" title="查看详情"></el-button>
          <el-popconfirm v-if="canWrite" :title="`你确定要删除${row.skuName}吗？`" :width="200" @confirm="removeSku(row.id)">
            <template #reference>
              <el-button type="primary" size="small" icon="Delete" title="删除SKU"></el-button>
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
      @current-change="getHasSku"
      @size-change="handler"
    />
    <el-dialog v-model="editOpen" title="编辑SKU">
      <el-form v-if="editSku" label-width="90px">
        <el-form-item label="名称"><el-input v-model="editSku.skuName" /></el-form-item>
        <el-form-item label="价格"><el-input v-model="editSku.price" type="number" /></el-form-item>
        <el-form-item label="重量"><el-input v-model="editSku.weight" type="number" /></el-form-item>
        <el-form-item label="描述"><el-input v-model="editSku.skuDesc" type="textarea" /></el-form-item>
      </el-form>
      <template #footer>
        <el-button @click="editOpen = false">取消</el-button>
        <el-button type="primary" @click="saveSku">保存</el-button>
      </template>
    </el-dialog>
    <el-drawer v-model="drawer">
      <template #header>
        <h4>查看商品的详情</h4>
      </template>
      <template #default>
        <el-row style="margin: 10xp 0px">
          <el-col span="6">名称</el-col>
          <el-col span="18">{{ skuInfo.skuName }}</el-col>
        </el-row>
        <el-row style="margin: 10xp 0px">
          <el-col span="6">描述</el-col>
          <el-col span="18">{{ skuInfo.skuDesc }}</el-col>
        </el-row>
        <el-row style="margin: 10xp 0px">
          <el-col span="6">价格</el-col>
          <el-col span="18">{{ skuInfo.price }}</el-col>
        </el-row>
        <el-row style="margin: 10xp 0px">
          <el-col span="6">平台属性</el-col>
          <el-col span="18">
            <el-tag v-for="item in skuInfo.skuAttrValueList" :key="item.id" style="margin: 5px">{{ item.valueName }}</el-tag>
          </el-col>
        </el-row>
        <el-row style="margin: 10xp 0px">
          <el-col span="6">销售属性</el-col>
          <el-col span="18">
            <el-tag v-for="item in skuInfo.skuSaleAttrValueList" :key="item.id" style="margin: 5px">{{ item.saleAttrValueName }}</el-tag>
          </el-col>
        </el-row>
        <!-- 轮播图 --> 
         <el-row style="margin: 10px 0px">
          <el-col span="6">商品图片</el-col>
          <el-col span="18">
            <el-carousel :interval="4000" type="card" height="200px">
              <el-carousel-item v-for="item in skuInfo.skuImageList" :key="item.id">
                <img :src="item.imgUrl" alt="" style="width: 100%; height: 100%;">
              </el-carousel-item>
            </el-carousel>
          </el-col>
         </el-row>
      </template>
    </el-drawer>
  </el-card>
</template>

<script setup lang="ts">
import { computed, ref, onMounted } from 'vue'
//引入请求接口
import { reqSkuList, reqCancelSale, reqSaleSku, reqSkuInfo, reqRemoveSku, reqUpdateSku } from '@/api/product/sku'
//引入接口返回的数据类型
import type { SkuResponseData, SkuData, SkuInfoData } from '@/api/product/sku/type'
import { ElMessage } from 'element-plus'
import { demoMode } from '@/api/config'
import useUserStore from '@/store/modules/user'

const userStore = useUserStore()
const canWrite = computed(() => !demoMode || userStore.buttons.includes('demo:write:Sku'))
const editOpen = ref(false)
const editSku = ref<SkuData>()


//分页器当前页码
let pageNo = ref<number>(1)
//每一页展示几条数据
let pageSize = ref<number>(10)
//存储分页器中数据总数量
let total = ref<number>(0)
//存储返回的当前页的SKU数据
let skuArr = ref<SkuData[]>([])
//控制抽屉组件显示与隐藏
let drawer = ref<boolean>(false)
//存储当前抽屉组件展示的SKU详情数据
let skuInfo = ref<any>({})

//组件挂载完毕
onMounted(() => {
  getHasSku()
})
const getHasSku = async(pager=1) => {
  //默认分页器的页码
  pageNo.value = pager
  let result: SkuResponseData = await reqSkuList(pageNo.value, pageSize.value)
  if (result.code == 200){
    total.value = result.data.total
    skuArr.value = result.data.records
  }
}
//分页器下拉菜单发生变化时触发的回调
const handler = async () => {
  getHasSku()
}
//切换商品上架状态按钮的回调
const updateSale = async (row: SkuData) => {
  if (!row.id) return
  const isOnSale = row.isSale === 1
  const result = await (isOnSale ? reqCancelSale(row.id) : reqSaleSku(row.id))
  if (result.code !== 200) return ElMessage.error(result.message)
  ElMessage.success(isOnSale ? '下架成功' : '上架成功')
  await getHasSku(pageNo.value)
}
//更新已有的SKU
const updateSku = (row: SkuData) => {
  editSku.value = { ...row }
  editOpen.value = true
}
const saveSku = async () => {
  if (!editSku.value) return
  const result = await reqUpdateSku(editSku.value)
  if (result.code !== 200) return ElMessage.error(result.message)
  ElMessage.success('修改成功')
  editOpen.value = false
  await getHasSku(pageNo.value)
}
//查看商品详情按钮的回调
const findSku = async (row: SkuData) => {
  //显示抽屉组件
  //发请求获取该SKU的详情
  let result: SkuInfoData = await reqSkuInfo((row.id as number))
  //存储到已有的SKU对象身上
  if (result.code === 200) {
    skuInfo.value = result.data
    drawer.value = true
  } else {
    ElMessage.error(result.message)
  }
}
//删除气泡确认框确定按钮的回调
const removeSku = async (id: number) => {
  //删除某一个已有商品的请求
  let result: any = await reqRemoveSku(id)
  if (result.code == 200){
    //提示信息
    ElMessage({type: 'success', message: '删除成功'})
    //获取已有全部商品
    getHasSku(skuArr.value.length > 1 ? pageNo.value : Math.max(1, pageNo.value - 1))
  }else{
    //删除失败
    ElMessage({type: 'error', message: result.message || '删除失败'})
  }
}


</script>

<style scoped>
/* 轮播图中自带的样式 */
.el-carousel__item h3 {
  color: #475669;
  opacity: 0.75;
  line-height: 200px;
  margin: 0;
  text-align: center;
}
.el-carousel__item:nth-child(2n) {
  background-color: #99a9bf;
}
.el-carousel__item:nth-child(2n + 1) {
  background-color: #d3dce6;
}




</style>
