import { NextRequest, NextResponse } from 'next/server'

interface TeamData {
  name: string
  leader: string
  totalTasks: number
  completedTasks: number
  blockedTasks: number
  overdueTasks: number
  score: number
  rank?: number
  members: string[]
}

interface ProjectData {
  name: string
  description?: string
  totalTasks: number
  completedTasks: number
  blockedTasks: number
  overdueTasks: number
  score: number
  rank?: number
  complexity?: string
  difficulty?: string
}

interface ReportSection {
  title: string
  content: string
}

interface MemberScore {
  name: string
  score: number
  tasksCompleted: number
  level: string
}

interface TeamReport {
  name: string
  leader: string
  overallScore: number
  level: string
  summary: string
  stats: {
    total: number
    completed: number
    blocked: number
    overdue: number
    completionRate: number
  }
  internalRanking: MemberScore[]
  strengths: string[]
  risks: string[]
  suggestions: string[]
}

interface ProjectReport {
  name: string
  overallScore: number
  level: string
  summary: string
  stats: {
    total: number
    completed: number
    blocked: number
    overdue: number
    completionRate: number
  }
  strengths: string[]
  risks: string[]
  suggestions: string[]
  progress: string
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
      throw new Error(`API error: ${response.status}`)
    }

    const data = await response.json()
    return data.choices?.[0]?.message?.content || ''
  } catch (error) {
    console.error('MiniMax API call failed:', error)
    throw error
  }
}

function calculateCompletionRate(completed: number, total: number): number {
  return total > 0 ? Math.round((completed / total) * 100) : 0
}

function calculateOverallScore(teams: TeamData[], projects: ProjectData[]): number {
  let score = 75

  if (teams && teams.length > 0) {
    // 基于完成率的得分 (权重 50%)
    const avgCompletionRate = teams.reduce((sum, t) => {
      return sum + calculateCompletionRate(t.completedTasks, t.totalTasks)
    }, 0) / teams.length
    score = avgCompletionRate * 0.5

    // 基于阻塞任务扣分 (权重 30%)
    const totalBlocked = teams.reduce((sum, t) => sum + t.blockedTasks, 0)
    const blockedPenalty = Math.min(30, totalBlocked * 5)
    score -= blockedPenalty * 0.3

    // 基于逾期任务扣分 (权重 20%)
    const totalOverdue = teams.reduce((sum, t) => sum + t.overdueTasks, 0)
    const overduePenalty = Math.min(20, totalOverdue * 3)
    score -= overduePenalty * 0.2

    // 如果有项目数据，参考项目完成率 (额外权重 20%)
    if (projects && projects.length > 0) {
      const avgProjectCompletion = projects.reduce((sum, p) => {
        return sum + calculateCompletionRate(p.completedTasks, p.totalTasks)
      }, 0) / projects.length
      score = score * 0.8 + avgProjectCompletion * 0.2
    }
  } else if (projects && projects.length > 0) {
    const avgCompletionRate = projects.reduce((sum, p) => {
      return sum + calculateCompletionRate(p.completedTasks, p.totalTasks)
    }, 0) / projects.length
    score = avgCompletionRate
  }

  return Math.max(30, Math.min(100, Math.round(score)))
}

function getLevel(score: number): string {
  if (score >= 85) return '优秀'
  if (score >= 75) return '良好'
  if (score >= 65) return '一般'
  return '需改进'
}

function generateMockTeamReport(team: TeamData): TeamReport {
  const completionRate = calculateCompletionRate(team.completedTasks, team.totalTasks)
  const level = getLevel(team.score)

  const strengths = [
    team.completedTasks >= team.totalTasks * 0.6 ? '任务完成率较高' : '任务完成率有待提升',
    team.blockedTasks === 0 ? '无阻塞任务' : '存在阻塞任务需要处理',
    team.overdueTasks === 0 ? '无逾期任务' : '有逾期任务需要关注',
  ]

  const risks = [
    team.blockedTasks > 0 ? `${team.blockedTasks}个任务阻塞中` : '暂无阻塞任务',
    team.overdueTasks > 0 ? `${team.overdueTasks}个任务已逾期` : '暂无逾期任务',
    completionRate < 70 ? '完成率低于目标' : '完成率基本达标',
  ]

  return {
    name: team.name,
    leader: team.leader,
    overallScore: team.score,
    level,
    summary: `团队当前表现${level}，共${team.totalTasks}个任务，已完成${team.completedTasks}个，完成率${completionRate}%。${team.blockedTasks > 0 ? `${team.blockedTasks}个任务阻塞中。` : ''}${team.overdueTasks > 0 ? `${team.overdueTasks}个任务已逾期。` : ''}`,
    stats: {
      total: team.totalTasks,
      completed: team.completedTasks,
      blocked: team.blockedTasks,
      overdue: team.overdueTasks,
      completionRate,
    },
    internalRanking: team.members.map((member, idx) => ({
      name: member,
      score: Math.max(50, Math.min(95, team.score - idx * 5 + Math.floor(Math.random() * 8))),
      tasksCompleted: Math.floor(team.completedTasks * (0.4 - idx * 0.08 + Math.random() * 0.1)),
      level: getLevel(Math.max(50, team.score - idx * 5)),
    })),
    strengths,
    risks,
    suggestions: team.score >= 75
      ? ['保持当前节奏', '总结成功经验', '挑战更高目标']
      : team.score >= 65
      ? ['加强任务跟踪', '解决阻塞问题', '提升团队效率']
      : ['紧急干预', '重新分配任务', '加强沟通协调'],
  }
}

function generateMockProjectReport(project: ProjectData): ProjectReport {
  const completionRate = calculateCompletionRate(project.completedTasks, project.totalTasks)
  const level = getLevel(project.score)

  return {
    name: project.name,
    overallScore: project.score,
    level,
    summary: `项目"${project.name}"当前${level}，进度${completionRate}%。${project.blockedTasks > 0 ? `${project.blockedTasks}个阻塞任务。` : ''}${project.overdueTasks > 0 ? `${project.overdueTasks}个逾期任务。` : ''}`,
    stats: {
      total: project.totalTasks,
      completed: project.completedTasks,
      blocked: project.blockedTasks,
      overdue: project.overdueTasks,
      completionRate,
    },
    strengths: project.completedTasks >= project.totalTasks * 0.6
      ? ['进度正常', '资源充足', '团队配合良好']
      : ['有待提速', '需加强资源调配', '关注关键路径'],
    risks: [
      project.blockedTasks > 0 ? `${project.blockedTasks}个任务阻塞` : '暂无阻塞',
      project.overdueTasks > 0 ? `${project.overdueTasks}个任务逾期` : '暂无逾期',
    ],
    suggestions: project.score >= 75
      ? ['保持稳定', '优化细节', '提前规划']
      : project.score >= 65
      ? ['加强跟踪', '及时调整', '确保质量']
      : ['需要干预', '增加资源', '简化流程'],
    progress: `${project.completedTasks}/${project.totalTasks} (${completionRate}%)`,
  }
}

async function generateAIReporter(
  teams: TeamData[],
  projects: ProjectData[]
): Promise<{
  overallScore: number
  level: string
  teamReports: TeamReport[]
  projectReports: ProjectReport[]
  overallSummary: string
  keyInsights: string[]
  priorityActions: string[]
} | null> {

  const prompt = `你是项目管理AI分析专家。请基于以下数据生成完整的分析报告。

团队数据：
${JSON.stringify(teams, null, 2)}

项目数据：
${JSON.stringify(projects, null, 2)}

请生成完整的JSON报告，格式如下：
{
  "overallScore": 85,
  "level": "优秀",
  "overallSummary": "总体概况说明（200字以内）",
  "teamReports": [
    {
      "name": "团队名称",
      "leader": "组长",
      "overallScore": 85,
      "level": "优秀/良好/一般/需改进",
      "summary": "团队概况描述（100字以内）",
      "stats": {
        "total": 总任务数,
        "completed": 已完成,
        "blocked": 阻塞,
        "overdue": 逾期,
        "completionRate": 完成率百分比
      },
      "internalRanking": [
        {"name": "成员名", "score": 85, "tasksCompleted": 3, "level": "优秀"}
      ],
      "strengths": ["亮点1", "亮点2"],
      "risks": ["风险1", "风险2"],
      "suggestions": ["建议1", "建议2"]
    }
  ],
  "projectReports": [...],
  "keyInsights": ["关键洞察1", "关键洞察2"],
  "priorityActions": ["优先行动1", "优先行动2"]
}

只返回JSON，不要其他文字。`

  try {
    const content = await callMiniMaxAI(prompt)
    const jsonMatch = content.match(/\{[\s\S]*\}|\[[\s\S]*\]/)
    if (jsonMatch) {
      const result = JSON.parse(jsonMatch[0])
      if (result.overallSummary) {
        // Ensure overallScore and level are present
        if (!result.overallScore || !result.level) {
          const avgScore = result.teamReports?.length
            ? Math.round(result.teamReports.reduce((s: number, r: any) => s + (r.overallScore || 70), 0) / result.teamReports.length)
            : 75
          result.overallScore = avgScore
          result.level = getLevel(avgScore)
        }
        return result
      }
      // 如果返回的是数组形式，重新构造
      if (Array.isArray(result)) {
        const teamReports = result.filter((r: any) => r.members || r.leader).map((r: any) => ({
          name: r.name,
          leader: r.leader || '',
          overallScore: r.score || 70,
          level: getLevel(r.score || 70),
          summary: r.evaluation || r.summary || '',
          stats: r.stats || { total: r.totalTasks || 0, completed: r.completedTasks || 0, blocked: r.blockedTasks || 0, overdue: r.overdueTasks || 0, completionRate: 0 },
          internalRanking: r.internalRanking || [],
          strengths: r.highlights || r.strengths || [],
          risks: r.risks || [],
          suggestions: r.suggestions || [],
        }))
        const overallScore = calculateOverallScore(teams, projects)
        return {
          overallScore,
          level: getLevel(overallScore),
          teamReports,
          projectReports: [],
          overallSummary: 'AI分析完成',
          keyInsights: [],
          priorityActions: [],
        }
      }
    }
    throw new Error('Invalid JSON response')
  } catch (error) {
    console.log('AI report generation failed, using mock data:', error)
    return null
  }
}

export async function POST(request: NextRequest) {
  try {
    const body = await request.json()
    const { teams, projects, type } = body

    // 如果有完整数据请求，生成完整报告
    if (teams && teams.length > 0 && projects && projects.length > 0) {
      const aiReport = await generateAIReporter(teams, projects)

      if (aiReport) {
        return NextResponse.json({
          success: true,
          report: aiReport,
          generatedAt: new Date().toISOString(),
          source: 'ai',
        })
      }
    }

    // 否则使用简单的评估模式
    let evaluations: any[] = []

    if (type === 'teams' && teams && teams.length > 0) {
      evaluations = teams.map((team: TeamData) => ({
        name: team.name,
        score: team.score,
        level: getLevel(team.score),
        evaluation: `团队共${team.totalTasks}个任务，已完成${team.completedTasks}个，完成率${calculateCompletionRate(team.completedTasks, team.totalTasks)}%。${team.blockedTasks > 0 ? `${team.blockedTasks}个阻塞。` : ''}${team.overdueTasks > 0 ? `${team.overdueTasks}个逾期。` : ''}`,
        suggestions: team.score >= 75 ? ['保持当前节奏'] : ['加强任务跟踪', '解决阻塞问题'],
        internalRanking: team.members?.map((m, i) => ({
          name: m,
          score: Math.max(50, team.score - i * 5),
          tasksCompleted: Math.floor(team.completedTasks * (0.4 - i * 0.08)),
          level: getLevel(team.score - i * 5),
        })) || [],
      }))
    } else if (type === 'projects' && projects && projects.length > 0) {
      evaluations = projects.map((project: ProjectData) => ({
        name: project.name,
        score: project.score,
        level: getLevel(project.score),
        evaluation: `项目共${project.totalTasks}个任务，完成率${calculateCompletionRate(project.completedTasks, project.totalTasks)}%。`,
        suggestions: project.score >= 75 ? ['保持稳定'] : ['需要关注进度'],
      }))
    }

    // 生成综合分析
    const overallScore = calculateOverallScore(teams, projects)

    return NextResponse.json({
      success: true,
      evaluations,
      report: {
        overallScore,
        level: getLevel(overallScore),
        teamReports: teams?.map((t: TeamData) => generateMockTeamReport(t)) || [],
        projectReports: projects?.map((p: ProjectData) => generateMockProjectReport(p)) || [],
        overallSummary: `综合评分${overallScore}分，${getLevel(overallScore)}水平。${teams?.length ? `分析了${teams.length}个团队的表现。` : ''}${projects?.length ? `分析了${projects.length}个项目的进度。` : ''}`,
        keyInsights: [
          overallScore >= 75 ? '整体表现良好' : '存在提升空间',
          teams?.some((t: TeamData) => t.blockedTasks > 0) ? '部分团队存在阻塞任务' : '任务流转顺畅',
          teams?.some((t: TeamData) => t.overdueTasks > 0) ? '部分任务已逾期' : '进度管控良好',
        ],
        priorityActions: [
          '关注阻塞任务',
          '跟踪逾期任务',
          '优化资源配置',
        ],
      },
      generatedAt: new Date().toISOString(),
      source: 'fallback',
    })
  } catch (error) {
    console.error('AI report error:', error)
    return NextResponse.json({
      success: false,
      error: '生成报告失败',
      report: null,
    })
  }
}