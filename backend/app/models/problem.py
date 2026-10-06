from sqlalchemy import Column, DateTime, ForeignKey, Integer, String, Text, func
from sqlalchemy.orm import relationship, backref
from app.db.base import Base


class Problem(Base):
    __tablename__ = "problems"

    id = Column(Integer, primary_key=True, index=True, autoincrement=True)
    organization_id = Column(Integer, ForeignKey("users.id", ondelete="CASCADE"), nullable=False, index=True)
    title = Column(String(255), nullable=False, index=True)
    description = Column(Text, nullable=False)
    category = Column(String(100), nullable=False, index=True)
    domain = Column(String(100), nullable=False, index=True)
    difficulty = Column(String(50), nullable=False, default="Medium")  # Easy, Medium, Hard
    required_team_size = Column(Integer, nullable=False, default=3)
    expected_outcome = Column(Text, nullable=True)
    estimated_duration = Column(String(100), nullable=True)
    status = Column(String(50), nullable=False, default="Open", index=True)  # Draft, Open, Closed
    created_at = Column(DateTime(timezone=True), server_default=func.now(), nullable=False)
    updated_at = Column(
        DateTime(timezone=True),
        server_default=func.now(),
        onupdate=func.now(),
        nullable=False
    )

    organization = relationship("User", backref=backref("problems", cascade="all, delete-orphan"))
    skills = relationship("ProblemSkill", back_populates="problem", cascade="all, delete-orphan")
    applications = relationship("Application", back_populates="problem", cascade="all, delete-orphan")
    bookmarks = relationship("Bookmark", back_populates="problem", cascade="all, delete-orphan")
    teams = relationship("Team", back_populates="problem", cascade="all, delete-orphan")

    def __repr__(self) -> str:
        return f"<Problem(id={self.id}, title='{self.title}', status='{self.status}')>"
