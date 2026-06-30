# IELTS Writing Correction — 开发指引

## 工作原则

1. **逐步推进，不一口吃成胖子。** 每次只改一个模块，确保编译通过、功能正常后再继续。
2. **先读文档再写代码。** 改动前先查阅 `docs/` 下对应文档。
3. **每天更新 dev-log。** 记录当天完成和待办事项到 `dev-logs/YYYY-MM-DD.md`。
4. **遵守设计规范。** 所有 UI 必须遵循 `docs/DESIGN_SPEC.md` 的标准。

## 标准文件路径

| 用途 | 路径 |
|------|------|
| 项目总规划 | [PLAN.md](PLAN.md) |
| 设计规范 | [docs/DESIGN_SPEC.md](docs/DESIGN_SPEC.md) |
| 功能实现指南 | [docs/IMPLEMENTATION_GUIDE.md](docs/IMPLEMENTATION_GUIDE.md) |
| EdgeOne 部署指南 | [docs/EDGEONE_DEPLOY.md](docs/EDGEONE_DEPLOY.md) |
| 文档索引 | [docs/README.md](docs/README.md) |
| 数据库 schema | [db/schema.sql](db/schema.sql) |
| 数据库迁移 v2 | [db/migration-v2.sql](db/migration-v2.sql) |
| 开发日志 | [dev-logs/](dev-logs/) |

## 技术栈

- Next.js 16 (App Router) + TypeScript
- Supabase (PostgreSQL + Auth)
- DeepSeek API (AI 批改)
- 纯 CSS（全局变量 + 工具类，见 `app/globals.css`）
- SVG 图标库（`components/Icons.tsx`）— 零 emoji
- 部署：EdgeOne Makers 免费版优先（见 `docs/EDGEONE_DEPLOY.md`）

## 关键架构决策

- **Auth**：自定义 cookie-based，不用 `@supabase/ssr`。见 `lib/supabase/server.ts`
- **数据查询**：服务端跨用户查询用 service role 直连 REST API，`adminQuery()` 辅助函数
- **RLS 绕过**：`getProfile()` 和 `adminQuery()` 使用 service role，仅服务端调用
- **学生/教师角色**：由 `profiles.role` 字段控制，新用户默认 student
- **部署形态**：不要开启 static export；项目依赖 Server Actions、API routes、cookies、Supabase service role 和 DeepSeek runtime。

## Product Direction

本项目当前 MVP 定位为：**AI IELTS 写作陪练**，不是通用学习平台，也不是教师班级 SaaS。

MVP 核心闭环：

1. 学生提交 IELTS Task 2 作文
2. AI 批改作文
3. 系统自动沉淀错题、表达、论点
4. AI 根据用户自己的知识库对话、测试、安排复习
5. 用户完成复习后更新掌握度

MVP 暂不做：

- 支付系统
- 自配 API
- App
- 通用文件知识库
- 教师班级管理增强
- PDF 导出
- 向量数据库/RAG 高级检索

## AI-First UX Rules

- 首页 `/` 必须以 AI 学习助手为主入口。
- 所有 AI 回答必须优先使用当前用户自己的数据库内容。
- AI 不得假装看过不存在的数据；没有记录时要明确说明。
- AI 功能必须记录 `ai_usage_logs`。
- 涉及 AI 成本的功能必须先检查免费额度。
- 批改结果必须可沉淀为复习项，不能只展示一次性报告。

## Study Data Rules

- `error_entries` 表示从作文批改中抽取的原始错误。
- `review_items` 表示可以被反复测试的学习卡片。
- `review_attempts` 表示用户每次复习作答。
- `mastery_score` 范围默认 0-5：
  - 答错：减 1，最低 0，明天复习
  - 答对：加 1，最高 5
  - 连续掌握后延后复习
- MVP 不使用向量检索；先用结构化查询构建上下文。

## Implementation Rules

- 新功能优先服务学生自学流程。
- 不要为了未来教师端提前引入复杂抽象。
- 新页面必须遵循 `docs/DESIGN_SPEC.md`。
- 不使用 emoji；图标使用 `components/Icons.tsx` 或 lucide 风格 SVG。
- 所有 server actions 必须做用户权限检查。
- API key 不得暴露到客户端。
- 每次实现后运行 `npm run build` 和 `npm run lint`。
