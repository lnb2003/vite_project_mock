export interface ResponseData{
  code: number,
  message: string,
  ok: boolean
}

//定义SKU对象的ts类型
export interface Attr{
  id?: number | string,
  attrId: number | string,//平台属性的ID
  valueId: number | string,//属性值的ID
  valueName?: string
}
//销售属性
export interface SaleAttr{
  id?: number | string,
  saleAttrId: number | string,//属性ID
  saleAttrValueId: number | string,//属性值的ID
  saleAttrValueName?: string
}

export interface SkuData{
  category3Id?: number | string,//三级分类的ID
  spuId?: number | string,//已有的SPU的ID
  tmId?: number | string,//SPU品牌的ID
  skuName?: string,//sku名字
  price?: number | string,//sku价格
  weight?: number | string,//sku重量
  skuDesc?: string,//sku描述
  skuAttrValueList?: Attr[],
  skuSaleAttrValueList?: SaleAttr[],
  skuDefaultImg?: string,//sku图片地址
  isSale?: number,//控制商品的上架|下架状态
  id?: number//SKU的ID
}

//获取SKU接口返回的数据ts类型
export interface SkuResponseData extends ResponseData{
  data: {
    records: SkuData[],
    total: number,
    size: number,
    current: number,
    orders: [],
    optimizeCountSql: boolean,
    hitCount: boolean,
    countId: null,
    maxLimit: null,
    searchCount: boolean,
    pages: number
  }
}

//获取商品详情接口返回的数据ts类型
export interface SkuInfoData extends ResponseData{
  data: SkuData
}