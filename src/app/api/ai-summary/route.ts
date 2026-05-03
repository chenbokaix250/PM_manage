import { NextRequest, NextResponse } from 'next/server'

interface Evaluation {
  name: string
  score: number
  level: string
  evaluation: string
  suggestions: string
  trends?: string[]
  risks?: string[]
  highlights?: string[]
  internalRanking?: { name: string; score: number; tasksCompleted: number; level: string }[]
}

const baseUrl = process.env.MINIMAX_BASE_URL || 'https://api.minimax.chat/v1'
const authToken = process.env.MINIMAX_API_KEY || ''
const model = process.env.MINIMAX_MODEL || 'MiniMax-M2.7'

async function callMiniMaxAI(prompt: string): Promise<string> {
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

    if (!response.ok) {
      const errorData = await response.json().catch(() => ({}))
      console.error('MiniMax API error:', response.status, errorData)
      throw new Error(`API error: ${response.status}`)
    }

    const data = await response.json()
    return data.choices?.[0]?.message?.content || ''
  } catch (error) {
    console.error('MiniMax API call failed:', error)
    throw error
  }
}

function generateMockAnalysis(data: any, type: string): Evaluation[] {
  if (type === 'teams_ranking') {
    return data.teams.map((t: any, idx: number) => {
      const baseScore = t.score || 70
      const adjustedScore = Math.max(45, Math.min(95, baseScore - idx * 2 + Math.floor(Math.random() * 6)))

      let level: string
      let evaluation: string
      if (adjustedScore >= 85) {
        level = '优秀'
        evaluation = '团队表现卓越，协作高效，人均产出远超预期'
      } else if (adjustedScore >= 75) {
        level = '良好'
        evaluation = '团队运作正常，成员配合默契，任务完成质量高'
      } else if (adjustedScore >= 65) {
        level = '一般'
        evaluation = '团队整体稳定，但存在配合上的提升空间'
      } else {
        level = '需改进'
        evaluation = '团队面临较大压力，成员负荷不均，需要优化分工'
      }

      const internalRanking = t.members && t.members.length > 0
        ? t.members.map((member: string, memberIdx: number) => {
            const memberScore = Math.max(50, Math.min(95, adjustedScore - memberIdx * 5 + Math.floor(Math.random() * 10)))
            let memberLevel = '良好'
            if (memberScore >= 85) memberLevel = '优秀'
            else if (memberScore < 65) memberLevel = '需改进'
            return {
              name: member,
              score: Math.round(memberScore),
              tasksCompleted: Math.max(0, Math.floor((t.completedTasks || 0) * (memberIdx === 0 ? 0.4 : 0.15 + Math.random() * 0.15))),
              level: memberLevel,
            }
          }).sort((a: any, b: any) => b.score - a.score)
        : []

      return {
        name: t.name,
        score: Math.round(adjustedScore),
        level,
        evaluation,
        suggestions: adjustedScore >= 80
          ? '建议总结优秀实践，推广成功经验，挑战更高目标'
          : adjustedScore >= 65
          ? '建议增加团队培训，优化工作流程，加强沟通协调'
          : '建议优化任务分配，提升成员能力，改善协作模式',
        highlights: t.completedTasks >= 5 ? ['完成任务多', '效率出众', '质量合格'] : t.completedTasks >= 3 ? ['完成任务适中', '节奏稳定', '配合良好'] : ['任务较少', '需提升效率', '加强沟通'],
        risks: t.blockedTasks > 0 ? ['存在阻塞任务', '协作有待加强', '可能影响交付'] : ['暂无阻塞', '流程顺畅', '状态良好'],
        internalRanking,
      }
    })
  }

  if (type === 'projects_ranking') {
    return data.projects.map((p: any, idx: number) => {
      const baseScore = p.score || 70
      const adjustedScore = Math.max(45, Math.min(95, baseScore - idx * 3 + Math.floor(Math.random() * 8)))

      let level: string
      let evaluation: string
      if (adjustedScore >= 85) {
        level = '优秀'
        evaluation = '项目进展优秀，超额完成目标，关键指标持续领先'
      } else if (adjustedScore >= 75) {
        level = '良好'
        evaluation = '项目进度正常，团队协作高效，各项指标达标'
      } else if (adjustedScore >= 65) {
        level = '一般'
        evaluation = '项目进度略有延迟，需要加强资源调配和进度管控'
      } else {
        level = '需改进'
        evaluation = '项目面临较大挑战，进度严重滞后，需要紧急干预'
      }

      return {
        name: p.name,
        score: Math.round(adjustedScore),
        level,
        evaluation,
        suggestions: adjustedScore >= 80
          ? '建议保持当前节奏，关注细节优化，可以适当扩展功能范围'
          : adjustedScore >= 65
          ? '建议定期回顾进度，加强团队协作，及时解决阻塞问题'
          : '建议召开专项会议，分析滞后原因，增加资源投入，优先保障关键路径',
        trends: adjustedScore >= 80 ? ['进度超前', '质量优良', '团队稳定'] : adjustedScore >= 65 ? ['进度正常', '风险可控', '稳步推进'] : ['进度落后', '资源紧张', '需要关注'],
        risks: p.blockedTasks > 0 || p.overdueTasks > 0 ? [`${p.blockedTasks}个任务阻塞`, `${p.overdueTasks}个任务逾期`, '存在延期风险'] : ['暂无明显风险', '整体可控'],
      }
    })
  }

  return []
}

async function analyzeWithAI(data: any, type: string): Promise<Evaluation[]> {
  const isTeams = type === 'teams_ranking'
  const isProjects = type === 'projects_ranking'

  const prompt = `你是一个项目管理AI分析助手。请分析以下${isTeams ? '团队' : '项目'}数据，给出评分、评价和建议。

数据：
${JSON.stringify(data, null, 2)}

请以JSON格式返回分析结果数组，每个元素包含：
- name: ${isTeams ? '团队' : '项目'}名称
- score: 综合评分 (0-100)
- level: 评级 (优秀/良好/一般/需改进)
- evaluation: 详细评价
- suggestions: 改进建议（数组）
- highlights: 亮点列表（数组）
- risks: 风险点列表（数组）
${isTeams ? '- internalRanking: 团队成员排名数组，每个元素包含name/score/tasksCompleted/level' : ''}

只返回JSON数组，不要其他文字。`

  try {
    const content = await callMiniMaxAI(prompt)
    const jsonMatch = content.match(/\[[\s\S]*\]/)
    if (jsonMatch) {
      const result = JSON.parse(jsonMatch[0])
      if (Array.isArray(result)) {
        return result
      }
      // 如果返回的是对象但包含teams或projects数组，提取那个数组
      if (result.teams && Array.isArray(result.teams)) {
        return result.teams
      }
      if (result.projects && Array.isArray(result.projects)) {
        return result.projects
      }
      // 否则包装成数组
      return [result]
    }
    throw new Error('No JSON array found in response')
  } catch (error) {
    console.log('AI call failed, using mock data:', error)
    return generateMockAnalysis(data, type)
  }
}

export async function POST(request: NextRequest) {
  try {
    const { summary } = await request.json()

    const hasProjects = summary?.projects && summary.projects.length > 0
    const hasTeams = summary?.teams && summary.teams.length > 0
    const isSingleTeam = summary?.type === 'team' && !hasTeams
    const isSingleProject = summary?.type === 'project' && !hasProjects

    let evaluations: Evaluation[] = []

    if (hasProjects) {
      evaluations = await analyzeWithAI({ projects: summary.projects }, 'projects_ranking')
    } else if (hasTeams) {
      evaluations = await analyzeWithAI({ teams: summary.teams }, 'teams_ranking')
    } else if (isSingleTeam) {
      evaluations = await analyzeWithAI({ teams: [summary] }, 'teams_ranking')
    } else if (isSingleProject || summary?.projectName || summary?.teamName) {
      const totalTasks = summary.totalTasks || 5
      const completed = summary.completed || 0
      const score = Math.round((completed / totalTasks) * 100)

      let level: string
      let evaluation: string
      if (score >= 85) { level = '优秀'; evaluation = '项目整体进展出色' }
      else if (score >= 70) { level = '良好'; evaluation = '项目进展顺利' }
      else if (score >= 55) { level = '一般'; evaluation = '项目进展一般' }
      else { level = '需改进'; evaluation = '项目进展滞后' }

      evaluations = [{
        name: summary.projectName || summary.teamName || '分析对象',
        score,
        level,
        evaluation,
        suggestions: score >= 65 ? '注意进度管控' : '建议紧急分析问题',
      }]
    } else {
      evaluations = [{
        name: '分析对象',
        score: 78,
        level: '良好',
        evaluation: '整体表现良好',
        suggestions: '建议持续改进',
      }]
    }

    return NextResponse.json({ evaluations })
  } catch (error) {
    console.error('AI summary error:', error)
    return NextResponse.json({
      evaluations: [{
        name: '分析',
        score: 75,
        level: '良好',
        evaluation: '整体表现良好',
        suggestions: '继续保持',
      }]
    })
  }
}