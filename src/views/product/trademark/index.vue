<template>
  <div>
    <el-card class="box-card">
      <!-- 卡片顶部添加品牌按钮 -->
      <el-button v-if="canWrite" type="primary" size="default" icon="Plus" @click="addTrademark">添加品牌</el-button>
      <!-- 表格组件：用于展示已有的平台数据 -->
      <el-table style="margin: 10px 0px" border :data="trademarkArr">
        <el-table-column label="序号" width="80px" align="center" type="index"></el-table-column>
        <!-- table-column默认展示数据使用的是div -->
        <el-table-column label="品牌名称" align="center" prop="tmName"></el-table-column>
        <el-table-column label="品牌LOGO" align="center">
          <template #="{ row }">
            <img :src="row.logoUrl" alt="" style="width: 100px;height: 100px;">
          </template>
        </el-table-column>
        <el-table-column v-if="canWrite" label="品牌操作" align="center">
          <template #default="{ row }">
            <el-button type="primary" size="small" icon="Edit" @click="updateTrademark(row)">编辑</el-button>
            <el-popconfirm :title="`你确定要删除${row.tmName}吗？`" :width="250" @confirm="removeTradeMark(row.id)">
              <template #reference>
                <el-button type="primary" size="small" icon="Delete">删除</el-button>
              </template>
            </el-popconfirm>
          </template>
        </el-table-column>
      </el-table>
      <el-pagination
      @size-change="sizeChange"
      @current-change="changePageNo"
      v-model:current-page="pageNo"
      v-model:page-size="limit"
      :page-sizes="[3, 5, 7, 9]"
      :background="true"
      layout="prev, pager, next, jumper, ->, sizes, total"
      :total="total" />
    </el-card>
    <!-- 对话框组件:在添加品牌与修改已有品牌的业务时候使用结构 -->
    <!-- 
    v-model属性用于控制对话框的显示与隐藏
    title设置对话框左上角的标题
    -->
    <el-dialog v-model="dialogFormVisible" :title="trademarkParas.id?'修改品牌':'添加品牌'">
      <el-form style="width: 80%" :model="trademarkParas" :rules="rules" ref="formRef">
        <el-form-item label="品牌名称" label-width="80px" prop="tmName">
          <el-input placeholder="请您输入品牌名称" v-model="trademarkParas.tmName"></el-input>
        </el-form-item>
        <el-form-item label="品牌LOGO" label-width="80px" prop="logoUrl">
          <el-upload
            class="avatar-uploader"
            :action="uploadUrl"
            :headers="{ token: userStore.token ?? '' }"
            :show-file-list="false"
            :on-success="handleAvatarSuccess"
            :before-upload="beforeAvatarUpload"
            :on-error="showUploadError"
          >
            <img v-if="trademarkParas.logoUrl" :src="trademarkParas.logoUrl" class="avatar" @load="handleImageLoad" @error="handleImageError" />
            <el-icon v-else class="avatar-uploader-icon"><Plus /></el-icon>
          </el-upload>
        </el-form-item>
      </el-form>
      <!-- 具名插槽footer -->
      <template #footer>
        <el-button type="primary" size="dedefault" @click="cancel">取消</el-button>
        <el-button type="primary" size="dedefault" @click="confirm">确定</el-button>
      </template>

    </el-dialog>
  </div>
</template>

<script setup lang="ts">
//引入类型
import { ElMessage, type UploadProps } from 'element-plus'
//引入组合式API函数ref
import {computed, reactive, ref, onMounted, nextTick} from 'vue'
import { reqHasTrademark, reqAddOrUpdateTrademark, reqDeleteTrademark} from '@/api/product/trademark'
import type { Records, TradeMarkResponseData, TradeMark} from '@/api/product/trademark/type'
import { demoMode, uploadUrl } from '@/api/config'
import useUserStore from '@/store/modules/user'

const userStore = useUserStore()
const canWrite = computed(() => !demoMode || userStore.buttons.includes('demo:write:Trademark'))
const showUploadError = () => ElMessage.error('品牌图片上传失败')

//当前页码
let pageNo = ref<number>(1)
//每一页展示多少条数据
let limit = ref<number>(3)
//存储已有品牌的总个数
let total = ref<number>(0)
//存储已有品牌的数据
let trademarkArr = ref<Records>([])
//控制对话框是隐藏还是显示(点击添加品牌或者修改品牌按钮才让对话框显示)
let dialogFormVisible = ref<boolean>(false)
//定义收集新增品牌
let trademarkParas = reactive<TradeMark>({
  tmName: '',
  logoUrl: ''
})
//获取el-form组件实例
let formRef = ref()

//获取已有品牌的接口封装成一个函数 每次需要发送请求就调用一次这个函数
const getHasTrademark = async(pager=1) => {
  //当没有传递参数的时候,默认将当前页面改成1
  pageNo.value = pager
  let result: TradeMarkResponseData = await reqHasTrademark(pageNo.value, limit.value)
  if (result.code == 200){
    //存储已有品牌的总个数
    total.value = result.data.total
    trademarkArr.value = result.data.records
  }
}
//组件挂载完毕的钩子---发送一次请求 获取第一页,一页三个品牌的数据
onMounted(() => {
  getHasTrademark()
})
//页码发生变化时发生的回调函数
//对于当前页码发生变化自定义事件,组件pagination父组件回传了数据(当前的页码)
const changePageNo = () => {
  //当前页码发生变化的时候再次发送请求获取对应的已有品牌数据展示，需要传递当前页码，不然getHasTrademark始终使用的是默认值pager=1
  getHasTrademark(pageNo.value)
}
//当下拉菜单发生变化的回调函数
//这个自定义事件,分页器组件会将下拉菜单选中数据返回
const sizeChange = () => {
  getHasTrademark()
}

//修改品牌按钮的回调
//row：row即为当前已有的品牌
const updateTrademark = (row: TradeMark) => {
  //将上次校验结果清空
  nextTick(() => {
    formRef.value.clearValidate('tmName')
    formRef.value?.clearValidate('logoUrl')
  })
  // 让对话框显示
  dialogFormVisible.value = true
  //收集已有品牌的id
  trademarkParas.id = row.id
  //展示已有品牌的数据
  trademarkParas.tmName = row.tmName
  trademarkParas.logoUrl = row.logoUrl
  //也可以使用ES6语法合并对象
  Object.assign(trademarkParas, row)
}

//添加品牌按钮的回调
const addTrademark = () => {
  //对话框中收集的数据清空
  trademarkParas.tmName = ''
  trademarkParas.logoUrl = ''
  trademarkParas.id = undefined
  // //将上次校验结果清空
  // formRef.value?.clearValidate('tmName')
  // formRef.value?.clearValidate('logoUrl')
  nextTick(() => {
    formRef.value.clearValidate('tmName')
    formRef.value?.clearValidate('logoUrl')
  })
  //让对话框显示
  dialogFormVisible.value = true
}

//对话框底部取消按钮的回调
const cancel = () => {
  //对话框隐藏
  dialogFormVisible.value = false
}

//对话框底部确认按钮的回调
const confirm = async() => {
  //在发请求之前对于整个表单进行校验
  //调用这个方法进行全部表单项校验，如果校验全部通过，在执行后面的语法
  await formRef.value.validate()
  let result: any = await reqAddOrUpdateTrademark(trademarkParas)
  //添加|修改已有品牌
  if (result.code == 200){
    //添加品牌成功
    //关闭对话框
    dialogFormVisible.value = false
    //弹出提示消息
    ElMessage({
      type: 'success',
      message: trademarkParas.id?'修改品牌成功':'添加品牌成功'
    })
    //再次发请求获取已有全部品牌数据
    getHasTrademark(trademarkParas.id?pageNo.value:1)
  }else{
    //添加品牌失败
    ElMessage({
      type: 'error',
      message: trademarkParas.id?'修改品牌失败':'添加品牌成功'
    })
     dialogFormVisible.value = false
  }
}
//上传图片组件->上传图片之前触发的钩子函数
const beforeAvatarUpload: UploadProps['beforeUpload'] = (rawFile) => {
  //图片是在图片上传成功之前触发,上传文件之前可以约束文件类型和大小
  //要求:上传文件的类型必须要是JPG|PNG|GIF
  if (rawFile.type == 'image/png' || rawFile.type == 'image/jpeg' || rawFile.type == 'image/gif'){
    if (rawFile.size <= (demoMode ? 512 * 1024 : 4 * 1024 * 1024)){
      return true
    }else{
      ElMessage({
        type: 'error',
        message: demoMode ? '演示图片不能超过 512 KB' : '上传的文件大小需要小于 4 MB',
      })
      return false
    }
  }else{
    ElMessage({
      type: 'error',
      message: '上传文件的格式需要为PNG|JPG|GIF'
    })
    return false
  }

}
//图片上传成功的钩子
const handleAvatarSuccess: UploadProps['onSuccess'] = (response) => {
  //response即为当前这次上传图片post请求服务器返回的数据
  //收集上传图片的地址,添加一个新的品牌的时候带给服务器
  trademarkParas.logoUrl = response.data
  //图片上传成功，清除掉对应图片校验结果
  formRef.value.clearValidate('logoUrl')
}

//品牌自定义校验规则方法
const validatorTmName = (_rule: unknown, value: string, callBack: (error?: Error) => void) => {
  //当表单元素触发blur时候，会触发此方法
  //自定义校验规则
  if (value.trim().length >= 2){
    callBack()
  }else{
    //校验未通过返回的错误的提示信息
    callBack(new Error('品牌名称位置应该大于等于两位'))
  }
}
//品牌LOGO图片的自定义校验规则方法
const validatorlogoUrl = (_rule: unknown, value: string, callback: (error?: Error) => void) => {
  if (value){
    callback()
  }else{
    callback(new Error('logo的图片必须上传'))
  }
}

//表单校验规则对象
const rules = {
  tmName: [
    //required：这个字段务必校验
    //trigger：代表触发校验规则时机[blur, change]
    {required: true, trigger: 'blur', validator: validatorTmName}
  ],
  logoUrl: [
    {required: true,trigger: 'change', validator: validatorlogoUrl}
  ]
}

//气泡确认框确认按钮的回调
const removeTradeMark = async (id: number) => {
  //点击确定按钮删除已有品牌的请求
  let result = await reqDeleteTrademark(id)
  if (result.code == 200){
    //删除成功提示信息
    ElMessage({
      type: 'success',
      message: '删除品牌成功'
    })
    //再次获取已有品牌的数据
    getHasTrademark(trademarkArr.value.length > 1 ? pageNo.value : Math.max(1, pageNo.value - 1))
  }else{
    ElMessage({
      type: 'error',
      message: result.message || '删除品牌失败'
    })
  }
}


//检查logo上传是否成功的函数回调
const handleImageLoad = () => {
  console.log('图片加载成功')
}

const handleImageError = () => {
  console.log('图片加载失败')
  console.log('图片地址：', trademarkParas.logoUrl)
}





</script>

<style scoped lang="scss">
.avatar-uploader {
  :deep(.el-upload) {
    width: 178px;
    height: 178px;
    border: 1px dashed var(--el-border-color);
    border-radius: 6px;
    cursor: pointer;
    overflow: hidden;
  }

  .avatar {
    width: 100%;
    height: 100%;
    display: block;
    object-fit: cover;
  }
}
</style>
