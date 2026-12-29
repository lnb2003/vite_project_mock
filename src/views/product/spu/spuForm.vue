<template>
  <div>
    <el-form label-width='100px'>
      <el-form-item label="SPU名称">
        <el-input placeholder="请你输入SPU名称" v-model="SpuParams.spuName"></el-input>
      </el-form-item>
      <el-form-item label="SPU品牌">
        <el-select v-model="SpuParams.tmId">
          <el-option v-for="(item) in AllTradeMark" :key="item.id" :label="item.tmName" :value="item.id"></el-option>
        </el-select>
      </el-form-item>
      <el-form-item label="SPU描述">
        <el-input type="textarea" placeholder="请你输入SPU描述" v-model="SpuParams.description"></el-input>
      </el-form-item>
      <el-form-item label="SPU图片">
        <!-- v-model:fileList->展示默认图片 -->
        <!-- action:上传图片的默认接口地址 -->
        <!-- list-type:文件列表的类型 -->
        <el-upload
          v-model:file-list="imgList"
          :action="uploadUrl"
          :headers="{ token: userStore.token ?? '' }"
          accept="image/png,image/jpeg,image/gif,image/webp"
          list-type="picture-card"
          :on-preview="handlePictureCardPreview"
          :on-error="showUploadError"
        >
          <el-icon><Plus /></el-icon>
        </el-upload>
        <el-dialog v-model="dialogVisible">
          <img w-full :src="dialogImageUrl" alt="Preview Image" style="width: 100%; height: 100%;" />
        </el-dialog>
      </el-form-item>
      <el-form-item label="SPU销售属性">
        <!-- 展示销售属性的下拉菜单 -->
        <el-select placeholder="请选择销售属性" v-model="selectedSaleAttrId">
          <el-option v-for="item in unSelectSaleAttr" :key="item.id" :label="item.name" :value="item.id"></el-option>
        </el-select>
        <el-button style="margin-left: 10px" type="primary" size="small" icon="Plus" :disabled="!selectedSaleAttrId" @click="addSaleAttr">添加属性</el-button>
      </el-form-item>
      <el-form-item>
        <!-- table展示销售属性和属性值的地方 -->
        <el-table border style="margin: 10px 0px" :data="saleAttr">
          <el-table-column type="index" label="序号" align="center" width="80px"></el-table-column>
          <el-table-column label="属性名" width="100px" prop="saleAttrName"></el-table-column>
          <el-table-column label="属性值">
            <template #default="{ row }">
              <el-tag style="margin: 0px 5px" @close="row.spuSaleAttrValueList.splice(index, 1)" v-for="(item, index) in row.spuSaleAttrValueList" :key="item.saleAttrValueName" closable>
                {{ item.saleAttrValueName }}
              </el-tag>
              <el-input v-if="row.flag" v-model="row.saleAttrValue" placeholder="请输入你的属性值" size="small" @blur="toLook(row)" @keydown.enter.prevent="toLook(row)"></el-input>
              <el-button @click="toEdit(row)" v-else type="primary" size="small" icon="Plus" title="添加销售属性值"></el-button>
            </template>
          </el-table-column>
          <el-table-column label="操作" width="100px">
            <template #default="{ $index }">
              <el-button  @click="saleAttr.splice($index, 1)" type="primary" size="small" icon="Delete"></el-button>
            </template>
          </el-table-column>
        </el-table>
      </el-form-item>
      <el-form-item>
        <el-button @click="save" :disabled="saleAttr.length>0?false:true" type="primary" size="default">保存</el-button>
        <el-button type="primary" size="default" @click="cancel">取消</el-button>
      </el-form-item>
    </el-form>
  </div>
</template>

<script setup lang="ts">
import type { SaleAttrValue, SpuData } from '@/api/product/spu/type'
import { reqAllTradeMark, reqImageList, reqSpuHasSaleAttr, reqAllSaleAttr, reqAddOrUpdateSpu } from '@/api/product/spu/index'
import type { AllTradeMark, SpuHasImg, SaleAtrrResponseData, HasSaleAttrResponseData, TradeMark, SaleAttr, HasSaleAttr} from '@/api/product/spu/type'
import {ref, computed} from 'vue'
import { ElMessage } from 'element-plus';
import { uploadUrl } from '@/api/config'
import useUserStore from '@/store/modules/user'

const userStore = useUserStore()
const showUploadError = () => ElMessage.error('图片上传失败，演示图片限 512 KB')

let $emit = defineEmits(['changeScene'])
//点击取消按钮：通知父组件切换场景为1，展示已有的SPU数据
const cancel = () => {
  //取消就停留在当前页面
  $emit('changeScene', {flag: 0, params: 'update'})
}

//存储已有的SPU这些数据
let AllTradeMark = ref<TradeMark[]>([])
//商品图片
let imgList = ref<any[]>([])
//已有的SPU销售属性
let saleAttr = ref<SaleAttr[]>([])
//全部的销售属性
let allSaleAttr = ref<HasSaleAttr[]>([])
//存储已有的spu对象
let SpuParams = ref<SpuData>({
  category3Id: '',//收集三级分类下的ID
  spuName: '',//SPU的名字
  description: '',//SPU的描述
  tmId: '',//品牌的ID
  spuImageList: [],
  spuSaleAttrList: []
})
//控制对话框的显示与隐藏效果
let dialogVisible = ref<boolean>(false)
//存储预览图片的地址
let dialogImageUrl = ref<string>('')
//将来收集还未选择的销售属性的ID与属性值的名字
const selectedSaleAttrId = ref<number>()

//子组件书写一个方法
const initHasSpuData = async (spu: SpuData) => {
  //存储已有的SPU对象，将来在模板中展示
  SpuParams.value = { ...spu }
  selectedSaleAttrId.value = undefined
  //spu即为父组件传递过来的已有的SPU对象（不完整）
  //获取全部的品牌的数据
  let result: AllTradeMark = await reqAllTradeMark()
  //获取某一个品牌旗下全部售卖商品的图片
  let result1: SpuHasImg = await reqImageList(spu.id as number)
  //获取已有的SPU销售属性的数据
  let result2:SaleAtrrResponseData  = await reqSpuHasSaleAttr(spu.id as number)
  //获取整个项目全部SPU的销售属性
  let result3:HasSaleAttrResponseData  = await reqAllSaleAttr()

  //存储全部的品牌数据
  AllTradeMark.value = result.data
  //SPU对应商品图片
  imgList.value = result1.data.map(item => {
    return {
      name: item.imgName,
      url: item.imgUrl
    }
  })
  //SPU已有的销售属性
  saleAttr.value = result2.data
  //全部SPU销售属性
  allSaleAttr.value = result3.data
}

//照片墙点击预览按钮的时候触发的钩子
const handlePictureCardPreview = (file:any) => {
  //使对话框显示
  dialogVisible.value = true
  //对话框中携带上需要展示的图片的url
  dialogImageUrl.value = file.url
}

//添加销售属性按钮的回调
const addSaleAttr = () => {
  const selected = allSaleAttr.value.find((item) => item.id === selectedSaleAttrId.value)
  if (!selected) return
  //准备一个新的销售属性对象，将来带给服务器
  let newSaleAttr: SaleAttr = {
    baseSaleAttrId: selected.id,
    saleAttrName: selected.name,
    spuSaleAttrValueList: []
  }
  //追加到数组当中
  saleAttr.value.push(newSaleAttr)
  //清空收集的数据
  selectedSaleAttrId.value = undefined
}

//添加属性值按钮的回调
const toEdit = (row: SaleAttr) => {
  //点击按钮的时候让input组件显示
  row.flag = true
  row.saleAttrValue = ''
}

//表单元素失去焦点的事件回调
const toLook = (row: SaleAttr) => {
  if (!row.flag) return true
  //整理收集的属性的ID与属性值的名字
  const { baseSaleAttrId } = row
  const saleAttrValue = row.saleAttrValue?.trim() ?? ''
  //整理成服务器需要的属性值的形式
  let newSaleAttrValue: SaleAttrValue= {
    baseSaleAttrId: baseSaleAttrId,
    saleAttrValueName: saleAttrValue
  }
  //非法情况的判断
  if (!saleAttrValue){
    ElMessage({
      type: 'error',
      message: '属性值不能为空'
    })
    return false
  }
  //判断属性值是否在数组中存在
  let repeat = row.spuSaleAttrValueList.find((item) => {
    return item.saleAttrValueName == saleAttrValue
  })
  if (repeat){
    ElMessage({
      type: 'error',
      message: '属性值重复'
    })
    return false
  }
  //追加新的属性
  row.spuSaleAttrValueList.push(newSaleAttrValue)
  //切换为查看模式
  row.flag = false
  return true
}

//计算当前SPU还未拥有的销售属性
let unSelectSaleAttr = computed( () => {
  //全部销售属性：颜色、版本、尺码
  //已有的销售属性：颜色、版本
  let unSelectArr = allSaleAttr.value.filter(item => {
    return saleAttr.value.every(item1 => {
      return item1.saleAttrName != item.name
    })
  })
  return unSelectArr
})

//保存按钮的回调
const save = async () => {
  if (saleAttr.value.some((item) => item.flag && !toLook(item))) return
  if (!SpuParams.value.spuName.trim() || !SpuParams.value.tmId || saleAttr.value.some((item) => !item.spuSaleAttrValueList.length)) {
    ElMessage.warning('请填写名称和品牌，并为每项销售属性添加属性值')
    return
  }
  if (imgList.value.some((item) => item.status === 'uploading' || item.status === 'ready')) {
    ElMessage.warning('请等待图片上传完成')
    return
  }
  //整理参数
  //1.照片墙的数据
  SpuParams.value.spuImageList = imgList.value.map((item) => {
    return {
      imgName: item.name,
      imgUrl: item.response?.data ?? item.url
    }
  })
  //2.整理销售属性的数据
  SpuParams.value.spuSaleAttrList = saleAttr.value
  let result: any = await reqAddOrUpdateSpu(SpuParams.value)
  if (result.code == 200){
    ElMessage({
      type: 'success',
      message: SpuParams.value.id?'更新成功':'添加成功'
    })
    //通知父组件切换场景为0
    $emit('changeScene', {flag: 0, params: SpuParams.value.id?'update':'add'})
  }else{
    ElMessage({
      type: 'error',
      message: result.message || (SpuParams.value.id ? '更新失败' : '添加失败')
    })
  }
  //发请求：添加SPU|更新已有的SPU
  //成功
  //失败
}

//添加一个新的SPU初始化请求方法
const initAddSpu = async (c3Id: number|string) => {
  //清空数据
  SpuParams.value = {
    category3Id: c3Id,
    spuName: '',
    description: '',
    tmId: '',
    spuImageList: [],
    spuSaleAttrList: [],
  }
  //清空照片墙
  imgList.value = []
  //清空销售属性
  saleAttr.value = []
  selectedSaleAttrId.value = undefined
  //获取全部品牌的数据
  let result: AllTradeMark = await reqAllTradeMark()
  let result1:HasSaleAttrResponseData  = await reqAllSaleAttr()
  //存储数据
  AllTradeMark.value = result.data
  allSaleAttr.value = result1.data
}


// 对外暴露
defineExpose({initHasSpuData, initAddSpu})



</script>

<style scoped>

</style>
