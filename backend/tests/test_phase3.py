import pytest
from app.core.security import hash_password
from app.models.application import Application
from app.models.notification import Notification
from app.models.problem import Problem
from app.models.problem_skill import ProblemSkill
from app.models.skill import Skill
from app.models.student_profile import StudentProfile
from app.models.student_skill import StudentSkill
from app.models.team import Team
from app.models.team_member import TeamMember
from app.models.user import User, UserRole


@pytest.fixture
def phase3_seed_data(db_session):
    """Seed users, problems, and skills for Phase 3 tests."""
    pw = hash_password("TestPassword123")

    # Admin user
    admin = User(
        full_name="Super Admin",
        email="superadmin@test.com",
        password_hash=pw,
        role=UserRole.ADMIN,
        is_active=True,
    )

    # Organization user
    org = User(
        full_name="Acme Health Corp",
        email="acme@test.org",
        password_hash=pw,
        role=UserRole.ORGANIZATION,
        is_active=True,
    )

    # Student user
    student = User(
        full_name="Bob Builder",
        email="bob@test.com",
        password_hash=pw,
        role=UserRole.STUDENT,
        is_active=True,
    )

    # Student 2
    student2 = User(
        full_name="Alice Wonder",
        email="alice@test.com",
        password_hash=pw,
        role=UserRole.STUDENT,
        is_active=True,
    )

    db_session.add_all([admin, org, student, student2])
    db_session.flush()

    # Student profile
    prof = StudentProfile(
        user_id=student.id,
        bio="Full stack and machine learning enthusiast",
        college="Tech University",
        department="Computer Science",
        year="3rd Year",
        experience="2 years hackathon experience",
        github_url="https://github.com/bob",
    )
    db_session.add(prof)

    # Skills
    sk_python = Skill(name="Python", category="Languages")
    sk_sql = Skill(name="SQL", category="Database")
    sk_ml = Skill(name="Machine Learning", category="AI")
    sk_react = Skill(name="React", category="Web")
    db_session.add_all([sk_python, sk_sql, sk_ml, sk_react])
    db_session.flush()

    # Student skills
    ss1 = StudentSkill(student_id=student.id, skill_id=sk_python.id, proficiency="Advanced", years_experience=2.0)
    ss2 = StudentSkill(student_id=student.id, skill_id=sk_sql.id, proficiency="Intermediate", years_experience=1.5)
    db_session.add_all([ss1, ss2])

    # Problem
    p1 = Problem(
        organization_id=org.id,
        title="AI Diagnostic Assistant",
        description="Build diagnostic ML pipeline",
        category="Healthcare",
        domain="AI/ML",
        difficulty="Hard",
        required_team_size=4,
        expected_outcome="Functional model",
        estimated_duration="8 weeks",
        status="Open",
    )
    db_session.add(p1)
    db_session.flush()

    ps1 = ProblemSkill(problem_id=p1.id, skill_id=sk_python.id, required_level="Advanced", is_required=True)
    ps2 = ProblemSkill(problem_id=p1.id, skill_id=sk_ml.id, required_level="Advanced", is_required=True)
    ps3 = ProblemSkill(problem_id=p1.id, skill_id=sk_sql.id, required_level="Intermediate", is_required=False)
    db_session.add_all([ps1, ps2, ps3])

    db_session.commit()
    return {
        "admin": admin,
        "org": org,
        "student": student,
        "student2": student2,
        "problem": p1,
    }


def _login(client, email, password="TestPassword123"):
    resp = client.post("/api/auth/login", json={"email": email, "password": password})
    assert resp.status_code == 200
    token = resp.json()["access_token"]
    return {"Authorization": f"Bearer {token}"}


def test_student_dashboard_analytics(client, phase3_seed_data):
    st_headers = _login(client, "bob@test.com")
    resp = client.get("/api/analytics/student", headers=st_headers)
    assert resp.status_code == 200
    data = resp.json()

    assert data["profile_completion"] > 50
    assert data["skills_count"] == 2
    assert "top_domains" in data
    assert "skills_breakdown" in data
    assert "top_recommended_problems" in data
    assert len(data["ai_insights"]) > 0


def test_organization_dashboard_analytics(client, phase3_seed_data):
    org_headers = _login(client, "acme@test.org")
    resp = client.get("/api/analytics/organization", headers=org_headers)
    assert resp.status_code == 200
    data = resp.json()

    assert data["total_problems"] == 1
    assert data["open_problems"] == 1
    assert "problem_performance" in data
    assert len(data["problem_performance"]) == 1
    assert data["problem_performance"][0]["title"] == "AI Diagnostic Assistant"
    assert len(data["ai_insights"]) > 0


def test_admin_platform_stats_and_authorization(client, phase3_seed_data):
    admin_headers = _login(client, "superadmin@test.com")
    st_headers = _login(client, "bob@test.com")

    # Student cannot access admin stats
    unauth_resp = client.get("/api/admin/stats", headers=st_headers)
    assert unauth_resp.status_code == 403

    # Admin can access admin stats
    resp = client.get("/api/admin/stats", headers=admin_headers)
    assert resp.status_code == 200
    data = resp.json()

    assert data["total_users"] >= 4
    assert data["total_students"] >= 2
    assert data["total_organizations"] >= 1
    assert data["total_problems"] >= 1


def test_admin_user_management(client, phase3_seed_data):
    admin_headers = _login(client, "superadmin@test.com")
    student = phase3_seed_data["student"]

    # List users
    resp = client.get("/api/admin/users?role=student", headers=admin_headers)
    assert resp.status_code == 200
    users = resp.json()
    assert len(users) >= 2
    assert all(u["role"] == "student" for u in users)

    # Deactivate student
    put_resp = client.put(
        f"/api/admin/users/{student.id}/status",
        headers=admin_headers,
        json={"is_active": False}
    )
    assert put_resp.status_code == 200
    assert put_resp.json()["is_active"] is False

    # Reactivate student
    react_resp = client.put(
        f"/api/admin/users/{student.id}/status",
        headers=admin_headers,
        json={"is_active": True}
    )
    assert react_resp.status_code == 200
    assert react_resp.json()["is_active"] is True


def test_admin_problem_moderation(client, phase3_seed_data):
    admin_headers = _login(client, "superadmin@test.com")
    resp = client.get("/api/admin/problems", headers=admin_headers)
    assert resp.status_code == 200
    problems = resp.json()
    assert len(problems) >= 1
    assert problems[0]["title"] == "AI Diagnostic Assistant"
    assert "organization_name" in problems[0]


def test_notifications_system_and_triggers(client, phase3_seed_data):
    st_headers = _login(client, "bob@test.com")
    org_headers = _login(client, "acme@test.org")
    prob_id = phase3_seed_data["problem"].id

    # 1. Student applies to problem -> triggers notification
    apply_resp = client.post(
        f"/api/problems/{prob_id}/apply",
        headers=st_headers,
        json={"cover_message": "Excited to solve this problem."}
    )
    assert apply_resp.status_code == 201
    app_id = apply_resp.json()["id"]

    # Check student unread notifications
    notif_resp = client.get("/api/notifications", headers=st_headers)
    assert notif_resp.status_code == 200
    st_notifs = notif_resp.json()
    assert len(st_notifs) >= 1
    assert st_notifs[0]["title"] == "Application Submitted"

    unread_resp = client.get("/api/notifications/unread-count", headers=st_headers)
    assert unread_resp.status_code == 200
    assert unread_resp.json()["unread_count"] >= 1

    # Check organization notification
    org_notif_resp = client.get("/api/notifications", headers=org_headers)
    assert org_notif_resp.status_code == 200
    org_notifs = org_notif_resp.json()
    assert len(org_notifs) >= 1
    assert org_notifs[0]["title"] == "New Applicant"

    # 2. Org accepts application -> student receives accept notification
    acc_resp = client.post(f"/api/applications/{app_id}/accept", headers=org_headers)
    assert acc_resp.status_code == 200

    notif_resp2 = client.get("/api/notifications", headers=st_headers)
    st_notifs2 = notif_resp2.json()
    assert any("Accepted" in n["title"] for n in st_notifs2)

    # 3. Mark notification as read
    first_notif_id = st_notifs2[0]["id"]
    read_resp = client.post(f"/api/notifications/{first_notif_id}/read", headers=st_headers)
    assert read_resp.status_code == 200
    assert read_resp.json()["is_read"] is True

    # 4. Mark all as read
    read_all_resp = client.post("/api/notifications/read-all", headers=st_headers)
    assert read_all_resp.status_code == 200

    unread_resp_final = client.get("/api/notifications/unread-count", headers=st_headers)
    assert unread_resp_final.json()["unread_count"] == 0


def test_skill_gaps_endpoint(client, phase3_seed_data):
    st_headers = _login(client, "bob@test.com")
    resp = client.get("/api/recommendations/skill-gaps", headers=st_headers)
    assert resp.status_code == 200
    data = resp.json()

    assert "student_skills" in data
    assert "Python" in data["student_skills"]
    assert "SQL" in data["student_skills"]
    assert "skill_gaps" in data

    # Machine Learning is required by the problem but missing from Bob's profile
    gaps = data["skill_gaps"]
    assert len(gaps) >= 1
    ml_gap = next((g for g in gaps if g["skill"] == "Machine Learning"), None)
    assert ml_gap is not None
    assert "AI Diagnostic Assistant" in ml_gap["unlocked_problems"]
    assert "recommended_action" in ml_gap
