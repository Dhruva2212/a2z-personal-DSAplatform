from typing import List, Optional
from pydantic import BaseModel, EmailStr, Field


class RegisterRequest(BaseModel):
    name: str = Field(min_length=1, max_length=120)
    email: EmailStr
    password: str = Field(min_length=6, max_length=128)


class LoginRequest(BaseModel):
    email: EmailStr
    password: str


class GoogleAuthRequest(BaseModel):
    credential: str


class ScheduleTopicSchema(BaseModel):
    id: str
    order: int
    name: str
    startDate: str
    endDate: str


class ScheduleUpdateRequest(BaseModel):
    schedule: List[ScheduleTopicSchema]


class ToggleSolveRequest(BaseModel):
    problem_id: str
    date_iso: str


class ToggleRevisionRequest(BaseModel):
    problem_id: str


class SaveNoteRequest(BaseModel):
    problem_id: str
    notes: str


class ToggleTargetRequest(BaseModel):
    date_iso: str


class CustomProblemRequest(BaseModel):
    id: str
    topicId: str
    subtopic: str = "Custom"
    title: str
    difficulty: str = "Medium"
    ytLink: str = ""
    practiceLink: str = ""
    platform: str = "LeetCode"
