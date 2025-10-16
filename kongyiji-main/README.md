# 贪吃蛇游戏

一个现代化的贪吃蛇游戏，使用 Next.js 构建，具有排行榜功能。

## 功能特性

- 🎮 经典贪吃蛇游戏玩法
- 🎨 现代化的视觉设计和动画效果
- 🏆 排行榜系统，支持分数保存和查看
- 📱 响应式设计，支持键盘控制
- 🚀 优化部署到 Vercel

## 本地开发

### 环境要求

- Node.js 18+
- npm 或 yarn

### 安装依赖

```bash
npm install
```

### 运行开发服务器

```bash
npm run dev
```

打开 [http://localhost:3000](http://localhost:3000) 开始游戏。

## Vercel 部署

### 部署步骤

1. **Fork 或上传代码到 GitHub**

2. **连接到 Vercel**
   - 访问 [vercel.com](https://vercel.com)
   - 点击 "Import Project"
   - 连接你的 GitHub 仓库

3. **设置环境变量**
   在 Vercel 控制台中设置以下环境变量：

   ```
   DATABASE_URL=postgresql://neondb_owner:npg_BODT7CbH4vEq@ep-young-queen-ade3by4t-pooler.c-2.us-east-1.aws.neon.tech:5432/neondb?sslmode=require
   ```

4. **部署**
   - 点击 "Deploy"
   - 等待构建完成

### 环境变量说明

- `DATABASE_URL`: PostgreSQL 数据库连接字符串

## 游戏玩法

1. 输入你的姓名
2. 点击 "Start Game" 或按 Enter 开始游戏
3. 使用方向键控制蛇的移动：
   - ↑ 上
   - ↓ 下
   - ← 左
   - → 右
4. 吃到红色的食物来增长蛇的身体并获得分数
5. 避免撞到墙壁或自己的身体
6. 游戏结束后，分数会自动保存到排行榜

## 项目结构

```
kongyiji/
├── app/                    # Next.js App Router
│   ├── api/               # API 路由
│   │   ├── init-db/       # 数据库初始化
│   │   ├── save-score/    # 保存分数
│   │   └── top-scores/    # 获取排行榜
│   ├── globals.css        # 全局样式
│   ├── layout.tsx         # 根布局
│   └── page.tsx           # 主页
├── public/                # 静态资源
│   └── snake/             # 贪吃蛇游戏文件
│       ├── game.js        # 游戏逻辑
│       ├── index.html     # 游戏页面
│       └── style.css      # 游戏样式
├── .env.local             # 本地环境变量
├── vercel.json            # Vercel 部署配置
└── package.json           # 项目依赖
```

## 技术栈

- **前端**: Next.js 15, React 19, TypeScript, Tailwind CSS
- **后端**: Next.js API Routes
- **数据库**: PostgreSQL (Neon)
- **部署**: Vercel

## 注意事项

- 确保数据库连接正常
- 游戏文件在 public/snake/ 目录下，通过 /snake/index.html 访问
- 所有数据库操作都通过 API 路由进行，避免暴露凭据

## 许可证

MIT License
