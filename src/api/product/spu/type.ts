//服务器全部接口返回的数据类型
export interface DataResponse{
  code: number,
  message: string,
  ok: boolean
}

//SPU数据的ts类型
export interface SpuData{
  id?: number,
  spuName: string,
  description: string,
  category3Id: number | string,
  tmId: number | string,
  spuSaleAttrList: null | SaleAttr[],
  spuImageList: null | spuImage[]
}

//数组：元素都是已有SPU数据类型
export type Records = SpuData[]

//定义获取已有的SPU数据类型
export interface HasSpuResponseData extends DataResponse{
  data: {
    records: Records,
    total: number,
    size: number,
    current: number,
    searchCount: boolean,
    pages: number
  }
}

//定义所有品牌数据的TS类型
export interface TradeMark{
  id: number,
  tmName: string,
  logoUrl: string
}

//品牌接口返回的数据ts类型
export interface AllTradeMark extends DataResponse{
  data: TradeMark[]
}

//商品图片的ts类型
export interface spuImage{
  id?: number,
  imgName: string,
  imgUrl: string,
  createTime?: string,
  updateTime?: string,
  spuId?: number
}

//服务器返回已有的SPU照片墙数据类型
export interface SpuHasImg extends DataResponse{
  data: spuImage[]
}

//已有的销售属性值对象ts类型
export interface SaleAttrValue{
  id?: number,
  createTime?: string,
  updateTime?: string,
  spuId?: number,
  baseSaleAttrId: number,
  saleAttrValueName: string,
  saleAttrName?: string,
  isChecked?: null
}

//存储已有的销售属性值数组类型
export type SpuSaleAttrValueList = SaleAttrValue[]

//销售属性对象类型
export interface SaleAttr{
  id?: number,
  createTime?: string,
  updateTime?: string,
  spuId?: number,
  baseSaleAttrId: number,
  saleAttrName: string,
  spuSaleAttrValueList: SpuSaleAttrValueList,
  flag?: boolean,
  saleAttrValue?: string
}

//SPU已有的销售属性接口返回数据的ts类型
export interface SaleAtrrResponseData extends DataResponse{
  data: SaleAttr[]
}

//已有的全部SPU的全部返回数据ts类型
export interface HasSaleAttr{
  id: number,
  name: string
}

//全部SPU已有的销售属性接口返回数据的ts类型
export interface HasSaleAttrResponseData extends DataResponse{
  data: HasSaleAttr[]
}

//平台属性
export interface Attr{
  attrId: number | string,//平台属性的ID
  valueId: number | string,//属性值的ID
}

//销售属性
export interface SkuSaleAttr{
  saleAttrId: number | string,//属性ID
  saleAttrValueId: number | string,//属性值的ID
}

export interface SkuData{
  category3Id: number | string,//三级分类的ID
  spuId: number | string,//已有的SPU的ID
  tmId: number | string,//SPU品牌的ID
  skuName: string,//sku名字
  price: number | string,//sku价格
  weight: number | string,//sku重量
  skuDesc: string,//sku描述
  skuAttrValueList?: Attr[],
  skuSaleAttrValueList?: SkuSaleAttr[],
  skuDefaultImg: string//sku图片地址
}

//获取SKU数据接口的ts类型
export interface SkuInfoData extends DataResponse{
  data: SkuData[]
}
