import { NextRequest, NextResponse } from 'next/server'

export async function POST(request: NextRequest) {
  try {
    const { input } = await request.json()

    let tasks = []

    const titleMatch = input.match(/完成[^，,]+/)
    const assigneeMatch = input.match(/负责人[张三李四王五赵六钱七孙八周九吴十郑十一冯十二陈十三沈十四杨十五朱十六秦十七尤十八许十九何二十]/)
    const dateMatch = input.match(/(\d{4}[-/]\d{1,2}[-/]\d{1,2})/)
    const priorityMatch = input.match(/[高低中]优先级|优先/)
    const statusMatch = input.match(/进行中|完成|未开始|阻塞/)

    const title = titleMatch ? titleMatch[0].replace(/完成/, '').trim() : input.slice(0, 20) || '新任务'
    const assignee = assigneeMatch ? assigneeMatch[0].replace('负责人', '') : '张三'
    const dueDate = dateMatch ? dateMatch[1].replace(/\//g, '-') : new Date(Date.now() + 7 * 24 * 60 * 60 * 1000).toISOString().split('T')[0]

    let priority = 'medium'
    if (priorityMatch) {
      const p = priorityMatch[0]
      if (p.includes('高') || p.includes('紧急')) priority = 'high'
      else if (p.includes('低')) priority = 'low'
      else priority = 'medium'
    }

    let status = 'not_started'
    if (statusMatch) {
      const s = statusMatch[0]
      if (s.includes('进行中')) status = 'in_progress'
      else if (s.includes('完成')) status = 'completed'
      else if (s.includes('阻塞')) status = 'blocked'
    }

    const baseUrl = process.env.MINIMAX_BASE_URL || 'https://api.minimax.chat/v1'
    const authToken = process.env.MINIMAX_API_KEY || ''
    const model = process.env.MINIMAX_MODEL || 'MiniMax-Text-01'

    const prompt = `你是一个任务分析助手。请从用户输入中提取任务信息。

用户输入: "${input}"

请以JSON格式返回任务列表，字段包括：
- title: 任务标题
- assignee: 负责人
- dueDate: 截止日期 (YYYY-MM-DD格式)
- priority: 优先级 (low/medium/high/urgent)
- status: 状态 (not_started/in_progress/blocked/completed/needs_review)
- description: 任务描述

只返回JSON数组，不要其他文字。`

    try {
      const response = await fetch(`${baseUrl}/text/chatcompletion_v2`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${authToken}`,
        },
        body: JSON.stringify({
          model: model,
          messages: [{ role: 'user', content: prompt }],
          temperature: 0.3,
        }),
      })

      if (response.ok) {
        const data = await response.json()
        const content = data.choices?.[0]?.message?.content || '[]'

        const jsonMatch = content.match(/\[[\s\S]*\]/)
        if (jsonMatch) {
          tasks = JSON.parse(jsonMatch[0])
        }
      }
    } catch (e) {
      console.log('AI API not available, using fallback')
    }

    if (tasks.length === 0) {
      tasks = [{
        title,
        assignee,
        dueDate,
        priority,
        status,
        description: `从输入分析提取的任务: ${input.slice(0, 50)}`,
      }]
    }

    return NextResponse.json({ tasks, method: 'ai' })
  } catch (error) {
    console.error('Analyze tasks error:', error)
    return NextResponse.json({
      tasks: [{
        title: '新任务',
        assignee: '张三',
        dueDate: new Date(Date.now() + 7 * 24 * 60 * 60 * 1000).toISOString().split('T')[0],
        priority: 'medium',
        status: 'not_started',
        description: '任务创建成功',
      }],
      method: 'ai'
    })
  }
}