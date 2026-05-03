# PM_manage - 项目管理看板系统

基于 Next.js + React + TypeScript 构建的智能化项目管理看板，支持团队协作、AI 智能分析、数据可视化等功能。

## 在线访问

**Dashboard:** http://localhost:3009/dashboard

## 功能概览

### 1. 登录系统

| 角色 | 用户名 | 密码 | 权限 |
|------|--------|------|------|
| 管理员 | admin | admin | 全部功能 |
| 项目经理 | manager | manager | 任务管理、查看分析 |
| 普通用户 | user | user | 查看看板 |

### 2. 看板视图

- **拖拽操作**: 任务卡片可在「未开始」「进行中」「阻塞中」「已完成」「待审核」列之间自由拖拽
- **双击编辑**: 双击任务卡片可查看/编辑详细信息
- **项目/团队标记**: 每张卡片显示所属项目和团队
- **优先级显示**: 不同优先级用不同颜色标识（urgent > high > medium > low）

**操作按钮:**
- 导入：导入 JSON 格式任务数据
- 导出：将当前任务导出为 JSON 文件
- 保存：保存任务到 localStorage
- 添加任务：创建新任务

### 3. AI 概览 (AIReporter)

点击「生成分析报告」调用 MiniMax AI 大模型，生成包含以下内容的综合分析报告：

- **综合评分**: 基于完成率、阻塞任务、逾期任务计算的加权评分
- **关键洞察**: 团队/项目表现的关键发现
- **优先行动**: 建议优先处理的事项
- **团队分析报告**: 各团队内部排名、亮点、风险、建议
- **项目分析报告**: 各项目进度、阻塞/逾期统计

### 4. 统计排名

查看任务分布的各类统计图表：

- 按负责人分布
- 按优先级分布
- 任务分布状态图

### 5. 项目列表

- 查看所有项目信息
- 点击「AI 分析」按钮获取单项目分析
- 显示项目任务进度

### 6. 团队管理

- 查看所有团队及成员信息
- 点击「AI 分析」按钮获取单团队分析
- 显示团队内部成员排名

## AI 功能说明

### MiniMax API 配置

系统使用 MiniMax API 进行 AI 分析，需要配置以下环境变量：

```bash
MINIMAX_API_KEY=your_api_key
MINIMAX_BASE_URL=https://api.minimax.chat/v1
MINIMAX_MODEL=MiniMax-M2.7
```

### 评分计算规则

```
综合评分 = 完成率 × 50% + (100 - 阻塞扣分) × 30% + (100 - 逾期扣分) × 20%
```

- 阻塞扣分: 每阻塞一个任务扣 5 分，最高 30 分
- 逾期扣分: 每逾期一个任务扣 3 分，最高 20 分
- 完成率: 已完成任务 / 总任务数 × 100%

### 评分等级

| 分数范围 | 等级 |
|----------|------|
| 85+ | 优秀 |
| 75-84 | 良好 |
| 65-74 | 一般 |
| <65 | 需改进 |

## 技术栈

| 技术 | 版本 |
|------|------|
| Next.js | 15.2.0 |
| React | 19.0.0 |
| TypeScript | 5.x |
| Ant Design | 6.x |
| @dnd-kit | 拖拽库 |
| MiniMax API | AI 分析 |

## 项目结构

```
web/
├── src/
│   ├── app/
│   │   ├── api/           # API 路由
│   │   │   ├── ai-report/       # AI 综合报告
│   │   │   ├── ai-summary/     # AI 排名分析
│   │   │   └── ai-overview/   # AI 概览
│   │   ├── dashboard/    # 主仪表板
│   │   └── login/       # 登录页
│   ├── components/
│   │   ├── AIReporter.tsx      # AI 报告组件
│   │   ├── KanbanBoard.tsx     # 看板主组件
│   │   ├── KanbanColumn.tsx    # 看板列
│   │   ├── TaskCard.tsx        # 任务卡片
│   │   ├── ProjectsPage.tsx    # 项目列表
│   │   ├── TeamsPage.tsx       # 团队管理
│   │   ├── RankingStats.tsx    # 统计排名
│   │   └── charts/             # 图表组件
│   ├── hooks/                  # React Hooks
│   ├── lib/                    # 工具函数
│   └── styles/                 # 全局样式
└── package.json
```

## 本地开发

```bash
# 安装依赖
npm install

# 启动开发服务器 (端口 3009)
npm run dev

# 构建生产版本
npm run build

# 运行生产服务器
npm start
```

## 数据导入格式

支持导入 JSON 格式任务数据：

```json
[
  {
    "title": "任务标题",
    "description": "任务描述",
    "assignee": "负责人",
    "dueDate": "2026-05-10",
    "priority": "high",
    "status": "in_progress",
    "projectId": "p1",
    "teamId": "t1"
  }
]
```

## 浏览器要求

- Chrome 90+
- Firefox 88+
- Safari 14+
- Edge 90+

## 许可证

MIT License
