from sqlalchemy import Column, DateTime, ForeignKey, Integer, String, Text, UniqueConstraint, func
from sqlalchemy.orm import relationship, backref
from app.db.base import Base


class Application(Base):
    __tablename__ = "applications"

    id = Column(Integer, primary_key=True, index=True, autoincrement=True)
    problem_id = Column(Integer, ForeignKey("problems.id", ondelete="CASCADE"), nullable=False, index=True)
    student_id = Column(Integer, ForeignKey("users.id", ondelete="CASCADE"), nullable=False, index=True)
    status = Column(String(50), nullable=False, default="pending", index=True)  # pending, accepted, rejected, withdrawn
    cover_message = Column(Text, nullable=True)
    created_at = Column(DateTime(timezone=True), server_default=func.now(), nullable=False)
    updated_at = Column(
        DateTime(timezone=True),
        server_default=func.now(),
        onupdate=func.now(),
        nullable=False
    )

    __table_args__ = (
        UniqueConstraint("problem_id", "student_id", name="uq_student_problem_application"),
    )

    problem = relationship("Problem", back_populates="applications")
    student = relationship("User", backref=backref("applications", cascade="all, delete-orphan"))

    def __repr__(self) -> str:
        return f"<Application(id={self.id}, problem_id={self.problem_id}, student_id={self.student_id}, status='{self.status}')>"
