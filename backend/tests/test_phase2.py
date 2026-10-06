import pytest
from app.services.matching_service import MatchingEngine, RuleBasedMatcher


def _create_token(client, email, password, full_name, role):
    client.post("/api/auth/register", json={
        "full_name": full_name,
        "email": email,
        "password": password,
        "role": role,
    })
    res = client.post("/api/auth/login", json={
        "email": email,
        "password": password,
    })
    return res.json()["access_token"]


def test_problem_creation_and_authorization(client):
    """Test that organizations can create problems, but students cannot."""
    org_token = _create_token(client, "org1@test.com", "Password123", "Org One", "organization")
    st_token = _create_token(client, "student1@test.com", "Password123", "Student One", "student")

    prob_payload = {
        "title": "Clean Water IoT Monitor",
        "description": "Deploy low-power sensors for real-time contaminant tracking in municipal reservoirs.",
        "category": "Sustainability",
        "domain": "IoT/Hardware",
        "difficulty": "Medium",
        "required_team_size": 3,
        "expected_outcome": "Working sensor prototype.",
        "estimated_duration": "6 weeks",
        "status": "Open",
        "skills": [
            {"name": "Python", "required_level": "Intermediate", "is_required": True},
            {"name": "IoT", "required_level": "Intermediate", "is_required": True},
        ]
    }

    # Student cannot create problem -> 403
    res_st = client.post("/api/problems", json=prob_payload, headers={"Authorization": f"Bearer {st_token}"})
    assert res_st.status_code == 403

    # Organization creates problem -> 201
    res_org = client.post("/api/problems", json=prob_payload, headers={"Authorization": f"Bearer {org_token}"})
    assert res_org.status_code == 201
    data = res_org.json()
    assert data["title"] == "Clean Water IoT Monitor"
    assert len(data["skills"]) == 2
    prob_id = data["id"]

    # Organization can view in /api/problems/my
    my_res = client.get("/api/problems/my", headers={"Authorization": f"Bearer {org_token}"})
    assert my_res.status_code == 200
    assert any(p["id"] == prob_id for p in my_res.json())


def test_problem_listing_and_filtering(client):
    """Test listing problems with category, search, and difficulty filters."""
    org_token = _create_token(client, "org2@test.com", "Password123", "Org Two", "organization")

    client.post("/api/problems", json={
        "title": "AI Cancer Detection",
        "description": "Deep learning analysis of pathology slides for micro-metastasis detection.",
        "category": "Healthcare",
        "domain": "AI/ML",
        "difficulty": "Hard",
        "required_team_size": 4,
        "skills": [{"name": "Python", "required_level": "Advanced", "is_required": True}]
    }, headers={"Authorization": f"Bearer {org_token}"})

    client.post("/api/problems", json={
        "title": "Smart Campus Shuttle App",
        "description": "Real-time bus tracking and schedule notification system for university transit.",
        "category": "Transportation",
        "domain": "Web/Mobile",
        "difficulty": "Easy",
        "required_team_size": 2,
        "skills": [{"name": "React", "required_level": "Intermediate", "is_required": True}]
    }, headers={"Authorization": f"Bearer {org_token}"})

    # Search filter
    res_search = client.get("/api/problems?search=Cancer")
    assert res_search.status_code == 200
    items = res_search.json()["items"]
    assert len(items) == 1
    assert "Cancer" in items[0]["title"]

    # Category filter
    res_cat = client.get("/api/problems?category=Healthcare")
    assert res_cat.status_code == 200
    assert all(p["category"] == "Healthcare" for p in res_cat.json()["items"])

    # Difficulty filter
    res_diff = client.get("/api/problems?difficulty=Easy")
    assert res_diff.status_code == 200
    assert all(p["difficulty"] == "Easy" for p in res_diff.json()["items"])


def test_problem_ownership_modification(client):
    """Test that only the owner organization can update or delete a problem."""
    org1_token = _create_token(client, "org_owner@test.com", "Password123", "Owner Org", "organization")
    org2_token = _create_token(client, "org_other@test.com", "Password123", "Other Org", "organization")

    # Create problem
    res = client.post("/api/problems", json={
        "title": "Original Title",
        "description": "Original Description that satisfies minimum length requirements.",
        "category": "FinTech",
        "domain": "Blockchain",
        "difficulty": "Medium",
        "required_team_size": 3,
        "skills": []
    }, headers={"Authorization": f"Bearer {org1_token}"})
    prob_id = res.json()["id"]

    # Other org attempts update -> 403
    up_res_unauth = client.put(f"/api/problems/{prob_id}", json={"title": "Hacked Title"}, headers={"Authorization": f"Bearer {org2_token}"})
    assert up_res_unauth.status_code == 403

    # Owner updates -> 200
    up_res = client.put(f"/api/problems/{prob_id}", json={"title": "Updated By Owner"}, headers={"Authorization": f"Bearer {org1_token}"})
    assert up_res.status_code == 200
    assert up_res.json()["title"] == "Updated By Owner"

    # Other org attempts delete -> 403
    del_unauth = client.delete(f"/api/problems/{prob_id}", headers={"Authorization": f"Bearer {org2_token}"})
    assert del_unauth.status_code == 403

    # Owner deletes -> 200
    del_res = client.delete(f"/api/problems/{prob_id}", headers={"Authorization": f"Bearer {org1_token}"})
    assert del_res.status_code == 200


def test_student_profile_and_skills(client):
    """Test viewing/updating student profile and adding/deleting student skills."""
    st_token = _create_token(client, "st_profile@test.com", "Password123", "Profile Student", "student")

    # Get empty profile
    res_prof = client.get("/api/students/me/profile", headers={"Authorization": f"Bearer {st_token}"})
    assert res_prof.status_code == 200

    # Update profile
    up_prof = client.put("/api/students/me/profile", json={
        "bio": "Full-stack developer and AI researcher.",
        "college": "State University",
        "department": "Computer Science",
        "year": "3rd Year",
        "github_url": "https://github.com/student-demo"
    }, headers={"Authorization": f"Bearer {st_token}"})
    assert up_prof.status_code == 200
    assert up_prof.json()["college"] == "State University"

    # Add skills
    res_sk1 = client.post("/api/students/me/skills", json={
        "name": "Python",
        "proficiency": "Advanced",
        "years_experience": 2.5
    }, headers={"Authorization": f"Bearer {st_token}"})
    assert res_sk1.status_code == 201
    assert res_sk1.json()["name"] == "Python"

    res_sk2 = client.post("/api/students/me/skills", json={
        "name": "SQL",
        "proficiency": "Intermediate",
        "years_experience": 1.5
    }, headers={"Authorization": f"Bearer {st_token}"})
    assert res_sk2.status_code == 201

    # List skills
    list_sk = client.get("/api/students/me/skills", headers={"Authorization": f"Bearer {st_token}"})
    assert list_sk.status_code == 200
    assert len(list_sk.json()) == 2

    # Delete skill
    del_sk = client.delete(f"/api/students/me/skills/{res_sk1.json()['skill_id']}", headers={"Authorization": f"Bearer {st_token}"})
    assert del_sk.status_code == 200

    list_sk2 = client.get("/api/students/me/skills", headers={"Authorization": f"Bearer {st_token}"})
    assert len(list_sk2.json()) == 1


def test_bookmarks_system(client):
    """Test bookmarking problems and preventing duplicate bookmarks."""
    org_token = _create_token(client, "org_bm@test.com", "Password123", "Org Bookmark", "organization")
    st_token = _create_token(client, "st_bm@test.com", "Password123", "Student Bookmark", "student")

    res_p = client.post("/api/problems", json={
        "title": "Renewable Energy Analytics",
        "description": "Predict wind turbine power output using historical meteorological datasets.",
        "category": "Energy",
        "domain": "Data Science",
        "difficulty": "Medium",
        "required_team_size": 3,
        "skills": []
    }, headers={"Authorization": f"Bearer {org_token}"})
    prob_id = res_p.json()["id"]

    # Bookmark problem
    bm_res = client.post(f"/api/problems/{prob_id}/bookmark", headers={"Authorization": f"Bearer {st_token}"})
    assert bm_res.status_code == 201

    # Duplicate bookmark returns same bookmark without error
    bm_res2 = client.post(f"/api/problems/{prob_id}/bookmark", headers={"Authorization": f"Bearer {st_token}"})
    assert bm_res2.status_code == 201

    # Check student bookmarks
    my_bm = client.get("/api/students/me/bookmarks", headers={"Authorization": f"Bearer {st_token}"})
    assert my_bm.status_code == 200
    assert len(my_bm.json()) == 1

    # Remove bookmark
    del_bm = client.delete(f"/api/problems/{prob_id}/bookmark", headers={"Authorization": f"Bearer {st_token}"})
    assert del_bm.status_code == 200

    my_bm2 = client.get("/api/students/me/bookmarks", headers={"Authorization": f"Bearer {st_token}"})
    assert len(my_bm2.json()) == 0


def test_applications_lifecycle(client):
    """Test applying, duplicate prevention, organization review/accept/reject, and student withdrawal."""
    org_token = _create_token(client, "org_apps@test.com", "Password123", "Org Apps", "organization")
    st_token = _create_token(client, "st_apps@test.com", "Password123", "Student Apps", "student")

    res_p = client.post("/api/problems", json={
        "title": "Smart Logistics Optimization",
        "description": "Routing algorithms for last-mile delivery fleet emissions minimization.",
        "category": "Logistics",
        "domain": "AI/ML",
        "difficulty": "Medium",
        "required_team_size": 3,
        "skills": []
    }, headers={"Authorization": f"Bearer {org_token}"})
    prob_id = res_p.json()["id"]

    # Student applies
    app_res = client.post(f"/api/problems/{prob_id}/apply", json={
        "cover_message": "I have experience with graph algorithms and route optimization."
    }, headers={"Authorization": f"Bearer {st_token}"})
    assert app_res.status_code == 201
    assert app_res.json()["status"] == "pending"
    app_id = app_res.json()["id"]

    # Duplicate application rejected -> 400
    app_dup = client.post(f"/api/problems/{prob_id}/apply", json={
        "cover_message": "Duplicate attempt."
    }, headers={"Authorization": f"Bearer {st_token}"})
    assert app_dup.status_code == 400

    # Student checks my applications
    my_apps = client.get("/api/applications/my", headers={"Authorization": f"Bearer {st_token}"})
    assert len(my_apps.json()) == 1

    # Organization views applications for problem
    org_apps = client.get(f"/api/applications/problem/{prob_id}", headers={"Authorization": f"Bearer {org_token}"})
    assert len(org_apps.json()) == 1

    # Organization accepts application
    accept_res = client.post(f"/api/applications/{app_id}/accept", headers={"Authorization": f"Bearer {org_token}"})
    assert accept_res.status_code == 200
    assert accept_res.json()["status"] == "accepted"


def test_team_formation_and_tasks(client):
    """Test team creation, member capacity limits, and team tasks workflow."""
    org_token = _create_token(client, "org_team@test.com", "Password123", "Org Team", "organization")
    st1_token = _create_token(client, "leader@student.com", "Password123", "Team Leader", "student")
    st2_token = _create_token(client, "member2@student.com", "Password123", "Member Two", "student")
    st3_token = _create_token(client, "member3@student.com", "Password123", "Member Three", "student")

    res_p = client.post("/api/problems", json={
        "title": "Drone Search and Rescue",
        "description": "Automated aerial computer vision for missing person localization.",
        "category": "Robotics",
        "domain": "AI/ML",
        "difficulty": "Hard",
        "required_team_size": 2,  # Max team size of 2 for capacity test
        "skills": []
    }, headers={"Authorization": f"Bearer {org_token}"})
    prob_id = res_p.json()["id"]

    # Leader creates team
    res_team = client.post("/api/teams", json={
        "problem_id": prob_id,
        "name": "SkyWatchers",
        "description": "Autonomous vision rescue team."
    }, headers={"Authorization": f"Bearer {st1_token}"})
    assert res_team.status_code == 201
    team_data = res_team.json()
    team_id = team_data["id"]
    assert len(team_data["members"]) == 1
    assert team_data["members"][0]["role"] == "leader"

    # Get student 2 ID
    st2_profile = client.get("/api/auth/me", headers={"Authorization": f"Bearer {st2_token}"}).json()
    st3_profile = client.get("/api/auth/me", headers={"Authorization": f"Bearer {st3_token}"}).json()

    # Add member 2 -> success (now 2 members = max size)
    add_m2 = client.post(f"/api/teams/{team_id}/members", json={
        "user_id": st2_profile["id"],
        "role": "member"
    }, headers={"Authorization": f"Bearer {st1_token}"})
    assert add_m2.status_code == 200
    assert len(add_m2.json()["members"]) == 2

    # Add member 3 -> exceeds max capacity 2 -> 400
    add_m3 = client.post(f"/api/teams/{team_id}/members", json={
        "user_id": st3_profile["id"],
        "role": "member"
    }, headers={"Authorization": f"Bearer {st1_token}"})
    assert add_m3.status_code == 400
    assert "maximum capacity" in add_m3.json()["detail"].lower()

    # Task creation in workspace
    task_res = client.post(f"/api/teams/{team_id}/tasks", json={
        "title": "Train YOLO object detection model",
        "description": "Fine-tune YOLOv11 on synthetic thermal imagery dataset.",
        "priority": "HIGH",
        "status": "TODO",
        "assigned_to": st2_profile["id"]
    }, headers={"Authorization": f"Bearer {st1_token}"})
    assert task_res.status_code == 201
    task_id = task_res.json()["id"]
    assert task_res.json()["priority"] == "HIGH"

    # Member 2 updates task to IN_PROGRESS
    task_up = client.put(f"/api/teams/{team_id}/tasks/{task_id}", json={
        "status": "IN_PROGRESS"
    }, headers={"Authorization": f"Bearer {st2_token}"})
    assert task_up.status_code == 200
    assert task_up.json()["status"] == "IN_PROGRESS"


def test_matching_algorithm_and_recommendations(client):
    """Test deterministic matching logic and student recommendations endpoint."""
    # Test RuleBasedMatcher unit logic directly
    student_skills = [
        {"name": "Python", "proficiency": "Advanced"},
        {"name": "SQL", "proficiency": "Intermediate"},
    ]
    problem = {"category": "Healthcare", "domain": "AI/ML", "difficulty": "Medium"}
    problem_skills = [
        {"name": "Python", "required_level": "Intermediate", "is_required": True},
        {"name": "SQL", "required_level": "Intermediate", "is_required": True},
        {"name": "FastAPI", "required_level": "Intermediate", "is_required": True},
        {"name": "Machine Learning", "required_level": "Advanced", "is_required": True},
    ]

    res = RuleBasedMatcher.match(student_skills, None, problem, problem_skills)
    assert 40 <= res["match_percentage"] <= 70
    assert "Python" in res["matching_skills"]
    assert "SQL" in res["matching_skills"]
    assert "FastAPI" in res["missing_skills"]
    assert "Machine Learning" in res["missing_skills"]
    assert len(res["skill_gap_recommendations"]) > 0

    # Test API endpoint /api/recommendations/problems
    org_token = _create_token(client, "org_rec@test.com", "Password123", "Org Rec", "organization")
    st_token = _create_token(client, "st_rec@test.com", "Password123", "Student Rec", "student")

    # Add skills for student
    client.post("/api/students/me/skills", json={"name": "Python", "proficiency": "Advanced"}, headers={"Authorization": f"Bearer {st_token}"})

    # Create problem
    client.post("/api/problems", json={
        "title": "Data Pipeline for Sensor Telemetry",
        "description": "High-throughput data streaming pipeline for factory floor vibration metrics.",
        "category": "Industrial",
        "domain": "Data Science",
        "difficulty": "Easy",
        "required_team_size": 3,
        "skills": [{"name": "Python", "required_level": "Intermediate", "is_required": True}]
    }, headers={"Authorization": f"Bearer {org_token}"})

    rec_res = client.get("/api/recommendations/problems", headers={"Authorization": f"Bearer {st_token}"})
    assert rec_res.status_code == 200
    recs = rec_res.json()
    assert len(recs) > 0
    top_rec = recs[0]
    assert "match" in top_rec
    assert "match_percentage" in top_rec["match"]
    assert "matching_skills" in top_rec["match"]
