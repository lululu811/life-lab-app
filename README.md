# Life Lab — VS Code 开发指南

> 本文档说明如何在 **VS Code 中编写代码** + **HBuilderX 中编译运行** 的协作开发流程。
>
> 由于 uni-app Vue3 + Vite 的编译工具链目前主要集成在 HBuilderX 中，我们采用 **VS Code 编码 + HBuilderX 编译** 的分工模式。

---

## 🛠️ 前置准备

### 1. 安装 VS Code（编码）

下载地址：https://code.visualstudio.com/

### 2. 安装 HBuilderX（编译）

下载地址：https://www.dcloud.io/hbuilderx.html

> HBuilderX 是 uni-app 官方 IDE，内置了 Vue3 + Vite 的完整编译工具链。我们只用它的**编译和预览**功能。

### 3. 安装微信开发者工具（预览）

下载地址：https://developers.weixin.qq.com/miniprogram/dev/devtools/download.html

---

## 🚀 启动开发

### 步骤 1：VS Code 中打开项目

```bash
# 在 VS Code 中打开项目
code /Users/chenlei/Documents/Kimi/Workspaces/LifeLab/life-lab-app
```

VS Code 会自动推荐安装插件，点击 **安装全部**。

### 步骤 2：HBuilderX 中导入项目

1. 打开 **HBuilderX**
2. 点击 **文件 → 导入 → 从本地目录导入**
3. 选择：`/Users/chenlei/Documents/Kimi/Workspaces/LifeLab/life-lab-app`
4. 点击 **导入**

### 步骤 3：HBuilderX 中运行

1. 在 HBuilderX 左侧项目树中，点击 `life-lab-app`
2. 点击工具栏的 **运行 → 运行到小程序模拟器 → 微信开发者工具**
3. 首次运行会提示安装插件，点击 **安装**
4. 编译完成后，自动打开微信开发者工具预览

### 步骤 4：VS Code 中写代码

1. 回到 **VS Code**
2. 修改任意 `.vue` 文件
3. **保存**（Ctrl+S / Cmd+S）
4. 回到 **HBuilderX**，它会自动检测到文件变化并重新编译
5. 微信开发者工具自动刷新预览

---

## 📂 项目结构速查

```
life-lab-app/
├── src/
│   ├── pages/           # 页面
│   │   ├── home/         # 首页（实验列表 + 空状态）
│   │   ├── templates/    # 模板选择（分类 Tab + 卡片）
│   │   ├── experiment/   # 创建实验 + 实验详情
│   │   ├── record/       # 每日记录（核心页面，5种指标）
│   │   ├── report/       # 实验报告（对比 + 结论）
│   │   └── settings/     # 设置（提醒/导出/关于）
│   ├── utils/
│   │   ├── types.ts      # TypeScript 类型定义
│   │   └── storage.ts    # 本地存储 + 8个内置模板
│   ├── static/           # 图片资源（图标 + 插画）
│   ├── manifest.json     # 小程序配置
│   ├── pages.json        # 页面路由 + Tab Bar
│   ├── main.ts           # 入口（Vue3 + Pinia）
│   └── App.vue           # 根组件 + 全局样式
├── .vscode/             # VS Code 配置（插件推荐 + 设置）
├── vite.config.ts       # Vite 配置
├── tsconfig.json        # TypeScript 配置
├── package.json         # 依赖
└── README.md            # 本文档
```

---

## 📝 开发工作流

```
┌─────────────┐     保存      ┌─────────────┐     自动编译     ┌─────────────────┐
│   VS Code   │ ───────────→ │  HBuilderX  │ ─────────────→ │ 微信开发者工具  │
│  （写代码）  │              │  （编译器）   │                │   （预览调试）   │
└─────────────┘              └─────────────┘                └─────────────────┘
```

### 推荐的工作流

1. **VS Code 写代码** → 保存自动格式化
2. **HBuilderX 自动编译** → 检测到文件变化后重新编译
3. **微信开发者工具预览** → 实时查看效果
4. **真机调试** → 微信开发者工具点击"真机调试"扫码

---

## 🎨 VS Code 插件推荐

打开 VS Code 后，右下角会弹出插件推荐，安装以下插件：

| 插件 | 用途 | 必装 |
|------|------|------|
| **Vue - Official (Volar)** | Vue3 语法高亮、类型提示、模板补全 | ✅ |
| **ESLint** | 代码规范检查 | ✅ |
| **Prettier** | 代码格式化 | ✅ |
| **uni-app-schemas** | `pages.json` / `manifest.json` 智能提示 | 推荐 |
| **uni-highlight** | 条件编译语法高亮 | 推荐 |
| **uni-ui-snippets** | uni-ui 组件代码片段 | 推荐 |
| **Sass** | SCSS 语法支持 | ✅ |

---

## 🐛 调试技巧

### 1. 微信开发者工具调试

- **Console**：查看 `console.log` 输出
- **Network**：查看网络请求
- **Storage**：查看 `wx.setStorage` 数据（找 `ll:` 前缀的 key）
- **AppData**：查看页面实时数据

### 2. 查看本地存储

在微信开发者工具中：
1. 点击 **Storage** 面板
2. 查看以下 key：
   - `ll:experiments` — 实验列表
   - `ll:records` — 每日记录
   - `ll:templates` — 模板缓存
   - `ll:settings` — 用户设置

### 3. 真机调试

1. 微信开发者工具点击 **预览** → 生成二维码
2. 用微信扫码在真机上体验
3. 点击 **真机调试** 可查看真机上的 console 输出

---

## ⚠️ 常见问题

### Q1: HBuilderX 提示 "未找到 node_modules"

```bash
cd /Users/chenlei/Documents/Kimi/Workspaces/LifeLab/life-lab-app
npm install --legacy-peer-deps
```

### Q2: HBuilderX 编译报错

1. 确保 HBuilderX 版本 ≥ 3.8（支持 Vue3 + Vite）
2. 点击 **工具 → 插件安装**，安装 "uni-app Vue3 编译器"
3. 重启 HBuilderX

### Q3: 微信开发者工具提示 "未找到 app.json"

确保 HBuilderX 运行的是 **小程序模拟器**，不是 H5 浏览器。

### Q4: VS Code 中 TypeScript 报错 "找不到 uni 模块"

这是正常的。`uni` 对象是 HBuilderX 编译时注入的全局变量，VS Code 无法识别。不影响实际运行。

如需消除报错，可在代码中使用：
```typescript
// @ts-ignore
uni.navigateTo({ url: '/pages/record/index' })
```

### Q5: 图片不显示

- 确保图片在 `src/static/` 目录
- 引用路径以 `/static/` 开头
- 检查图片大小是否超过小程序限制（单张 2MB）

---

## 📱 发布流程

### 1. HBuilderX 中构建

1. 点击 **发行 → 小程序-微信**
2. 填写小程序 AppID
3. 点击 **发行**

### 2. 微信开发者工具中上传

1. 微信开发者工具点击 **上传**
2. 填写版本号
3. 点击 **确定**

### 3. 微信公众平台提交审核

1. 登录 https://mp.weixin.qq.com/
2. 进入 **版本管理**
3. 提交审核

---

## 🔗 相关文档

- [uni-app 官方文档](https://uniapp.dcloud.net.cn/)
- [HBuilderX 文档](https://hx.dcloud.net.cn/)
- [微信小程序开发文档](https://developers.weixin.qq.com/miniprogram/dev/framework/)
- [Vue3 文档](https://vuejs.org/)
- [Pinia 文档](https://pinia.vuejs.org/)

---

## 💡 为什么需要 HBuilderX？

uni-app 的 Vue3 + Vite 编译工具链目前深度集成在 HBuilderX 中，包括：
- 小程序平台的特殊编译逻辑
- `uni` 全局对象的注入
- 条件编译（`#ifdef MP-WEIXIN`）
- 静态资源处理
- 代码压缩和优化

**VS Code 负责**：代码编辑、类型提示、格式化、Git 管理  
**HBuilderX 负责**：编译、预览、调试、发布

两者分工明确，开发效率最高。

---

*Happy Coding! 🚀*
