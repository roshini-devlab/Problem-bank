"""Seed data utility for Phase 2 demo testing.

Provides realistic sample organizations, skills, problems, and student accounts.
All demo accounts use password: 'DemoPassword123'
"""
import sys
import os

# Add backend directory to sys.path
sys.path.insert(0, os.path.realpath(os.path.join(os.path.dirname(__file__), "../..")))

from app.core.security import hash_password
from app.db.session import SessionLocal
from app.models.application import Application
from app.models.problem import Problem
from app.models.problem_skill import ProblemSkill
from app.models.skill import Skill
from app.models.student_profile import StudentProfile
from app.models.student_skill import StudentSkill
from app.models.user import User, UserRole

DEMO_PASSWORD = "DemoPassword123"

SKILLS_DATA = [
    {"name": "Python", "category": "Programming Languages"},
    {"name": "SQL", "category": "Database"},
    {"name": "Machine Learning", "category": "AI & Data Science"},
    {"name": "React", "category": "Web Development"},
    {"name": "FastAPI", "category": "Web Development"},
    {"name": "Cybersecurity", "category": "Security"},
    {"name": "Cloud", "category": "Cloud & DevOps"},
    {"name": "Data Analytics", "category": "AI & Data Science"},
    {"name": "IoT", "category": "Hardware & Embedded"},
    {"name": "UI/UX", "category": "Design"},
]

ORGANIZATIONS_DATA = [
    {
        "full_name": "HealthTech Labs (Demo)",
        "email": "healthtech@demo.org",
        "role": UserRole.ORGANIZATION,
    },
    {
        "full_name": "Smart City Innovations (Demo)",
        "email": "smartcity@demo.org",
        "role": UserRole.ORGANIZATION,
    },
    {
        "full_name": "CyberSafe Systems (Demo)",
        "email": "cybersafe@demo.org",
        "role": UserRole.ORGANIZATION,
    },
    {
        "full_name": "GreenTech Solutions (Demo)",
        "email": "greentech@demo.org",
        "role": UserRole.ORGANIZATION,
    },
]

PROBLEMS_DATA = [
    {
        "org_email": "healthtech@demo.org",
        "title": "AI Healthcare Risk Monitor",
        "description": "Develop a real-time risk assessment model to flag early warning signs for chronic conditions from patient vitals and health telemetry streams.",
        "category": "Healthcare",
        "domain": "AI/ML",
        "difficulty": "Hard",
        "required_team_size": 4,
        "expected_outcome": "A predictive pipeline with an interactive clinician dashboard and alert trigger webhook system.",
        "estimated_duration": "8 weeks",
        "skills": [
            {"name": "Python", "required_level": "Advanced", "is_required": True},
            {"name": "Machine Learning", "required_level": "Advanced", "is_required": True},
            {"name": "SQL", "required_level": "Intermediate", "is_required": True},
            {"name": "FastAPI", "required_level": "Intermediate", "is_required": True},
        ],
    },
    {
        "org_email": "smartcity@demo.org",
        "title": "Smart Campus Energy Optimizer",
        "description": "Analyze facility smart meter telemetry to predict HVAC and lighting power spikes, recommending automated load balancing schedules across academic buildings.",
        "category": "Sustainability",
        "domain": "IoT/Hardware",
        "difficulty": "Medium",
        "required_team_size": 3,
        "expected_outcome": "An anomaly detection algorithm that reduces peak grid consumption by estimated 15%.",
        "estimated_duration": "6 weeks",
        "skills": [
            {"name": "Python", "required_level": "Intermediate", "is_required": True},
            {"name": "IoT", "required_level": "Intermediate", "is_required": True},
            {"name": "Cloud", "required_level": "Intermediate", "is_required": True},
            {"name": "Data Analytics", "required_level": "Beginner", "is_required": False},
        ],
    },
    {
        "org_email": "cybersafe@demo.org",
        "title": "Cyber Threat Detection System",
        "description": "Construct an automated threat intelligence scanner analyzing packet headers and DNS query logs for intrusion patterns and malware beaconing.",
        "category": "Cybersecurity",
        "domain": "Security",
        "difficulty": "Hard",
        "required_team_size": 4,
        "expected_outcome": "A containerized microservice that ingests SIEM events and flags suspicious IPs with MITRE ATT&CK mapping.",
        "estimated_duration": "10 weeks",
        "skills": [
            {"name": "Cybersecurity", "required_level": "Advanced", "is_required": True},
            {"name": "Python", "required_level": "Intermediate", "is_required": True},
            {"name": "Cloud", "required_level": "Intermediate", "is_required": True},
            {"name": "SQL", "required_level": "Intermediate", "is_required": False},
        ],
    },
    {
        "org_email": "greentech@demo.org",
        "title": "Waste Management Prediction",
        "description": "Design an automated route optimization and fill-level forecasting model for municipal recycling and organic waste receptacles.",
        "category": "Smart Cities",
        "domain": "Data Science",
        "difficulty": "Medium",
        "required_team_size": 3,
        "expected_outcome": "A fleet routing algorithm and geospatial heat map showing high-density collection demand.",
        "estimated_duration": "6 weeks",
        "skills": [
            {"name": "Python", "required_level": "Intermediate", "is_required": True},
            {"name": "Data Analytics", "required_level": "Intermediate", "is_required": True},
            {"name": "Machine Learning", "required_level": "Beginner", "is_required": False},
        ],
    },
    {
        "org_email": "healthtech@demo.org",
        "title": "Student Mental Wellness Assistant",
        "description": "Create a private, accessible student wellness companion application with daily check-ins, mindful breathing guidance, and campus support resource routing.",
        "category": "Education",
        "domain": "Web/Mobile",
        "difficulty": "Easy",
        "required_team_size": 3,
        "expected_outcome": "A responsive web application with encrypted journaling and local campus counseling directory.",
        "estimated_duration": "4 weeks",
        "skills": [
            {"name": "React", "required_level": "Intermediate", "is_required": True},
            {"name": "UI/UX", "required_level": "Intermediate", "is_required": True},
            {"name": "Python", "required_level": "Beginner", "is_required": False},
        ],
    },
]

DEMO_STUDENTS = [
    {
        "full_name": "Alex Chen (Demo Student)",
        "email": "alex.student@demo.edu",
        "role": UserRole.STUDENT,
        "profile": {
            "bio": "Passionate computer science student focused on full-stack engineering and machine learning applications.",
            "college": "Institute of Technology",
            "department": "Computer Science & Engineering",
            "year": "3rd Year",
            "experience": "2 years academic & project experience",
            "github_url": "https://github.com/alexchen-demo",
            "linkedin_url": "https://linkedin.com/in/alexchen-demo",
        },
        "skills": [
            {"name": "Python", "proficiency": "Advanced", "years_experience": 2.5},
            {"name": "SQL", "proficiency": "Intermediate", "years_experience": 2.0},
            {"name": "React", "proficiency": "Intermediate", "years_experience": 1.5},
            {"name": "FastAPI", "proficiency": "Intermediate", "years_experience": 1.0},
        ],
    },
    {
        "full_name": "Sarah Miller (Demo Student)",
        "email": "sarah.student@demo.edu",
        "role": UserRole.STUDENT,
        "profile": {
            "bio": "Information security enthusiast and cloud architect student seeking hands-on defensive security challenges.",
            "college": "State Polytechnic",
            "department": "Cybersecurity & Networks",
            "year": "4th Year",
            "experience": "3 years including SOC internship",
            "github_url": "https://github.com/sarahmiller-demo",
        },
        "skills": [
            {"name": "Cybersecurity", "proficiency": "Advanced", "years_experience": 3.0},
            {"name": "Cloud", "proficiency": "Intermediate", "years_experience": 2.0},
            {"name": "Python", "proficiency": "Intermediate", "years_experience": 2.0},
        ],
    },
]


def seed_database(reset: bool = False):
    """Seed the database with sample skills, organizations, problems, and students."""
    db = SessionLocal()
    try:
        pw_hash = hash_password(DEMO_PASSWORD)

        # 1. Seed Skills
        skill_objs = {}
        for s in SKILLS_DATA:
            existing_skill = db.query(Skill).filter(Skill.name == s["name"]).first()
            if not existing_skill:
                existing_skill = Skill(name=s["name"], category=s["category"])
                db.add(existing_skill)
                db.flush()
            skill_objs[s["name"]] = existing_skill

        # 2. Seed Organizations
        org_objs = {}
        for org_data in ORGANIZATIONS_DATA:
            user = db.query(User).filter(User.email == org_data["email"]).first()
            if not user:
                user = User(
                    full_name=org_data["full_name"],
                    email=org_data["email"],
                    password_hash=pw_hash,
                    role=org_data["role"],
                    is_active=True,
                )
                db.add(user)
                db.flush()
            org_objs[org_data["email"]] = user

        # 3. Seed Problems
        for prob_data in PROBLEMS_DATA:
            org = org_objs.get(prob_data["org_email"])
            if not org:
                continue

            existing_p = db.query(Problem).filter(Problem.title == prob_data["title"]).first()
            if not existing_p:
                p = Problem(
                    organization_id=org.id,
                    title=prob_data["title"],
                    description=prob_data["description"],
                    category=prob_data["category"],
                    domain=prob_data["domain"],
                    difficulty=prob_data["difficulty"],
                    required_team_size=prob_data["required_team_size"],
                    expected_outcome=prob_data["expected_outcome"],
                    estimated_duration=prob_data["estimated_duration"],
                    status="Open",
                )
                db.add(p)
                db.flush()

                for s_req in prob_data["skills"]:
                    skill = skill_objs.get(s_req["name"])
                    if not skill:
                        skill = Skill(name=s_req["name"], category=prob_data["category"])
                        db.add(skill)
                        db.flush()
                        skill_objs[s_req["name"]] = skill

                    ps = ProblemSkill(
                        problem_id=p.id,
                        skill_id=skill.id,
                        required_level=s_req["required_level"],
                        is_required=s_req["is_required"],
                    )
                    db.add(ps)

        # 4. Seed Demo Students
        for st_data in DEMO_STUDENTS:
            user = db.query(User).filter(User.email == st_data["email"]).first()
            if not user:
                user = User(
                    full_name=st_data["full_name"],
                    email=st_data["email"],
                    password_hash=pw_hash,
                    role=st_data["role"],
                    is_active=True,
                )
                db.add(user)
                db.flush()

                # Profile
                prof = StudentProfile(
                    user_id=user.id,
                    bio=st_data["profile"].get("bio"),
                    college=st_data["profile"].get("college"),
                    department=st_data["profile"].get("department"),
                    year=st_data["profile"].get("year"),
                    experience=st_data["profile"].get("experience"),
                    github_url=st_data["profile"].get("github_url"),
                    linkedin_url=st_data["profile"].get("linkedin_url"),
                )
                db.add(prof)

                # Skills
                for sk in st_data["skills"]:
                    skill = skill_objs.get(sk["name"])
                    if skill:
                        ss = StudentSkill(
                            student_id=user.id,
                            skill_id=skill.id,
                            proficiency=sk["proficiency"],
                            years_experience=sk["years_experience"],
                        )
                        db.add(ss)

        # 5. Seed Admin User
        admin_user = db.query(User).filter(User.email == "admin@demo.gov").first()
        if not admin_user:
            admin_user = User(
                full_name="Platform Administrator",
                email="admin@demo.gov",
                password_hash=pw_hash,
                role=UserRole.ADMIN,
                is_active=True,
            )
            db.add(admin_user)
            db.flush()

        # 6. Seed Sample Applications
        alex = db.query(User).filter(User.email == "alex.student@demo.edu").first()
        sarah = db.query(User).filter(User.email == "sarah.student@demo.edu").first()
        p_health = db.query(Problem).filter(Problem.title == "AI Healthcare Risk Monitor").first()
        p_energy = db.query(Problem).filter(Problem.title == "Smart Campus Energy Optimizer").first()
        p_cyber = db.query(Problem).filter(Problem.title == "Cyber Threat Detection System").first()

        if alex and p_health:
            app1 = db.query(Application).filter(Application.student_id == alex.id, Application.problem_id == p_health.id).first()
            if not app1:
                app1 = Application(
                    student_id=alex.id,
                    problem_id=p_health.id,
                    status="accepted",
                    cover_message="I have strong experience in Python, FastAPI, and ML pipelines from previous university coursework."
                )
                db.add(app1)

        if alex and p_energy:
            app2 = db.query(Application).filter(Application.student_id == alex.id, Application.problem_id == p_energy.id).first()
            if not app2:
                app2 = Application(
                    student_id=alex.id,
                    problem_id=p_energy.id,
                    status="pending",
                    cover_message="Excited to apply telemetry analysis algorithms to campus energy conservation."
                )
                db.add(app2)

        if sarah and p_cyber:
            app3 = db.query(Application).filter(Application.student_id == sarah.id, Application.problem_id == p_cyber.id).first()
            if not app3:
                app3 = Application(
                    student_id=sarah.id,
                    problem_id=p_cyber.id,
                    status="accepted",
                    cover_message="Passionate about network traffic analysis and automated SIEM threat parsing."
                )
                db.add(app3)

        db.flush()

        # 7. Seed Sample Team & Tasks
        from app.models.team import Team
        from app.models.team_member import TeamMember
        from app.models.team_task import TeamTask

        if alex and p_health:
            team1 = db.query(Team).filter(Team.name == "Alpha Health AI").first()
            if not team1:
                team1 = Team(
                    problem_id=p_health.id,
                    name="Alpha Health AI",
                    description="Building the telemetry ingestion and predictive risk model.",
                    created_by=alex.id,
                    status="Active",
                )
                db.add(team1)
                db.flush()

                # Add members
                m1 = TeamMember(team_id=team1.id, user_id=alex.id, role="Leader")
                db.add(m1)
                if sarah:
                    m2 = TeamMember(team_id=team1.id, user_id=sarah.id, role="Member")
                    db.add(m2)

                # Add tasks
                t1 = TeamTask(
                    team_id=team1.id,
                    title="Design FastAPI ingestion schema",
                    description="Standardize patient telemetry JSON payload format.",
                    status="COMPLETED",
                    priority="HIGH",
                    assigned_to=alex.id,
                )
                t2 = TeamTask(
                    team_id=team1.id,
                    title="Train initial classification baseline",
                    description="Run scikit-learn random forest on telemetry dataset.",
                    status="IN_PROGRESS",
                    priority="HIGH",
                    assigned_to=alex.id,
                )
                t3 = TeamTask(
                    team_id=team1.id,
                    title="Setup Docker Compose test environment",
                    description="Containerize FastAPI server and PostgreSQL container.",
                    status="TODO",
                    priority="MEDIUM",
                    assigned_to=sarah.id if sarah else alex.id,
                )
                db.add_all([t1, t2, t3])

        # 8. Seed Sample Notifications
        from app.models.notification import Notification

        if alex:
            if not db.query(Notification).filter(Notification.user_id == alex.id).first():
                n1 = Notification(
                    user_id=alex.id,
                    title="Application Accepted!",
                    message="Congratulations! HealthTech Labs accepted your application for 'AI Healthcare Risk Monitor'.",
                    type="APPLICATION",
                    is_read=False,
                )
                n2 = Notification(
                    user_id=alex.id,
                    title="AI Match Alert",
                    message="You have a 92% match with 'AI Healthcare Risk Monitor' based on your Python and SQL skills.",
                    type="MATCH",
                    is_read=False,
                )
                db.add_all([n1, n2])

        health_org = db.query(User).filter(User.email == "healthtech@demo.org").first()
        if health_org:
            if not db.query(Notification).filter(Notification.user_id == health_org.id).first():
                n3 = Notification(
                    user_id=health_org.id,
                    title="New Applicant Received",
                    message="Alex Chen (Institute of Technology) submitted an application for 'AI Healthcare Risk Monitor'.",
                    type="APPLICATION",
                    is_read=False,
                )
                db.add(n3)

        db.commit()
        print("Demo seed data successfully loaded with Phase 3 Admin, Applications, Teams, Tasks, and Notifications!")
    except Exception as e:
        db.rollback()
        print(f"Error seeding database: {e}")
        raise e
    finally:
        db.close()


if __name__ == "__main__":
    seed_database()
