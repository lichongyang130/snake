# candy-forest-v6 Codebase Document
## 1. Tech Stack
TypeScript ^5.9.3、Three.js ^0.180.0、Vite ^7.3.8、Playwright ^1.66.1、Prettier ^3.10.3。
## 2. Project Directory Structure
```
Snake-Bloom-Phase3/ # 浏览器游戏及根目录测试
├── src/ # 对战、花园、玩家进度、界面与渲染
├── audit/ # 游戏画面审计
└── dist/ # 游戏发布包
```
## 3. Dev Commands (Core)
### Build Commands
`npm run build`（package.json scripts.build：tsc --noEmit && vite build）
### Test Commands
`npm test`（package.json scripts.test：Node 内置测试，启用类型剥离）；`npm run check`（scripts.check）。
### Run / Start Commands
`npm run dev`（package.json scripts.dev：vite）
## 4. Dev Environment (Brief)
Node.js、npm 版本未指定；严格模式 ES2022 / ESNext。
