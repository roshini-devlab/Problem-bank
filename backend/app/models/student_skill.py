from sqlalchemy import Column, Float, ForeignKey, Integer, String, UniqueConstraint
from sqlalchemy.orm import relationship, backref
from app.db.base import Base


class StudentSkill(Base):
    __tablename__ = "student_skills"

    id = Column(Integer, primary_key=True, index=True, autoincrement=True)
    student_id = Column(Integer, ForeignKey("users.id", ondelete="CASCADE"), nullable=False, index=True)
    skill_id = Column(Integer, ForeignKey("skills.id", ondelete="CASCADE"), nullable=False, index=True)
    proficiency = Column(String(50), nullable=False, default="Intermediate")  # Beginner, Intermediate, Advanced, Expert
    years_experience = Column(Float, nullable=True, default=1.0)

    __table_args__ = (
        UniqueConstraint("student_id", "skill_id", name="uq_student_skill"),
    )

    student = relationship("User", backref=backref("skills", cascade="all, delete-orphan"))
    skill = relationship("Skill")

    def __repr__(self) -> str:
        return f"<StudentSkill(student_id={self.student_id}, skill_id={self.skill_id}, proficiency='{self.proficiency}')>"
