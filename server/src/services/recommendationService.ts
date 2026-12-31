import { config } from '../config.js';
import type { ProjectRecord, StudentProfile } from '../types.js';

export interface ProjectRecommendation {
  projectId: string;
  matchScore: number; // 0 to 100
  matchLevel: 'Strong Match' | 'Good Match' | 'Potential Match' | 'Explore';
  matchedSkills: string[];
  missingSkills: string[];
  categoryAligned: boolean;
  reasons: string[];
  engine: 'rule-based' | 'ai-api';
  engineNote: string;
}

/**
 * Pluggable recommendation provider contract.
 * Currently uses transparent rule-based skill, category, and interest matching.
 * To connect a real LLM/AI recommendation API later, implement this interface
 * and switch `RECOMMENDATION_PROVIDER` in `.env`.
 */
export interface RecommendationProvider {
  readonly name: 'rule-based' | 'ai-api';
  scoreProjects(
    student: StudentProfile | null,
    projects: ProjectRecord[],
    completedProjectCount: number
  ): Promise<ProjectRecommendation[]>;
}

function normalize(value: string): string {
  return value.trim().toLowerCase();
}

function tokenMatch(a: string, b: string): boolean {
  const na = normalize(a);
  const nb = normalize(b);
  if (!na || !nb) return false;
  return na === nb || na.includes(nb) || nb.includes(na);
}

class RuleBasedRecommendationProvider implements RecommendationProvider {
  readonly name = 'rule-based' as const;

  async scoreProjects(
    student: StudentProfile | null,
    projects: ProjectRecord[],
    completedProjectCount: number
  ): Promise<ProjectRecommendation[]> {
    const skills = student?.skills ?? [];
    const interests = student?.interests ?? [];

    return projects
      .map((project) => {
        const reqSkills = project.requiredSkills || [];
        const matchedSkills = reqSkills.filter((req) =>
          skills.some((sk) => tokenMatch(sk, req))
        );
        const missingSkills = reqSkills.filter(
          (req) => !skills.some((sk) => tokenMatch(sk, req))
        );

        const skillRatio = reqSkills.length > 0 ? matchedSkills.length / reqSkills.length : 0.2;
        const skillPoints = Math.round(skillRatio * 60);

        const categoryAligned = interests.some(
          (interest) =>
            tokenMatch(interest, project.category) ||
            tokenMatch(interest, project.title) ||
            tokenMatch(interest, project.description)
        );
        const interestPoints = categoryAligned ? 25 : 0;

        let difficultyPoints = 10;
        if (project.difficulty === 'Beginner') {
          difficultyPoints = 15;
        } else if (project.difficulty === 'Intermediate') {
          difficultyPoints = completedProjectCount >= 1 || skills.length >= 3 ? 15 : 8;
        } else if (project.difficulty === 'Advanced') {
          difficultyPoints = completedProjectCount >= 2 || skills.length >= 5 ? 15 : 5;
        }

        const rawScore = Math.min(100, Math.max(0, skillPoints + interestPoints + difficultyPoints));
        const hasProfileData = skills.length > 0 || interests.length > 0;
        const matchScore = hasProfileData ? rawScore : Math.min(45, difficultyPoints + 20);

        const reasons: string[] = [];
        if (matchedSkills.length > 0) {
          reasons.push(
            `Matches ${matchedSkills.length} of ${reqSkills.length} required skill${reqSkills.length === 1 ? '' : 's'} (${matchedSkills.slice(0, 3).join(', ')})`
          );
        } else if (skills.length === 0) {
          reasons.push('Add skills to your profile to improve rule-based matching accuracy.');
        } else {
          reasons.push('Adjacent opportunity — helps expand beyond your current listed skills.');
        }

        if (categoryAligned) {
          reasons.push(`Aligns with your stated interest in ${project.category}.`);
        }

        if (project.difficulty === 'Beginner') {
          reasons.push('Beginner-friendly scope suitable for building verified portfolio proof.');
        } else if (difficultyPoints === 15) {
          reasons.push(`Your profile readiness aligns with ${project.difficulty.toLowerCase()}-level tasks.`);
        }

        let matchLevel: ProjectRecommendation['matchLevel'] = 'Explore';
        if (matchScore >= 75) matchLevel = 'Strong Match';
        else if (matchScore >= 55) matchLevel = 'Good Match';
        else if (matchScore >= 35) matchLevel = 'Potential Match';

        return {
          projectId: project.id,
          matchScore,
          matchLevel,
          matchedSkills,
          missingSkills,
          categoryAligned,
          reasons,
          engine: 'rule-based' as const,
          engineNote:
            'Calculated via transparent rule-based skill, interest, and difficulty matching (AI API integration ready).',
        };
      })
      .sort((a, b) => b.matchScore - a.matchScore);
  }
}

export function getRecommendationProvider(): RecommendationProvider {
  // Future hook: when RECOMMENDATION_PROVIDER=ai-api and AI_API_KEY is configured,
  // instantiate an external AI provider class here.
  if (config.recommendationProvider === 'ai-api' && config.aiApiKey) {
    console.info('[RecommendationService] AI provider configured; falling back safely to rule-based until adapter is enabled.');
  }
  return new RuleBasedRecommendationProvider();
}
