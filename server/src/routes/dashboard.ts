import { Router } from 'express';
import { getState } from '../db/index.js';
import { requireAuth, type AuthenticatedRequest } from '../middleware/auth.js';
import { getRecommendationProvider } from '../services/recommendationService.js';
import { evaluateEligibility } from '../services/eligibilityService.js';

const router = Router();

function computeStudentCompletion(profile: ReturnType<typeof getState>['studentProfiles'][number] | null, portfolioCount: number): number {
  if (!profile) return 10;
  let score = 0;
  const checks = [
    Boolean(profile.college),
    Boolean(profile.degree),
    Boolean(profile.headline),
    Boolean(profile.bio),
    profile.skills.length >= 2,
    profile.interests.length >= 1,
    profile.age !== null,
    Boolean(profile.state),
    Boolean(profile.qualification),
    portfolioCount >= 1,
  ];
  for (const c of checks) if (c) score += 10;
  return score;
}

router.get('/', requireAuth, async (req: AuthenticatedRequest, res) => {
  const state = getState();
  const userId = req.user!.id;

  if (req.user!.role === 'student') {
    const profile = state.studentProfiles.find((s) => s.userId === userId) || null;
    const myApps = state.applications.filter((a) => a.studentId === userId);
    const portfolioItems = state.portfolios.filter((p) => p.studentId === userId);
    const openProjects = state.projects.filter((p) => p.status === 'open');
    const activeProjects = state.projects.filter(
      (p) => p.selectedStudentId === userId && p.status === 'in_progress'
    );
    const completedProjects = myApps.filter((a) => a.status === 'Completed').length;

    const provider = getRecommendationProvider();
    const scored = await provider.scoreProjects(profile, openProjects, completedProjects);
    const topRecs = scored.slice(0, 4).map((rec) => {
      const p = openProjects.find((x) => x.id === rec.projectId)!;
      const biz = state.businessProfiles.find((b) => b.userId === p.businessId);
      return {
        ...rec,
        project: {
          ...p,
          clientName: biz?.businessName || 'Local Client',
          hasApplied: myApps.some((a) => a.projectId === p.id),
        },
      };
    });

    const govMatches = state.govOpportunities
      .filter((o) => o.isActive)
      .map((o) => ({ opportunity: o, match: evaluateEligibility(profile, o) }));
    const potentiallyEligibleCount = govMatches.filter(
      (g) => g.match.result === 'potentially_eligible'
    ).length;

    const statusBreakdown = ['Pending', 'Under Review', 'Accepted', 'Rejected', 'Completed'].map(
      (status) => ({
        status,
        count: myApps.filter((a) => a.status === status).length,
      })
    );

    const categoryMap = new Map<string, number>();
    for (const p of openProjects) {
      categoryMap.set(p.category, (categoryMap.get(p.category) || 0) + 1);
    }
    const categoryDistribution = Array.from(categoryMap.entries()).map(([category, count]) => ({
      category,
      count,
    }));

    const recentActivity = [
      ...myApps.slice(0, 3).map((a) => {
        const proj = state.projects.find((p) => p.id === a.projectId);
        return {
          id: `app-${a.id}`,
          title: `Application ${a.status}`,
          description: proj?.title || 'Project',
          date: a.updatedAt,
          type: 'application',
        };
      }),
      ...state.notifications
        .filter((n) => n.userId === userId)
        .slice(0, 3)
        .map((n) => ({
          id: `notif-${n.id}`,
          title: n.title,
          description: n.message,
          date: n.createdAt,
          type: n.type,
        })),
    ]
      .sort((a, b) => b.date.localeCompare(a.date))
      .slice(0, 6);

    return res.json({
      role: 'student',
      stats: {
        profileCompletion: computeStudentCompletion(profile, portfolioItems.length),
        availableOpportunities: openProjects.length,
        totalApplications: myApps.length,
        activeProjects: activeProjects.length,
        completedProjects,
        portfolioCount: portfolioItems.length,
        govEligibleCount: potentiallyEligibleCount,
        totalGovOpportunities: govMatches.length,
      },
      recommendedProjects: topRecs,
      govHighlights: govMatches.slice(0, 3),
      statusBreakdown,
      categoryDistribution,
      recentActivity,
    });
  }

  if (req.user!.role === 'business') {
    const myProjects = state.projects.filter((p) => p.businessId === userId);
    const projectIds = new Set(myProjects.map((p) => p.id));
    const receivedApps = state.applications.filter((a) => projectIds.has(a.projectId));

    const statusBreakdown = ['Pending', 'Under Review', 'Accepted', 'Rejected', 'Completed'].map(
      (status) => ({
        status,
        count: receivedApps.filter((a) => a.status === status).length,
      })
    );

    const projectStats = [
      { status: 'Open', count: myProjects.filter((p) => p.status === 'open').length },
      { status: 'In Progress', count: myProjects.filter((p) => p.status === 'in_progress').length },
      { status: 'Completed', count: myProjects.filter((p) => p.status === 'completed').length },
    ];

    const recentApplications = receivedApps
      .sort((a, b) => b.createdAt.localeCompare(a.createdAt))
      .slice(0, 5)
      .map((a) => {
        const stu = state.users.find((u) => u.id === a.studentId);
        const proj = myProjects.find((p) => p.id === a.projectId);
        return {
          id: a.id,
          projectId: a.projectId,
          projectTitle: proj?.title || 'Project',
          studentName: stu?.fullName || 'Student',
          studentUsername: stu?.username || '',
          status: a.status,
          createdAt: a.createdAt,
        };
      });

    return res.json({
      role: 'business',
      stats: {
        totalProjects: myProjects.length,
        openProjects: myProjects.filter((p) => p.status === 'open').length,
        activeProjects: myProjects.filter((p) => p.status === 'in_progress').length,
        completedProjects: myProjects.filter((p) => p.status === 'completed').length,
        totalApplications: receivedApps.length,
        pendingReview: receivedApps.filter(
          (a) => a.status === 'Pending' || a.status === 'Under Review'
        ).length,
      },
      statusBreakdown,
      projectStats,
      recentApplications,
      myProjects: myProjects.slice(0, 5),
    });
  }

  // Admin dashboard
  return res.json({
    role: 'admin',
    stats: {
      totalUsers: state.users.length,
      students: state.users.filter((u) => u.role === 'student').length,
      businesses: state.users.filter((u) => u.role === 'business').length,
      totalProjects: state.projects.length,
      openProjects: state.projects.filter((p) => p.status === 'open').length,
      totalApplications: state.applications.length,
      govOpportunities: state.govOpportunities.length,
      openReports: state.reports.filter((r) => r.status === 'open').length,
    },
    projectDistribution: ['open', 'in_progress', 'completed', 'flagged'].map((st) => ({
      status: st,
      count: state.projects.filter((p) => p.status === st).length,
    })),
  });
});

export default router;
