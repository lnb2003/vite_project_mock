import type { Attr } from '@/api/product/attr/type'
import type { SkuData } from '@/api/product/sku/type'
import type { SpuData, TradeMark } from '@/api/product/spu/type'

export type DemoSpu = SpuData & { id: number }
export type DemoSku = SkuData & { id: number }

export interface DemoMenu {
  id: number
  pid: number
  level: number
  name: string
  code: string
  type: number
  createTime: string
  updateTime: string
}

export interface DemoRole {
  id: number
  roleName: string
  permissionIds: number[]
  remark: null
  createTime: string
  updateTime: string
}

export interface DemoUser {
  id: number
  username: string
  password: string
  name: string
  roleIds: number[]
  createTime: string
  updateTime: string
}

export interface DemoData {
  nextId: number
  brands: TradeMark[]
  attributes: Attr[]
  spus: DemoSpu[]
  skus: DemoSku[]
  users: DemoUser[]
  roles: DemoRole[]
  menus: DemoMenu[]
  sessions: Record<string, number>
}

export const categories = [
  {
    id: 1,
    name: '数码办公',
    children: [
      {
        id: 11,
        name: '电脑配件',
        children: ['无线鼠标', '机械键盘', '显示器支架'],
      },
      { id: 12, name: '移动配件', children: ['充电器', '移动电源', '数据线'] },
    ],
  },
  {
    id: 2,
    name: '生活百货',
    children: [
      {
        id: 21,
        name: '家居收纳',
        children: ['桌面收纳', '旅行收纳', '置物架'],
      },
      { id: 22, name: '户外用品', children: ['保温杯', '露营灯', '折叠椅'] },
    ],
  },
].map((category) => ({
  ...category,
  children: category.children.map((group) => ({
    ...group,
    category1Id: category.id,
    children: group.children.map((name, index) => ({
      id: group.id * 10 + index + 1,
      name,
      category2Id: group.id,
    })),
  })),
}))

export const saleTypes = [
  { id: 1, name: '颜色' },
  { id: 2, name: '款式' },
  { id: 3, name: '容量' },
]

const palette = [
  '#17676a',
  '#325a9b',
  '#a65442',
  '#624999',
  '#426d4c',
  '#875627',
]

export function demoImage(label: string, index = 0) {
  const color = palette[index % palette.length]
  const safeLabel = label.replace(/[<>&"']/g, '').slice(0, 12)
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 320 240"><rect width="320" height="240" rx="22" fill="${color}"/><rect x="104" y="49" width="112" height="89" rx="23" fill="#fff" opacity=".18"/><path d="M132 114l20-26 32 26" stroke="white" stroke-width="5" fill="none"/><text x="160" y="185" text-anchor="middle" fill="white" font-size="25" font-family="sans-serif">${safeLabel}</text></svg>`
  return `data:image/svg+xml,${encodeURIComponent(svg)}`
}

const stamp = '2026-11-26T09:00:00.000Z'

function createMenus(): DemoMenu[] {
  const menus: DemoMenu[] = []
  const push = (pid: number, level: number, name: string, code: string) => {
    const id = menus.length + 1
    menus.push({
      id,
      pid,
      level,
      name,
      code,
      type: level === 4 ? 2 : 1,
      createTime: stamp,
      updateTime: stamp,
    })
    return id
  }
  const root = push(0, 1, '运营平台', '')
  const product = push(root, 2, '商品管理', 'Product')
  const acl = push(root, 2, '权限管理', 'ACl')
  for (const [parent, name, code] of [
    [product, '品牌管理', 'Trademark'],
    [product, '属性管理', 'Attr'],
    [product, 'SPU 管理', 'Spu'],
    [product, 'SKU 管理', 'Sku'],
    [acl, '用户管理', 'User'],
    [acl, '角色管理', 'Role'],
    [acl, '菜单管理', 'Permission'],
  ] as const) {
    const page = push(parent, 3, name, code)
    push(page, 4, '管理操作', `demo:write:${code}`)
  }
  return menus
}

export function createDemoData(): DemoData {
  let nextId = 1000
  const id = () => nextId++
  const brands = [
    '青屿',
    '栖禾',
    '岩谷',
    '知行',
    '明野',
    '云拓',
    '晴川',
    '木光',
  ].map((tmName, index) => ({
    id: id(),
    tmName,
    logoUrl: demoImage(tmName, index),
  }))
  const attributes: Attr[] = []
  const spus: DemoSpu[] = []
  const skus: DemoSku[] = []
  const leaves = categories.flatMap((category) =>
    category.children.flatMap((group) => group.children),
  )

  leaves.forEach((leaf, leafIndex) => {
    const attrId = id()
    const materials = ['铝合金', '复合材料'].map((valueName) => ({
      id: id(),
      attrId,
      valueName,
    }))
    attributes.push({
      id: attrId,
      categoryId: leaf.id,
      categoryLevel: 3,
      attrName: '材质',
      attrValueList: materials,
    })
    const count = leafIndex === 0 ? 14 : leafIndex < 6 ? 2 : 1
    for (let index = 0; index < count; index++) {
      const brand = brands[(leafIndex + index) % brands.length]!
      const spuId = id()
      const spuName = `${brand.tmName} ${leaf.name} ${index + 1} 系列`
      const imgUrl = demoImage(leaf.name, index)
      const colorId = id()
      const colorValues = ['曜石黑', '云雾白', '松石绿'].map(
        (saleAttrValueName) => ({
          id: id(),
          spuId,
          baseSaleAttrId: 1,
          saleAttrName: '颜色',
          saleAttrValueName,
        }),
      )
      const description = `${spuName}，用于商品资料维护演示。`
      spus.push({
        id: spuId,
        spuName,
        category3Id: leaf.id,
        tmId: brand.id,
        description,
        spuImageList: [
          { id: id(), spuId, imgUrl, imgName: `${leaf.name}-主图` },
        ],
        spuSaleAttrList: [
          {
            id: colorId,
            spuId,
            baseSaleAttrId: 1,
            saleAttrName: '颜色',
            spuSaleAttrValueList: colorValues,
          },
        ],
      })
      colorValues
        .slice(0, skus.length < 60 ? 3 : 2)
        .forEach((color, variantIndex) => {
          const material = materials[variantIndex % materials.length]!
          skus.push({
            id: id(),
            spuId,
            category3Id: leaf.id,
            tmId: brand.id,
            skuName: `${spuName} · ${color.saleAttrValueName}`,
            skuDesc: description,
            price: 59 + leafIndex * 12 + index * 5 + variantIndex * 10,
            weight: 100 + leafIndex * 35,
            isSale: variantIndex === 0 ? 0 : 1,
            skuDefaultImg: imgUrl,
            skuAttrValueList: [
              { attrId, valueId: material.id, valueName: material.valueName },
            ],
            skuSaleAttrValueList: [
              {
                saleAttrId: colorId,
                saleAttrValueId: color.id,
                saleAttrValueName: color.saleAttrValueName,
              },
            ],
          })
        })
    }
  })

  const menus = createMenus()
  const roles: DemoRole[] = [
    { id: 1, roleName: '管理员', permissionIds: menus.map((item) => item.id) },
    {
      id: 2,
      roleName: '商品运营',
      permissionIds: menus
        .filter(
          (item) =>
            item.level === 1 ||
            ['Product', 'Trademark', 'Attr', 'Spu', 'Sku'].some(
              (code) =>
                item.code === code || item.code === `demo:write:${code}`,
            ),
        )
        .map((item) => item.id),
    },
    {
      id: 3,
      roleName: '只读访客',
      permissionIds: menus
        .filter(
          (item) =>
            item.level === 1 ||
            ['Product', 'Trademark', 'Attr', 'Spu', 'Sku'].includes(item.code),
        )
        .map((item) => item.id),
    },
    ...Array.from({ length: 9 }, (_, index) => ({
      id: index + 4,
      roleName: `运营小组 ${index + 1}`,
      permissionIds: [],
    })),
  ].map((role) => ({
    ...role,
    remark: null,
    createTime: stamp,
    updateTime: stamp,
  }))

  const users = [
    {
      id: 1,
      username: 'admin',
      password: 'demo123',
      name: '演示管理员',
      roleIds: [1],
    },
    {
      id: 2,
      username: 'operator',
      password: 'demo123',
      name: '商品运营',
      roleIds: [2],
    },
    {
      id: 3,
      username: 'viewer',
      password: 'demo123',
      name: '只读访客',
      roleIds: [3],
    },
    ...Array.from({ length: 17 }, (_, index) => ({
      id: index + 4,
      username: `demo_user_${String(index + 1).padStart(2, '0')}`,
      password: 'demo123',
      name: `演示员工 ${index + 1}`,
      roleIds: [index % 2 ? 2 : 3],
    })),
  ].map((user) => ({ ...user, createTime: stamp, updateTime: stamp }))

  return {
    nextId,
    brands,
    attributes,
    spus,
    skus,
    users,
    roles,
    menus,
    sessions: {},
  }
}
