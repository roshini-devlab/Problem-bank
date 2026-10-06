from sqlalchemy import Column, DateTime, ForeignKey, Integer, UniqueConstraint, func
from sqlalchemy.orm import relationship, backref
from app.db.base import Base


class Bookmark(Base):
    __tablename__ = "bookmarks"

    id = Column(Integer, primary_key=True, index=True, autoincrement=True)
    student_id = Column(Integer, ForeignKey("users.id", ondelete="CASCADE"), nullable=False, index=True)
    problem_id = Column(Integer, ForeignKey("problems.id", ondelete="CASCADE"), nullable=False, index=True)
    created_at = Column(DateTime(timezone=True), server_default=func.now(), nullable=False)

    __table_args__ = (
        UniqueConstraint("student_id", "problem_id", name="uq_student_problem_bookmark"),
    )

    student = relationship("User", backref=backref("bookmarks", cascade="all, delete-orphan"))
    problem = relationship("Problem", back_populates="bookmarks")

    def __repr__(self) -> str:
        return f"<Bookmark(student_id={self.student_id}, problem_id={self.problem_id})>"
