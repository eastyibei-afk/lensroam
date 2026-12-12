# AGENTS.md

## 项目简介
- 名称：光影行囊（LensRoam）——个人出国拍摄旅行全流程随身 PWA 助手
- 技术栈：React + TypeScript + Vite + Tailwind CSS + Dexie (IndexedDB) + vite-plugin-pwa + lucide-react + Vitest
- 包管理器：npm
- 语言：界面、文案、代码注释均使用简体中文（专有名词、代码标识符除外）

## 目录结构约定
- `src/types/`：核心数据结构与 TypeScript 类型定义
- `src/db/`：Dexie (IndexedDB) 本地优先数据库定义与初始化种子数据逻辑
- `src/data/countries/`：国家知识库（`southeastAsiaDeep.ts` 存放印尼/柬埔寨/泰国深度精校数据，`globalCountries.ts` 存放全球 40+ 主要国家基础数据）
- `src/data/phrasebooks.ts`：离线多国沟通与点餐指读卡数据
- `src/data/checklists.ts`：行前与摄影装备检查清单默认模板
- `src/utils/`：纯函数工具（`sunTimes.ts` 离线日出日落/黄金/蓝调时刻计算、`currency.ts` 汇率换算与账单汇总、`translate.ts` 翻译引擎与离线兜底、`weather.ts` Open-Meteo 实时天气、`ai.ts` 可选 OpenAI 兼容接口、`supabaseSync.ts` 可选云同步）
- `src/pages/`：五大主模块页面（Dashboard / Countries / Photography / Translate / Tools）
- `src/components/`：通用 UI 组件（导航布局、全屏大字指读卡弹窗、主题切换等）

## 常用命令
- 安装依赖：`npm install`
- 本地运行：`npm run dev`
- 类型检查：`npx tsc --noEmit`
- 生产构建：`npm run build`
- 单元测试：`npm run test`

## 开发约定与禁区
- 严禁在代码中硬编码任何真实 API Key、密码或个人敏感信息（AI Key 与 Supabase 配置均由用户在设置页录入并仅存本地）。
- 所有核心页面必须在断网环境下可完整打开与读写（本地优先，网络请求必须有超时/错误降级处理）。
- 严格通过 `npx tsc --noEmit`、`npm run test` 和 `npm run build`，不得忽略 TypeScript 错误。
