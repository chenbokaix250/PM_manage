import { NextRequest, NextResponse } from 'next/server'

export async function POST(request: NextRequest) {
  try {
    const { projects, teams, period } = await request.json()

    const projectScores = projects?.map((p: any) => p.score || 70) || []
    const teamScores = teams?.map((t: any) => t.score || 70) || []

    const avgProjectScore = projectScores.length > 0
      ? Math.round(projectScores.reduce((a: number, b: number) => a + b, 0) / projectScores.length)
      : 75
    const avgTeamScore = teamScores.length > 0
      ? Math.round(teamScores.reduce((a: number, b: number) => a + b, 0) / teamScores.length)
      : 75

    const overallScore = Math.round((avgProjectScore * 0.6 + avgTeamScore * 0.4))

    let healthStatus: string
    let overallEvaluation: string
    let keyInsights: string[] = []
    let recommendations: string[] = []
    let projectSummary: any = {}
    let teamSummary: any = {}

    if (overallScore >= 80) {
      healthStatus = '优秀'
      overallEvaluation = '整体项目状态非常健康，团队协作高效，各项工作稳步推进，超额完成阶段性目标'
      keyInsights = [
        '项目进度整体超前，关键里程碑均按时达成',
        '团队协作顺畅，跨组沟通高效',
        '资源利用率高，人均产出超出预期',
        '风险管控到位，未出现重大问题',
      ]
      recommendations = [
        '建议总结优秀经验，形成最佳实践文档',
        '可以适度扩展项目范围，探索新机会',
        '关注团队成长，提供更多发展机会',
      ]
    } else if (overallScore >= 70) {
      healthStatus = '良好'
      overallEvaluation = '项目状态良好，团队运作正常，各项指标达到预期目标，继续保持当前节奏'
      keyInsights = [
        '项目进度符合预期，无重大延误',
        '团队状态稳定，成员各司其职',
        '资源分配合理，工作负荷均衡',
      ]
      recommendations = [
        '继续保持当前工作节奏',
        '注意细节优化，进一步提升质量',
        '定期回顾进展，及时发现并解决问题',
      ]
    } else if (overallScore >= 60) {
      healthStatus = '一般'
      overallEvaluation = '项目状态中等，存在一些挑战需要关注，建议加强管理和资源调配'
      keyInsights = [
        '部分项目进度略有滞后',
        '存在阻塞任务需要关注',
        '团队协作有提升空间',
      ]
      recommendations = [
        '建议召开项目进度会议，分析滞后原因',
        '加强资源调配，优先保障关键路径',
        '增加团队沟通频率，及时同步信息',
        '建立风险预警机制，提前应对问题',
      ]
    } else {
      healthStatus = '需改进'
      overallEvaluation = '项目面临较大挑战，多个项目进度滞后，需要紧急干预和资源调整'
      keyInsights = [
        '多个项目存在严重延期风险',
        '团队负荷不均，部分成员压力过大',
        '资源缺口明显，需要紧急补充',
        '沟通协作存在障碍，需加强协调',
      ]
      recommendations = [
        '建议召开专项会议，分析核心问题',
        '紧急调配资源，优先保证关键项目',
        '简化流程，提高决策效率',
        '每日站会同步进度，快速解决问题',
      ]
    }

    if (projects && projects.length > 0) {
      const completedProjects = projects.filter((p: any) => (p.completedTasks || 0) / (p.totalTasks || 1) >= 0.7)
      const blockedProjects = projects.filter((p: any) => p.blockedTasks > 0)
      projectSummary = {
        total: projects.length,
        completed: completedProjects.length,
        blocked: blockedProjects.length,
        avgScore: avgProjectScore,
        topProject: projects.reduce((best: any, p: any) => (p.score || 0) > (best?.score || 0) ? p : best, projects[0]),
        problemProjects: blockedProjects.slice(0, 2),
      }
    }

    if (teams && teams.length > 0) {
      const topTeams = [...teams].sort((a: any, b: any) => (b.score || 0) - (a.score || 0)).slice(0, 3)
      const needsHelpTeams = teams.filter((t: any) => t.blockedTasks > 0 || t.overdueTasks > 0)
      teamSummary = {
        total: teams.length,
        topPerformers: topTeams.map((t: any) => ({ name: t.name, leader: t.leader, score: t.score })),
        needsAttention: needsHelpTeams.slice(0, 2),
        avgScore: avgTeamScore,
      }
    }

    return NextResponse.json({
      summary: {
        period: period || '本周',
        overallScore,
        healthStatus,
        overallEvaluation,
        keyInsights,
        recommendations,
        projectSummary,
        teamSummary,
        generatedAt: new Date().toISOString(),
      }
    })
  } catch (error) {
    console.error('AI overview error:', error)
    return NextResponse.json({
      summary: {
        overallScore: 72,
        healthStatus: '一般',
        overallEvaluation: '获取概览信息失败，请稍后重试',
        keyInsights: ['数据加载中'],
        recommendations: ['请稍后刷新页面'],
      }
    })
  }
}