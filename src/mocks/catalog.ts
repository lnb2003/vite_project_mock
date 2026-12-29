import type { Attr } from '@/api/product/attr/type'
import type { SpuData, TradeMark } from '@/api/product/spu/type'
import type { SkuData } from '@/api/product/sku/type'
import { categories, saleTypes, type DemoData, type DemoSpu } from './data'
import {
  cleanText,
  findRecord,
  objectBody,
  paginate,
  requireDemo,
  route,
} from './routes'

const product = '/product'
const brand = `${product}/baseTrademark`
const groups = categories.flatMap((category) => category.children)
const leaves = groups.flatMap((group) => group.children)
const categoryAccess = ['Attr', 'Spu']
const write = (page: string) => ({ access: `demo:write:${page}` })

export function saveBrand(data: DemoData, body: unknown, isUpdate: boolean) {
  const input = objectBody<TradeMark>(body)
  const tmName = cleanText(input.tmName)
  const logoUrl = cleanText(input.logoUrl)
  requireDemo(tmName && logoUrl, '请填写品牌名称和品牌图片')
  const old = isUpdate ? findRecord(data.brands, input.id, '品牌') : undefined
  requireDemo(
    !data.brands.some((item) => item.tmName === tmName && item.id !== old?.id),
    '品牌名称已存在',
  )
  const record = { id: old?.id ?? data.nextId++, tmName, logoUrl }
  if (old) Object.assign(old, record)
  else data.brands.unshift(record)
  return record
}

function saveSpu(data: DemoData, body: unknown, isUpdate: boolean) {
  const input = objectBody<SpuData>(body)
  const category3Id = Number(input.category3Id)
  const tmId = Number(input.tmId)
  const spuName = cleanText(input.spuName)
  requireDemo(spuName, '请填写 SPU 名称')
  findRecord(leaves, category3Id, '三级分类')
  findRecord(data.brands, tmId, '品牌')
  const old = isUpdate ? findRecord(data.spus, input.id, 'SPU') : undefined
  const id = old?.id ?? data.nextId++
  const record: DemoSpu = {
    id,
    spuName,
    category3Id,
    tmId,
    description: cleanText(input.description),
    spuImageList: (input.spuImageList ?? []).map((image) => ({
      id: image.id ?? data.nextId++,
      spuId: id,
      imgName: image.imgName,
      imgUrl: image.imgUrl,
    })),
    spuSaleAttrList: (input.spuSaleAttrList ?? []).map((attr) => ({
      id: attr.id ?? data.nextId++,
      spuId: id,
      baseSaleAttrId: Number(attr.baseSaleAttrId),
      saleAttrName: attr.saleAttrName,
      spuSaleAttrValueList: attr.spuSaleAttrValueList.map((value) => ({
        id: value.id ?? data.nextId++,
        spuId: id,
        baseSaleAttrId: Number(attr.baseSaleAttrId),
        saleAttrName: attr.saleAttrName,
        saleAttrValueName: value.saleAttrValueName,
      })),
    })),
  }
  if (old) {
    Object.assign(old, record)
    for (const sku of data.skus.filter((item) => item.spuId === id)) {
      sku.tmId = tmId
      sku.category3Id = category3Id
    }
  } else {
    data.spus.unshift(record)
  }
  return record
}

function saveSku(data: DemoData, body: unknown, isUpdate: boolean) {
  const input = objectBody<SkuData>(body)
  const old = isUpdate ? findRecord(data.skus, input.id, 'SKU') : undefined
  const spu = findRecord(data.spus, old?.spuId ?? input.spuId, 'SPU')
  const skuName = cleanText(input.skuName)
  const skuDesc = cleanText(input.skuDesc)
  const price = Number(input.price)
  const weight = Number(input.weight)
  requireDemo(skuName, '请填写 SKU 名称')
  requireDemo(
    input.price !== '' && Number.isFinite(price) && price >= 0,
    '请输入有效商品价格',
  )
  requireDemo(
    input.weight !== '' && Number.isFinite(weight) && weight >= 0,
    '请输入有效商品重量',
  )
  const skuAttrValueList = (
    input.skuAttrValueList ??
    old?.skuAttrValueList ??
    []
  ).map((item) => {
    const attr = findRecord(data.attributes, item.attrId, '平台属性')
    requireDemo(attr.categoryId === spu.category3Id, '平台属性与商品分类不匹配')
    const value = findRecord(attr.attrValueList, item.valueId, '平台属性值')
    return {
      id: value.id,
      attrId: Number(item.attrId),
      valueId: Number(item.valueId),
      valueName: value.valueName,
    }
  })
  const skuSaleAttrValueList = (
    input.skuSaleAttrValueList ??
    old?.skuSaleAttrValueList ??
    []
  ).map((item) => {
    const attr = findRecord(
      spu.spuSaleAttrList ?? [],
      item.saleAttrId,
      '销售属性',
    )
    const value = findRecord(
      attr.spuSaleAttrValueList,
      item.saleAttrValueId,
      '销售属性值',
    )
    return {
      id: value.id,
      saleAttrId: Number(item.saleAttrId),
      saleAttrValueId: Number(item.saleAttrValueId),
      saleAttrValueName: value.saleAttrValueName,
    }
  })
  const record = {
    id: old?.id ?? data.nextId++,
    spuId: spu.id,
    tmId: spu.tmId,
    category3Id: spu.category3Id,
    skuName,
    skuDesc,
    price,
    weight,
    isSale: old?.isSale ?? 0,
    skuDefaultImg:
      input.skuDefaultImg ||
      old?.skuDefaultImg ||
      spu.spuImageList?.[0]?.imgUrl ||
      '',
    skuAttrValueList,
    skuSaleAttrValueList,
  }
  if (old) Object.assign(old, record)
  else data.skus.unshift(record)
  return record
}

async function processImage(body: unknown) {
  const file = (body as FormData).get('file')
  requireDemo(
    file instanceof File &&
      ['image/png', 'image/jpeg', 'image/gif', 'image/webp'].includes(
        file.type,
      ),
    '请选择 PNG、JPG、GIF 或 WebP 图片',
  )
  requireDemo(file.size <= 512 * 1024, '演示图片不能超过 512 KB', 413)
  const bytes = new Uint8Array(await file.arrayBuffer())
  const chunks: string[] = []
  for (let start = 0; start < bytes.length; start += 8192) {
    chunks.push(String.fromCharCode(...bytes.subarray(start, start + 8192)))
  }
  return `data:${file.type};base64,${btoa(chunks.join(''))}`
}

export const catalogHandlers = [
  route(
    'get',
    `${brand}/:page/:limit`,
    ({ data, params }) => paginate(data.brands, params.page!, params.limit!),
    { access: 'Trademark' },
  ),
  route('get', `${brand}/getTrademarkList`, ({ data }) => data.brands, {
    access: 'Spu',
  }),
  route(
    'post',
    `${brand}/save`,
    ({ data, body }) => saveBrand(data, body, false),
    write('Trademark'),
  ),
  route(
    'put',
    `${brand}/update`,
    ({ data, body }) => saveBrand(data, body, true),
    write('Trademark'),
  ),
  route(
    'delete',
    `${brand}/remove/:id`,
    ({ data, params }) => {
      const record = findRecord(data.brands, params.id, '品牌')
      requireDemo(
        !data.spus.some((spu) => spu.tmId === record.id),
        '此品牌仍关联商品，请先调整商品品牌',
        409,
      )
      data.brands = data.brands.filter((item) => item.id !== record.id)
      return null
    },
    write('Trademark'),
  ),
  route('post', `${product}/fileUpload`, ({ body }) => processImage(body), {
    access: ['demo:write:Trademark', 'demo:write:Spu'],
    form: true,
    persist: false,
    transportError: true,
  }),
  route(
    'get',
    `${product}/getCategory1`,
    () => categories.map(({ id, name }) => ({ id, name })),
    { access: categoryAccess },
  ),
  route(
    'get',
    `${product}/getCategory2/:id`,
    ({ params }) =>
      findRecord(categories, params.id, '一级分类').children.map(
        ({ id, name, category1Id }) => ({ id, name, category1Id }),
      ),
    { access: categoryAccess },
  ),
  route(
    'get',
    `${product}/getCategory3/:id`,
    ({ params }) => findRecord(groups, params.id, '二级分类').children,
    { access: categoryAccess },
  ),
  route(
    'get',
    `${product}/attrInfoList/:c1/:c2/:c3`,
    ({ data, params }) => {
      const category = findRecord(categories, params.c1, '一级分类')
      const group = findRecord(category.children, params.c2, '二级分类')
      const leaf = findRecord(group.children, params.c3, '三级分类')
      return data.attributes.filter((item) => item.categoryId === leaf.id)
    },
    { access: categoryAccess },
  ),
  route(
    'post',
    `${product}/saveAttrInfo`,
    ({ data, body }) => {
      const input = objectBody<Attr>(body)
      const category = findRecord(leaves, input.categoryId, '三级分类')
      const old = input.id
        ? findRecord(data.attributes, input.id, '属性')
        : undefined
      const id = old?.id ?? data.nextId++
      const attrName = cleanText(input.attrName)
      requireDemo(
        attrName && input.attrValueList?.length,
        '请填写属性名称及属性值',
      )
      const attrValueList = input.attrValueList.map((item) => {
        const valueName = cleanText(item.valueName)
        requireDemo(valueName, '属性值不能为空')
        return { id: item.id ?? data.nextId++, attrId: id, valueName }
      })
      const record = {
        id,
        categoryId: category.id,
        categoryLevel: 3,
        attrName,
        attrValueList,
      }
      if (old) Object.assign(old, record)
      else data.attributes.unshift(record)
      return record
    },
    write('Attr'),
  ),
  route(
    'delete',
    `${product}/deleteAttr/:id`,
    ({ data, params }) => {
      const record = findRecord(data.attributes, params.id, '属性')
      data.attributes = data.attributes.filter((item) => item.id !== record.id)
      for (const sku of data.skus) {
        sku.skuAttrValueList = sku.skuAttrValueList?.filter(
          (item) => item.attrId !== record.id,
        )
      }
      return null
    },
    write('Attr'),
  ),
  route('get', `${product}/baseSaleAttrList`, () => saleTypes, {
    access: 'Spu',
  }),
  route(
    'get',
    `${product}/spuImageList/:id`,
    ({ data, params }) =>
      findRecord(data.spus, params.id, 'SPU').spuImageList ?? [],
    { access: 'Spu' },
  ),
  route(
    'get',
    `${product}/spuSaleAttrList/:id`,
    ({ data, params }) =>
      findRecord(data.spus, params.id, 'SPU').spuSaleAttrList ?? [],
    { access: 'Spu' },
  ),
  route(
    'post',
    `${product}/saveSpuInfo`,
    ({ data, body }) => saveSpu(data, body, false),
    write('Spu'),
  ),
  route(
    'post',
    `${product}/updateSpuInfo`,
    ({ data, body }) => saveSpu(data, body, true),
    write('Spu'),
  ),
  route(
    'get',
    `${product}/findBySpuId/:id`,
    ({ data, params }) => {
      const spu = findRecord(data.spus, params.id, 'SPU')
      return data.skus.filter((item) => item.spuId === spu.id)
    },
    { access: 'Spu' },
  ),
  route(
    'delete',
    `${product}/deleteSpu/:id`,
    ({ data, params }) => {
      const spu = findRecord(data.spus, params.id, 'SPU')
      requireDemo(
        !data.skus.some((item) => item.spuId === spu.id),
        '请先删除该 SPU 下的 SKU',
        409,
      )
      data.spus = data.spus.filter((item) => item.id !== spu.id)
      return null
    },
    write('Spu'),
  ),
  route(
    'get',
    `${product}/list/:page/:limit`,
    ({ data, params }) => paginate(data.skus, params.page!, params.limit!),
    { access: 'Sku' },
  ),
  route(
    'get',
    `${product}/getSkuInfo/:id`,
    ({ data, params }) => {
      const sku = findRecord(data.skus, params.id, 'SKU')
      return {
        ...sku,
        skuImageList:
          data.spus.find((item) => item.id === sku.spuId)?.spuImageList ?? [],
      }
    },
    { access: 'Sku' },
  ),
  route(
    'post',
    `${product}/saveSkuInfo`,
    ({ data, body }) => saveSku(data, body, false),
    write('Spu'),
  ),
  route(
    'put',
    `${product}/updateSkuInfo`,
    ({ data, body }) => saveSku(data, body, true),
    write('Sku'),
  ),
  route(
    'get',
    `${product}/onSale/:id`,
    ({ data, params }) => {
      findRecord(data.skus, params.id, 'SKU').isSale = 1
      return null
    },
    { ...write('Sku'), persist: true },
  ),
  route(
    'get',
    `${product}/cancelSale/:id`,
    ({ data, params }) => {
      findRecord(data.skus, params.id, 'SKU').isSale = 0
      return null
    },
    { ...write('Sku'), persist: true },
  ),
  route(
    'delete',
    `${product}/deleteSku/:id`,
    ({ data, params }) => {
      const record = findRecord(data.skus, params.id, 'SKU')
      data.skus = data.skus.filter((item) => item.id !== record.id)
      return null
    },
    write('Sku'),
  ),
  route(
    'get',
    `${product}/:page/:limit`,
    ({ data, params, query }) => {
      const category = Number(query.get('category3Id'))
      return paginate(
        data.spus.filter((item) => item.category3Id === category),
        params.page!,
        params.limit!,
      )
    },
    { access: 'Spu' },
  ),
]
