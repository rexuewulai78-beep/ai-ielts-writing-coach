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
- 部署：Vercel（`ielts-writing-app-rho.vercel.app`）

## 关键架构决策

- **Auth**：自定义 cookie-based，不用 `@supabase/ssr`。见 `lib/supabase/server.ts`
- **数据查询**：服务端跨用户查询用 service role 直连 REST API，`adminQuery()` 辅助函数
- **RLS 绕过**：`getProfile()` 和 `adminQuery()` 使用 service role，仅服务端调用
- **学生/教师角色**：由 `profiles.role` 字段控制，新用户默认 student
