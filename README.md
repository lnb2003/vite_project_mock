# 商品运营后台学习项目

这是一个基于 Vue 3 的纯前端商品运营后台练习项目，使用浏览器 Mock 数据模拟登录、商品管理和权限管理等操作。

> **学习记录声明**：本项目仅作为个人学习记录，仍处于不成熟、不完整的阶段。部分功能和实现有待完善，请勿直接用于生产环境。

## 技术栈

- Vue 3、TypeScript、Vite
- Element Plus、Pinia、Vue Router
- MSW、Axios、Sass

## 页面展示

### 登录

![登录页面](docs/screenshots/login.png)

### 首页

![首页页面](docs/screenshots/home.png)

### 品牌管理

![品牌管理页面](docs/screenshots/brands.png)

### SPU 管理

选择三级分类后，可查看对应的模拟商品资料。

![SPU 管理页面](docs/screenshots/spu.png)

### 角色管理

![角色管理页面](docs/screenshots/roles.png)

## 本地运行

请先安装满足项目依赖要求的 Node.js 和 pnpm。

```sh
pnpm install
pnpm dev
```

在终端显示的本地地址打开页面。项目默认启用 Mock，无需后端服务或数据库。

登录页可选择演示账号。管理员、商品运营、只读访客的账号分别为 `admin`、`operator`、`viewer`，演示密码均为 `demo123`。

## 演示数据

模拟请求由 MSW 拦截，操作数据保存在当前浏览器的 localStorage 中。可在登录页使用「恢复演示数据」重置。权限判断仅用于前端演示，不能作为生产环境的安全控制。

## 构建

```sh
pnpm build
pnpm preview
```

如需连接真实服务，可参考 `.env.example` 设置 `VITE_ENABLE_MOCK=false`，并配置 `VITE_APP_BASE_API`。实际接口仍需与后端核对。

## 目录

```text
src/
├── api/          # 接口封装和类型
├── components/   # 公共组件
├── layout/       # 后台布局
├── mocks/        # 模拟数据与请求处理
├── router/       # 路由配置
├── store/        # Pinia 状态管理
└── views/        # 页面
docs/screenshots/ # 演示截图
```
