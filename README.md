# DND Dicer

一个为 D&D（龙与地下城）跑团玩家准备的骰子工具，基于 **Vue 3 + TypeScript + Pinia** 构建。支持标准骰快速掷骰、优势／劣势、自定义骰子表达式、历史记录与收藏，所有数据通过 Pinia 自动持久化到浏览器 `localStorage`。

## 功能

- **七种标准骰**：d4 / d6 / d8 / d10 / d12 / d20 / d100，一键切换
- **数量与调整值**：支持 1-100 颗骰子、-99 ~ +99 调整值
- **优势 / 劣势**：单颗 d20 时可掷两颗取高／取低，自动标记检定模式
- **自定义表达式**
  - `2d6+3`：两枚 d6 加 3
  - `d20`：省略数量时默认为 1
  - `4d6kh3`：掷 4d6 并保留最高的 3 颗（属性生成）
  - `2d20kl1`：掷 2d20 并保留最低的 1 颗（劣势）
  - `1d8+2d6-2`：多个骰子组与负数调整值
- **结果明细**：逐颗展示点数，被保留／丢弃的骰子有明确区分；单颗 d20 触发大成功／大失败提示
- **历史记录**：最多保留 60 条，可回看或一键重掷
- **收藏表达式**：保存常用检定／伤害表达式，随时重掷
- **本地持久化**：历史、收藏与统计数据自动保存到 `localStorage`，刷新不丢失
- **随机数质量**：优先使用 `crypto.getRandomValues` 进行无偏随机
- **响应式布局**：桌面双栏、移动端单栏，深色跑团主题

## 开始使用

```bash
pnpm install
pnpm dev
```

打开终端提示的地址（默认 `http://localhost:5173`）即可。

也可以使用 npm：

```bash
npm install
npm run dev
```

## 常用命令

| 命令 | 说明 |
| --- | --- |
| `pnpm dev` | 启动开发服务器 |
| `pnpm test` | 运行骰子引擎单元测试 |
| `pnpm build` | 类型检查 + 生产构建（输出到 `dist/`） |
| `pnpm preview` | 预览生产构建结果 |

## 技术栈

- **Vue 3**（`<script setup>` + TypeScript）
- **Pinia**：状态管理，自定义插件将 store 持久化到 `localStorage`
- **Vite**：开发与构建
- **Vitest**：骰子表达式解析与掷骰逻辑测试

## 目录结构

```text
src/
├── App.vue                 # 页面布局与状态串联
├── main.ts                 # 应用入口，注册 Pinia 持久化插件
├── style.css               # 全局主题与基础样式
├── components/
│   ├── AppHeader.vue       # 标题与统计
│   ├── RollBuilder.vue     # 骰型、数量、调整值、模式与表达式输入
│   ├── ResultCard.vue      # 最新结果与逐骰明细
│   ├── HistoryPanel.vue    # 历史记录
│   └── FavoritesPanel.vue  # 收藏表达式
├── lib/
│   ├── dice.ts             # 表达式解析、随机数、掷骰引擎
│   └── dice.test.ts        # 单元测试
└── stores/
    ├── rolls.ts            # 掷骰、历史与收藏 store
    └── persist.ts          # localStorage 持久化插件
```

## 表达式语法

| 语法 | 含义 |
| --- | --- |
| `NdM` | 掷 N 颗 M 面骰，N 省略时为 1 |
| `khN` / `klN` | 保留最高 / 最低的 N 颗骰子 |
| `+N` / `-N` | 在骰子总点数上增加 / 减少调整值 |
| 空格与大小写 | 不敏感，例如 `4D6 KH 3` |

限制：每组最多 100 颗骰子，骰子面数不超过 1000。

## 数据存储

应用通过 Pinia 插件把 `rolls` store 写入：

```text
localStorage["dnd-dicer:rolls"]
```

其中包含历史记录、收藏表达式、总掷骰次数与总骰子数。清除浏览器站点数据会同时清除这些内容，清除历史不会重置统计。

## License

[MIT](./LICENSE)
