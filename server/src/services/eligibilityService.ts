import type { EligibilityResult, GovOpportunity, StudentProfile } from '../types.js';

export interface EligibilityCriterionCheck {
  criterion: string;
  status: 'met' | 'missing' | 'not_met' | 'info';
  detail: string;
}

export interface OpportunityMatchResult {
  opportunityId: string;
  result: EligibilityResult;
  label: 'Potentially Eligible' | 'More Information Required' | 'Not Eligible';
  checks: EligibilityCriterionCheck[];
  missingFields: string[];
  disclaimer: string;
}

export const ELIGIBILITY_DISCLAIMER =
  'Preliminary check only: Automated matching compares your entered profile data against published reference criteria. Final eligibility, selection, and benefits are determined solely by the respective government authority or official portal.';

function norm(s: string): string {
  return s.trim().toLowerCase();
}

export function evaluateEligibility(
  student: StudentProfile | null,
  opp: GovOpportunity
): OpportunityMatchResult {
  const checks: EligibilityCriterionCheck[] = [];
  const missingFields: string[] = [];
  let hasNotMet = false;
  let hasMissing = false;

  // 1. Age check
  if (opp.minAge !== null || opp.maxAge !== null) {
    const rangeLabel =
      opp.minAge !== null && opp.maxAge !== null
        ? `${opp.minAge}–${opp.maxAge} years`
        : opp.minAge !== null
          ? `${opp.minAge}+ years`
          : `Up to ${opp.maxAge} years`;

    if (!student || student.age === null || student.age === undefined) {
      hasMissing = true;
      missingFields.push('Age');
      checks.push({
        criterion: 'Age Limit',
        status: 'missing',
        detail: `Required: ${rangeLabel}. Add your age to check this condition.`,
      });
    } else if (
      (opp.minAge !== null && student.age < opp.minAge) ||
      (opp.maxAge !== null && student.age > opp.maxAge)
    ) {
      hasNotMet = true;
      checks.push({
        criterion: 'Age Limit',
        status: 'not_met',
        detail: `Your age (${student.age}) is outside the listed general range (${rangeLabel}). Check official notification for age relaxations.`,
      });
    } else {
      checks.push({
        criterion: 'Age Limit',
        status: 'met',
        detail: `Your age (${student.age}) is within the listed range (${rangeLabel}).`,
      });
    }
  }

  // 2. State / Location check
  if (opp.eligibleStates.length > 0) {
    const isAllIndia = opp.eligibleStates.some((st) => norm(st) === 'all india');
    if (isAllIndia) {
      checks.push({
        criterion: 'State / Domicile',
        status: 'met',
        detail: 'Open to candidates across India.',
      });
    } else if (!student || !student.state.trim()) {
      hasMissing = true;
      missingFields.push('State');
      checks.push({
        criterion: 'State / Domicile',
        status: 'missing',
        detail: `Specific state(s): ${opp.eligibleStates.join(', ')}. Add your state to confirm.`,
      });
    } else {
      const stateMatch = opp.eligibleStates.some((st) => norm(st) === norm(student.state));
      if (stateMatch) {
        checks.push({
          criterion: 'State / Domicile',
          status: 'met',
          detail: `Matches listed state (${student.state}).`,
        });
      } else {
        hasNotMet = true;
        checks.push({
          criterion: 'State / Domicile',
          status: 'not_met',
          detail: `Listed for ${opp.eligibleStates.join(', ')}; your profile lists ${student.state}.`,
        });
      }
    }
  } else {
    checks.push({
      criterion: 'State / Domicile',
      status: 'info',
      detail: 'All India / no state restriction listed in reference data.',
    });
  }

  // 3. Educational qualification check
  if (opp.eligibleQualifications.length > 0) {
    if (!student || !student.qualification.trim()) {
      hasMissing = true;
      missingFields.push('Educational Qualification');
      checks.push({
        criterion: 'Qualification',
        status: 'missing',
        detail: `Listed qualifications: ${opp.eligibleQualifications.join(', ')}.`,
      });
    } else {
      const qNorm = norm(student.qualification);
      const qMatch = opp.eligibleQualifications.some((q) => {
        const target = norm(q);
        return (
          qNorm === target ||
          qNorm.includes(target) ||
          target.includes(qNorm) ||
          (target === 'graduate' &&
            ['b.tech', 'b.e.', 'b.sc', 'b.com', 'b.a.', 'bca', 'bba', 'm.sc', 'm.tech', 'mba', 'postgraduate'].some((k) =>
              qNorm.includes(k)
            ))
        );
      });
      if (qMatch) {
        checks.push({
          criterion: 'Qualification',
          status: 'met',
          detail: `Your qualification (${student.qualification}) matches listed criteria.`,
        });
      } else {
        hasNotMet = true;
        checks.push({
          criterion: 'Qualification',
          status: 'not_met',
          detail: `Profile lists "${student.qualification}". Reference lists: ${opp.eligibleQualifications.join(', ')}.`,
        });
      }
    }
  }

  // 4. Employment status check
  if (opp.eligibleEmploymentStatuses.length > 0) {
    if (!student || !student.employmentStatus.trim()) {
      hasMissing = true;
      missingFields.push('Employment Status');
      checks.push({
        criterion: 'Employment Status',
        status: 'missing',
        detail: `Listed statuses: ${opp.eligibleEmploymentStatuses.join(', ')}.`,
      });
    } else {
      const eMatch = opp.eligibleEmploymentStatuses.some(
        (es) => norm(es) === norm(student.employmentStatus)
      );
      if (eMatch) {
        checks.push({
          criterion: 'Employment Status',
          status: 'met',
          detail: `Status "${student.employmentStatus.replace(/_/g, ' ')}" aligns with reference guidelines.`,
        });
      } else {
        hasNotMet = true;
        checks.push({
          criterion: 'Employment Status',
          status: 'not_met',
          detail: `Profile status "${student.employmentStatus.replace(/_/g, ' ')}" differs from typical criteria (${opp.eligibleEmploymentStatuses
            .map((x) => x.replace(/_/g, ' '))
            .join(', ')}).`,
        });
      }
    }
  }

  // 5. Preferred skills (informational, never disqualifying)
  if (opp.preferredSkills.length > 0 && student) {
    const matched = opp.preferredSkills.filter((ps) =>
      student.skills.some((sk) => norm(sk).includes(norm(ps)) || norm(ps).includes(norm(sk)))
    );
    checks.push({
      criterion: 'Preferred Skills',
      status: matched.length > 0 ? 'met' : 'info',
      detail:
        matched.length > 0
          ? `Skill alignment: ${matched.join(', ')}.`
          : `Helpful skills include: ${opp.preferredSkills.join(', ')}.`,
    });
  }

  let result: EligibilityResult = 'potentially_eligible';
  let label: OpportunityMatchResult['label'] = 'Potentially Eligible';

  if (hasNotMet) {
    result = 'not_eligible';
    label = 'Not Eligible';
  } else if (hasMissing) {
    result = 'more_info_required';
    label = 'More Information Required';
  }

  return {
    opportunityId: opp.id,
    result,
    label,
    checks,
    missingFields,
    disclaimer: ELIGIBILITY_DISCLAIMER,
  };
}
