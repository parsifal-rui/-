# 农历计划生成器

一个结合中国传统历法（阴历、节气、节日）的 AI 项目规划工具，由 DeepSeek 驱动，流式输出 Markdown 计划。

## 功能

- 可视化日历，展示阴历、节气、传统节日
- 输入目标与时间范围，AI 自动生成落地计划
- 计划结合节气与吉日选取关键时间节点
- 流式实时渲染，Markdown 格式输出

## 快速启动

```bash
# 安装依赖
npm install

# 设置 DeepSeek API Key
export DEEPSEEK_API_KEY="sk-你的密钥"   # macOS/Linux
# $env:DEEPSEEK_API_KEY="sk-你的密钥"  # Windows PowerShell

# 启动服务
node server.js
```

访问 [http://localhost:3000](http://localhost:3000)

## 依赖

- [express](https://expressjs.com/) — Web 服务
- [lunisolar](https://github.com/waterbeside/lunisolar) — 阴历/节气计算
- [marked](https://marked.js.org/) — Markdown 渲染

## 环境变量

| 变量 | 说明 |
|------|------|
| `DEEPSEEK_API_KEY` | DeepSeek API 密钥（必填） |
| `PORT` | 服务端口，默认 `3000` |
