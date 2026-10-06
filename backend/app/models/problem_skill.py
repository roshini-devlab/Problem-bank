from sqlalchemy import Boolean, Column, ForeignKey, Integer, String, UniqueConstraint
from sqlalchemy.orm import relationship
from app.db.base import Base


class ProblemSkill(Base):
    __tablename__ = "problem_skills"

    id = Column(Integer, primary_key=True, index=True, autoincrement=True)
    problem_id = Column(Integer, ForeignKey("problems.id", ondelete="CASCADE"), nullable=False, index=True)
    skill_id = Column(Integer, ForeignKey("skills.id", ondelete="CASCADE"), nullable=False, index=True)
    required_level = Column(String(50), nullable=False, default="Intermediate")  # Beginner, Intermediate, Advanced, Expert
    is_required = Column(Boolean, nullable=False, default=True)

    __table_args__ = (
        UniqueConstraint("problem_id", "skill_id", name="uq_problem_skill"),
    )

    problem = relationship("Problem", back_populates="skills")
    skill = relationship("Skill")

    def __repr__(self) -> str:
        return f"<ProblemSkill(problem_id={self.problem_id}, skill_id={self.skill_id}, required_level='{self.required_level}')>"
