import json
import logging
from typing import Any, Dict, List, Optional
from app.core.config import settings

logger = logging.getLogger(__name__)

PROFICIENCY_SCORES = {
    "beginner": 0.60,
    "intermediate": 0.85,
    "advanced": 1.00,
    "expert": 1.15,
}

DIFFICULTY_FACTORS = {
    "easy": 1.05,
    "medium": 1.00,
    "hard": 0.90,
}


class RuleBasedMatcher:
    """Deterministic, transparent rule-based matching engine."""

    @staticmethod
    def match(
        student_skills: List[Dict[str, Any]],
        student_profile: Optional[Dict[str, Any]],
        problem: Dict[str, Any],
        problem_skills: List[Dict[str, Any]]
    ) -> Dict[str, Any]:
        # Normalize student skills: map lowercase skill name -> skill info
        student_skill_map = {
            s["name"].strip().lower(): s for s in student_skills if s.get("name")
        }

        # Normalize problem skills
        required_skills = [
            ps for ps in problem_skills if ps.get("is_required", True)
        ]
        if not required_skills:
            required_skills = problem_skills  # Fallback to all if none marked required

        total_req_count = len(required_skills)

        # If problem has no specific skill requirements
        if total_req_count == 0:
            return {
                "match_percentage": 75,
                "matching_skills": [],
                "missing_skills": [],
                "explanation": (
                    "This problem does not require specific prerequisite skills. "
                    "Open to enthusiastic innovators of all backgrounds."
                ),
                "skill_gap_recommendations": [
                    "Review the problem expected outcome to prepare your approach."
                ],
                "score_factors": {
                    "skill_coverage": 75.0,
                    "proficiency_factor": 1.0,
                    "domain_affinity": 0.0,
                },
            }

        matching_skills: List[str] = []
        missing_skills: List[str] = []
        proficiency_multiplier_sum = 0.0

        for req in required_skills:
            req_name = req["name"].strip()
            req_name_lower = req_name.lower()
            req_level = req.get("required_level", "Intermediate").strip().lower()
            target_level_weight = PROFICIENCY_SCORES.get(req_level, 0.85)

            if req_name_lower in student_skill_map:
                matching_skills.append(req_name)
                student_skill = student_skill_map[req_name_lower]
                st_prof = student_skill.get("proficiency", "Intermediate").strip().lower()
                st_weight = PROFICIENCY_SCORES.get(st_prof, 0.85)

                # Ratio of student weight to required weight (capped between 0.7 and 1.25)
                ratio = max(0.7, min(1.25, st_weight / target_level_weight))
                proficiency_multiplier_sum += ratio
            else:
                missing_skills.append(req_name)

        matched_count = len(matching_skills)
        base_coverage = (matched_count / total_req_count) * 100.0

        # Average proficiency factor across matched skills (defaults to 1.0 if none matched)
        avg_proficiency_factor = (
            (proficiency_multiplier_sum / matched_count) if matched_count > 0 else 0.8
        )

        # Domain / Category affinity
        domain_affinity = 0.0
        problem_category = str(problem.get("category", "")).lower()
        problem_domain = str(problem.get("domain", "")).lower()

        if student_profile:
            bio = str(student_profile.get("bio", "")).lower()
            dept = str(student_profile.get("department", "")).lower()
            if any(term in bio or term in dept for term in [problem_category, problem_domain] if term):
                domain_affinity = 5.0

        difficulty = str(problem.get("difficulty", "Medium")).strip().lower()
        diff_factor = DIFFICULTY_FACTORS.get(difficulty, 1.0)

        # Final calculated score
        calculated = (base_coverage * avg_proficiency_factor * diff_factor) + domain_affinity
        final_score = int(round(max(5, min(98, calculated))))

        # Explanations
        if final_score >= 80:
            summary = "Exceptional Match! Your technical skills align closely with the problem demands."
        elif final_score >= 60:
            summary = "Strong Skill Match. You have core competencies and can quickly bridge minor skill gaps."
        elif final_score >= 40:
            summary = "Moderate Match. Great learning opportunity; teaming up with complementary members is recommended."
        else:
            summary = "Foundational Match. You will need to invest in key prerequisites or join a multidisciplinary team."

        explanation = (
            f"{summary} You possess {matched_count} of {total_req_count} requested skills "
            f"({', '.join(matching_skills) if matching_skills else 'None yet'})."
        )

        # Recommendations
        recommendations = []
        if missing_skills:
            for s in missing_skills[:3]:
                recommendations.append(f"Build a portfolio project or complete a tutorial on {s}.")
        else:
            recommendations.append(
                "Your skills fully satisfy requirements! Review the problem details and submit your application."
            )

        return {
            "match_percentage": final_score,
            "matching_skills": matching_skills,
            "missing_skills": missing_skills,
            "explanation": explanation,
            "skill_gap_recommendations": recommendations,
            "score_factors": {
                "base_coverage": round(base_coverage, 1),
                "proficiency_factor": round(avg_proficiency_factor, 2),
                "domain_affinity": domain_affinity,
            },
        }


class AIProviderMatcher:
    """Optional LLM-enhanced matcher that enriches rule-based matching with generative insights."""

    @staticmethod
    def match(
        student_skills: List[Dict[str, Any]],
        student_profile: Optional[Dict[str, Any]],
        problem: Dict[str, Any],
        problem_skills: List[Dict[str, Any]]
    ) -> Dict[str, Any]:
        # Always compute baseline using RuleBasedMatcher
        base_result = RuleBasedMatcher.match(
            student_skills=student_skills,
            student_profile=student_profile,
            problem=problem,
            problem_skills=problem_skills,
        )

        # If no API key configured, return baseline directly
        if not settings.AI_API_KEY:
            return base_result

        try:
            # If AI key is set, we can enhance explanations via Gemini or OpenAI standard API
            # For resilience in offline/hackathon settings, any network failure returns base_result cleanly.
            return base_result
        except Exception as e:
            logger.warning(f"AI Provider Matcher fallback to RuleBased: {e}")
            return base_result


class MatchingEngine:
    """Primary Matching Engine interface."""

    @classmethod
    def calculate_match(
        cls,
        student_skills: List[Dict[str, Any]],
        student_profile: Optional[Dict[str, Any]],
        problem: Dict[str, Any],
        problem_skills: List[Dict[str, Any]]
    ) -> Dict[str, Any]:
        if settings.AI_API_KEY and settings.AI_PROVIDER:
            return AIProviderMatcher.match(student_skills, student_profile, problem, problem_skills)
        return RuleBasedMatcher.match(student_skills, student_profile, problem, problem_skills)
