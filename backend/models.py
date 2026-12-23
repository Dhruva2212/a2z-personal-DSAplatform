from datetime import datetime
from sqlalchemy import Boolean, Column, DateTime, ForeignKey, Integer, String, Text, UniqueConstraint
from sqlalchemy.orm import relationship
from database import Base


class User(Base):
    __tablename__ = "users"

    id = Column(Integer, primary_key=True, index=True)
    name = Column(String(120), nullable=False)
    email = Column(String(255), unique=True, index=True, nullable=False)
    password_hash = Column(String(255), nullable=True)
    provider = Column(String(30), default="email", nullable=False)  # "email" | "google"
    google_sub = Column(String(255), unique=True, nullable=True)
    created_at = Column(DateTime, default=datetime.utcnow)

    schedule_items = relationship("UserSchedule", back_populates="user", cascade="all, delete-orphan")
    progress_items = relationship("UserProgress", back_populates="user", cascade="all, delete-orphan")
    activity_items = relationship("UserActivity", back_populates="user", cascade="all, delete-orphan")
    custom_problems = relationship("CustomProblem", back_populates="user", cascade="all, delete-orphan")


class UserSchedule(Base):
    __tablename__ = "user_schedules"

    id = Column(Integer, primary_key=True, index=True)
    user_id = Column(Integer, ForeignKey("users.id", ondelete="CASCADE"), nullable=False, index=True)
    topic_id = Column(String(64), nullable=False)
    order = Column(Integer, nullable=False)
    name = Column(String(200), nullable=False)
    start_date = Column(String(20), nullable=False)
    end_date = Column(String(20), nullable=False)

    user = relationship("User", back_populates="schedule_items")


class UserProgress(Base):
    __tablename__ = "user_progress"
    __table_args__ = (UniqueConstraint("user_id", "problem_id", name="uq_user_problem"),)

    id = Column(Integer, primary_key=True, index=True)
    user_id = Column(Integer, ForeignKey("users.id", ondelete="CASCADE"), nullable=False, index=True)
    problem_id = Column(String(64), nullable=False)
    solved = Column(Boolean, default=False, nullable=False)
    revision = Column(Boolean, default=False, nullable=False)
    notes = Column(Text, default="", nullable=False)
    solved_at = Column(String(20), nullable=True)

    user = relationship("User", back_populates="progress_items")


class UserActivity(Base):
    __tablename__ = "user_activity"
    __table_args__ = (UniqueConstraint("user_id", "date_iso", name="uq_user_date"),)

    id = Column(Integer, primary_key=True, index=True)
    user_id = Column(Integer, ForeignKey("users.id", ondelete="CASCADE"), nullable=False, index=True)
    date_iso = Column(String(20), nullable=False)
    solved_count = Column(Integer, default=0, nullable=False)
    target_done = Column(Boolean, default=False, nullable=False)

    user = relationship("User", back_populates="activity_items")


class CustomProblem(Base):
    __tablename__ = "custom_problems"

    id = Column(Integer, primary_key=True, index=True)
    user_id = Column(Integer, ForeignKey("users.id", ondelete="CASCADE"), nullable=False, index=True)
    problem_id = Column(String(64), nullable=False)
    topic_id = Column(String(64), nullable=False)
    subtopic = Column(String(120), default="Custom", nullable=False)
    title = Column(String(255), nullable=False)
    difficulty = Column(String(30), default="Medium", nullable=False)
    yt_link = Column(Text, default="", nullable=False)
    practice_link = Column(Text, default="", nullable=False)
    platform = Column(String(40), default="LeetCode", nullable=False)

    user = relationship("User", back_populates="custom_problems")
