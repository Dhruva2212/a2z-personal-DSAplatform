import os
from fastapi import Depends, FastAPI, HTTPException, status
from fastapi.middleware.cors import CORSMiddleware
from sqlalchemy.orm import Session

from auth import (
    create_access_token,
    get_current_user,
    hash_password,
    verify_google_credential,
    verify_password,
)
from database import Base, engine, get_db
from models import CustomProblem, User, UserActivity, UserProgress, UserSchedule
from schemas import (
    CustomProblemRequest,
    GoogleAuthRequest,
    LoginRequest,
    RegisterRequest,
    SaveNoteRequest,
    ScheduleUpdateRequest,
    ToggleRevisionRequest,
    ToggleSolveRequest,
    ToggleTargetRequest,
)

Base.metadata.create_all(bind=engine)

app = FastAPI(title="A2Z DSA Arena API", version="1.0.0")

FRONTEND_URL = os.getenv("FRONTEND_URL", "http://localhost:5173")

app.add_middleware(
    CORSMiddleware,
    allow_origins=[FRONTEND_URL, "http://localhost:5173", "http://127.0.0.1:5173"],
    allow_origin_regex=r"https://.*\.vercel\.app",
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

DEFAULT_SCHEDULE = [
    {"id": "t1", "order": 1, "name": "Beginner Problems", "startDate": "2026-12-20", "endDate": "2026-12-20"},
    {"id": "t2", "order": 2, "name": "Sorting", "startDate": "2026-12-21", "endDate": "2026-12-21"},
    {"id": "t3", "order": 3, "name": "Arrays", "startDate": "2026-12-22", "endDate": "2026-12-24"},
    {"id": "t4", "order": 4, "name": "Hashing", "startDate": "2026-12-25", "endDate": "2026-12-25"},
    {"id": "t5", "order": 5, "name": "BS", "startDate": "2026-12-26", "endDate": "2026-12-28"},
    {"id": "t6", "order": 6, "name": "Str (Basic)", "startDate": "2026-12-29", "endDate": "2026-12-29"},
    {"id": "t7", "order": 7, "name": "Recursion", "startDate": "2026-12-30", "endDate": "2026-12-31"},
    {"id": "t8", "order": 8, "name": "LL", "startDate": "2027-01-01", "endDate": "2027-01-04"},
    {"id": "t9", "order": 9, "name": "Bit Manipulation", "startDate": "2027-01-05", "endDate": "2027-01-06"},
    {"id": "t10", "order": 10, "name": "Greedy", "startDate": "2027-01-07", "endDate": "2027-01-08"},
    {"id": "t11", "order": 11, "name": "Sliding Window / 2 Ptr", "startDate": "2027-01-09", "endDate": "2027-01-10"},
    {"id": "t12", "order": 12, "name": "Stack / Queue", "startDate": "2027-01-11", "endDate": "2027-01-13"},
    {"id": "t13", "order": 13, "name": "BT", "startDate": "2027-01-14", "endDate": "2027-01-16"},
    {"id": "t14", "order": 14, "name": "BST", "startDate": "2027-01-17", "endDate": "2027-01-18"},
    {"id": "t15", "order": 15, "name": "Heaps", "startDate": "2027-01-19", "endDate": "2027-01-20"},
    {"id": "t16", "order": 16, "name": "Graphs", "startDate": "2027-01-21", "endDate": "2027-01-25"},
    {"id": "t17", "order": 17, "name": "DP", "startDate": "2027-01-26", "endDate": "2027-02-05"},
    {"id": "t18", "order": 18, "name": "Tries", "startDate": "2027-02-06", "endDate": "2027-02-08"},
    {"id": "t19", "order": 19, "name": "String (Advanced)", "startDate": "2027-02-09", "endDate": "2027-02-11"},
    {"id": "t20", "order": 20, "name": "Maths", "startDate": "2027-02-12", "endDate": "2027-02-12"},
]


def seed_default_schedule(db: Session, user_id: int):
    for item in DEFAULT_SCHEDULE:
        db.add(
            UserSchedule(
                user_id=user_id,
                topic_id=item["id"],
                order=item["order"],
                name=item["name"],
                start_date=item["startDate"],
                end_date=item["endDate"],
            )
        )
    db.commit()


def serialize_user(user: User) -> dict:
    return {
        "id": user.id,
        "name": user.name,
        "email": user.email,
        "provider": user.provider,
    }


@app.get("/health")
def health():
    return {"status": "ok"}


@app.post("/api/auth/register")
def register(req: RegisterRequest, db: Session = Depends(get_db)):
    existing = db.query(User).filter(User.email == req.email.lower()).first()
    if existing:
        raise HTTPException(status_code=status.HTTP_400_BAD_REQUEST, detail="Email already registered")

    user = User(
        name=req.name.strip(),
        email=req.email.lower(),
        password_hash=hash_password(req.password),
        provider="email",
    )
    db.add(user)
    db.commit()
    db.refresh(user)
    seed_default_schedule(db, user.id)

    token = create_access_token(user.id, user.email)
    return {"token": token, "user": serialize_user(user)}


@app.post("/api/auth/login")
def login(req: LoginRequest, db: Session = Depends(get_db)):
    user = db.query(User).filter(User.email == req.email.lower()).first()
    if not user or not user.password_hash or not verify_password(req.password, user.password_hash):
        raise HTTPException(status_code=status.HTTP_401_UNAUTHORIZED, detail="Invalid email or password")

    token = create_access_token(user.id, user.email)
    return {"token": token, "user": serialize_user(user)}


@app.post("/api/auth/google")
def google_auth(req: GoogleAuthRequest, db: Session = Depends(get_db)):
    info = verify_google_credential(req.credential)
    user = db.query(User).filter(User.email == info["email"].lower()).first()
    if not user:
        user = User(
            name=info["name"],
            email=info["email"].lower(),
            provider="google",
            google_sub=info["sub"],
        )
        db.add(user)
        db.commit()
        db.refresh(user)
        seed_default_schedule(db, user.id)

    token = create_access_token(user.id, user.email)
    return {"token": token, "user": serialize_user(user)}


@app.get("/api/auth/me")
def me(user: User = Depends(get_current_user)):
    return {"user": serialize_user(user)}


@app.get("/api/state")
def get_state(user: User = Depends(get_current_user), db: Session = Depends(get_db)):
    sched_rows = (
        db.query(UserSchedule)
        .filter(UserSchedule.user_id == user.id)
        .order_by(UserSchedule.order.asc())
        .all()
    )
    if not sched_rows:
        seed_default_schedule(db, user.id)
        sched_rows = (
            db.query(UserSchedule)
            .filter(UserSchedule.user_id == user.id)
            .order_by(UserSchedule.order.asc())
            .all()
        )

    schedule = [
        {
            "id": r.topic_id,
            "order": r.order,
            "name": r.name,
            "startDate": r.start_date,
            "endDate": r.end_date,
        }
        for r in sched_rows
    ]

    prog_rows = db.query(UserProgress).filter(UserProgress.user_id == user.id).all()
    progress = {
        r.problem_id: {
            "solved": r.solved,
            "revision": r.revision,
            "notes": r.notes,
            "solvedAt": r.solved_at,
        }
        for r in prog_rows
    }

    act_rows = db.query(UserActivity).filter(UserActivity.user_id == user.id).all()
    activity_map = {
        r.date_iso: {"solved": r.solved_count, "targetDone": r.target_done}
        for r in act_rows
    }

    cust_rows = db.query(CustomProblem).filter(CustomProblem.user_id == user.id).all()
    custom_problems = [
        {
            "id": r.problem_id,
            "topicId": r.topic_id,
            "subtopic": r.subtopic,
            "title": r.title,
            "difficulty": r.difficulty,
            "ytLink": r.yt_link,
            "practiceLink": r.practice_link,
            "platform": r.platform,
        }
        for r in cust_rows
    ]

    return {
        "schedule": schedule,
        "progress": progress,
        "activityMap": activity_map,
        "customProblems": custom_problems,
    }


@app.put("/api/schedule")
def update_schedule(
    req: ScheduleUpdateRequest,
    user: User = Depends(get_current_user),
    db: Session = Depends(get_db),
):
    db.query(UserSchedule).filter(UserSchedule.user_id == user.id).delete()
    for idx, item in enumerate(req.schedule):
        db.add(
            UserSchedule(
                user_id=user.id,
                topic_id=item.id,
                order=idx + 1,
                name=item.name,
                start_date=item.startDate,
                end_date=item.endDate,
            )
        )
    db.commit()
    return {"ok": True}


@app.post("/api/progress/toggle-solve")
def toggle_solve(
    req: ToggleSolveRequest,
    user: User = Depends(get_current_user),
    db: Session = Depends(get_db),
):
    row = (
        db.query(UserProgress)
        .filter(UserProgress.user_id == user.id, UserProgress.problem_id == req.problem_id)
        .first()
    )
    if not row:
        row = UserProgress(user_id=user.id, problem_id=req.problem_id, solved=True, solved_at=req.date_iso)
        db.add(row)
        delta = 1
    else:
        row.solved = not row.solved
        row.solved_at = req.date_iso if row.solved else None
        delta = 1 if row.solved else -1

    act = (
        db.query(UserActivity)
        .filter(UserActivity.user_id == user.id, UserActivity.date_iso == req.date_iso)
        .first()
    )
    if not act:
        act = UserActivity(
            user_id=user.id,
            date_iso=req.date_iso,
            solved_count=max(0, delta),
            target_done=False,
        )
        db.add(act)
    else:
        act.solved_count = max(0, act.solved_count + delta)

    db.commit()
    return {
        "solved": row.solved,
        "solvedAt": row.solved_at,
        "daySolved": act.solved_count,
    }


@app.post("/api/progress/toggle-revision")
def toggle_revision(
    req: ToggleRevisionRequest,
    user: User = Depends(get_current_user),
    db: Session = Depends(get_db),
):
    row = (
        db.query(UserProgress)
        .filter(UserProgress.user_id == user.id, UserProgress.problem_id == req.problem_id)
        .first()
    )
    if not row:
        row = UserProgress(user_id=user.id, problem_id=req.problem_id, revision=True)
        db.add(row)
    else:
        row.revision = not row.revision
    db.commit()
    return {"revision": row.revision}


@app.post("/api/progress/note")
def save_note(
    req: SaveNoteRequest,
    user: User = Depends(get_current_user),
    db: Session = Depends(get_db),
):
    row = (
        db.query(UserProgress)
        .filter(UserProgress.user_id == user.id, UserProgress.problem_id == req.problem_id)
        .first()
    )
    if not row:
        row = UserProgress(user_id=user.id, problem_id=req.problem_id, notes=req.notes)
        db.add(row)
    else:
        row.notes = req.notes
    db.commit()
    return {"ok": True}


@app.post("/api/activity/toggle-target")
def toggle_target(
    req: ToggleTargetRequest,
    user: User = Depends(get_current_user),
    db: Session = Depends(get_db),
):
    act = (
        db.query(UserActivity)
        .filter(UserActivity.user_id == user.id, UserActivity.date_iso == req.date_iso)
        .first()
    )
    if not act:
        act = UserActivity(user_id=user.id, date_iso=req.date_iso, solved_count=0, target_done=True)
        db.add(act)
    else:
        act.target_done = not act.target_done
    db.commit()
    return {"targetDone": act.target_done}


@app.post("/api/problems/custom")
def add_custom_problem(
    req: CustomProblemRequest,
    user: User = Depends(get_current_user),
    db: Session = Depends(get_db),
):
    cp = CustomProblem(
        user_id=user.id,
        problem_id=req.id,
        topic_id=req.topicId,
        subtopic=req.subtopic,
        title=req.title,
        difficulty=req.difficulty,
        yt_link=req.ytLink,
        practice_link=req.practiceLink,
        platform=req.platform,
    )
    db.add(cp)
    db.commit()
    return {"ok": True}
