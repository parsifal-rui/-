const express = require('express');
const https = require('https');
const path = require('path');

const app = express();
app.use(express.json());
app.use(express.static(path.join(__dirname, 'public')));

// Serve libraries locally to avoid CORB issues with CDN
app.get('/libs/lunisolar.js', (req, res) => {
  res.sendFile(path.join(__dirname, 'node_modules/lunisolar/dist/lunisolar.js'));
});
app.get('/libs/marked.umd.js', (req, res) => {
  res.sendFile(path.join(__dirname, 'node_modules/marked/lib/marked.umd.js'));
});

const DEEPSEEK_API_KEY = process.env.DEEPSEEK_API_KEY;

app.post('/api/generate-plan', (req, res) => {
  if (!DEEPSEEK_API_KEY) {
    return res.status(500).json({ error: 'DEEPSEEK_API_KEY 环境变量未设置' });
  }

  const { goal, startDate, duration, calendarContext } = req.body;

  const systemPrompt = `你是一个专业的项目规划师，擅长结合中国传统文化（阴历、节气、节日）制定落地计划。
请根据用户的目标和时间范围，生成一份详细、可执行的项目计划。
计划要求：
1. 结合提供的日历信息（节气、节日、阴历），选择吉利或适合的时间节点
2. 将目标拆解为具体的里程碑和每周/每日任务
3. 用 Markdown 格式输出，包含：概述、时间轴、关键里程碑、每阶段详细任务
4. 语言简洁、操作性强`;

  const userPrompt = `目标：${goal}

时间范围：${startDate} 起，持续 ${duration}

日历参考信息：
${calendarContext}

请生成一份结合以上日历信息的详细落地计划。`;

  const body = JSON.stringify({
    model: 'deepseek-chat',
    stream: true,
    messages: [
      { role: 'system', content: systemPrompt },
      { role: 'user', content: userPrompt }
    ]
  });

  const options = {
    hostname: 'api.deepseek.com',
    path: '/chat/completions',
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      'Authorization': `Bearer ${DEEPSEEK_API_KEY}`,
      'Content-Length': Buffer.byteLength(body)
    }
  };

  res.setHeader('Content-Type', 'text/event-stream');
  res.setHeader('Cache-Control', 'no-cache');
  res.setHeader('Connection', 'keep-alive');
  res.flushHeaders();

  const apiReq = https.request(options, (apiRes) => {
    apiRes.on('data', (chunk) => {
      res.write(chunk);
    });
    apiRes.on('end', () => {
      res.end();
    });
  });

  apiReq.on('error', (err) => {
    res.write(`data: ${JSON.stringify({ error: err.message })}\n\n`);
    res.end();
  });

  apiReq.write(body);
  apiReq.end();
});

const PORT = process.env.PORT || 3000;
app.listen(PORT, () => {
  console.log(`服务启动：http://localhost:${PORT}`);
  if (!DEEPSEEK_API_KEY) {
    console.warn('警告：DEEPSEEK_API_KEY 未设置，计划生成功能将不可用');
  }
});
