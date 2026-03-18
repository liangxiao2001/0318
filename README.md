# 产品功能命名生成器

> AI 驱动的智能命名工具，帮助产品经理快速生成、评估和导出功能命名方案。

---

## 功能概览

### 🏷️ 命名生成器（`/`）

- 输入功能描述、品牌调性、目标用户，一键生成 **10 个命名方案**
- 支持**中文 / 英文**双语命名
- 每个方案包含：命名类型（直白型 / 隐喻型 / 情感型 / 动词型）、命名理由、可行性评估（发音难度、记忆难度、商标风险）、多维度评分
- 结果支持**复制全部**（格式化文本）和**导出 CSV**（含全部评分字段，Excel 友好）
- 内置**命名评估框架说明**（可折叠），涵盖评估维度、命名类型详解、最佳实践

### 🤖 产品经理助手（`/pm-assistant`）

- 渐进式 AI 对话，引导完成**需求拆解**全流程
- 输出结构：核心问题定义 → 用户画像 → 功能优先级（P0/P1/P2）→ 关键交互流程 → MVP 边界 → 风险评估
- 右侧常驻工作流程说明和使用技巧面板
- 完成需求设计后，可一键跳转命名生成器为功能取名

---

## 技术栈

| 层级 | 技术 |
|------|------|
| 框架 | React 18 + Vite 5 |
| 路由 | React Router DOM v6（HashRouter） |
| UI 组件 | Shadcn UI + Radix UI |
| 样式 | Tailwind CSS v3 |
| 状态管理 | React useState（本地状态） |
| AI 服务 | Supabase Edge Function `nocode-friday-ai` |
| 图标 | Lucide React |
| 提示 | Sonner |

---

## 项目结构

```
src/
├── pages/
│   ├── Index.jsx          # 命名生成器主页面
│   └── PMAssistant.jsx    # 产品经理助手页面
├── components/ui/         # Shadcn UI 组件库
├── integrations/
│   └── supabase/
│       └── client.js      # Supabase 客户端
├── App.jsx                # 路由配置
└── nav-items.jsx          # 导航注册
```

---

## 本地开发

### 环境要求

- Node.js 18+
- yarn

### 安装与启动

```bash
# 安装依赖
yarn

# 启动开发服务器
yarn dev
```

### 其他命令

```bash
yarn build        # 生产构建
yarn build:dev    # 开发模式构建
yarn preview      # 预览构建产物
yarn lint         # ESLint 检查
```

---

## AI 服务说明

本项目通过 Supabase Edge Function 调用 Friday AI 大模型：

```js
import { supabase } from '@/integrations/supabase/client';

const { data, error } = await supabase.functions.invoke('nocode-friday-ai', {
  body: { content: prompt }
});
// 返回：data.content（字符串）
```

**命名生成器**的 AI 返回格式为 JSON 数组，内置 5 步容错解析：
1. 清理 markdown 代码块
2. 替换中文引号为英文引号
3. 提取最外层 `[...]` 数组
4. 修复多余逗号
5. 逐对象兜底提取（解析失败时）

**产品经理助手**将完整对话历史拼入每次请求的 `content`，模拟多轮对话上下文。

---

## 路由

| 路径 | 页面 |
|------|------|
| `/` | 命名生成器 |
| `/pm-assistant` | 产品经理助手 |
