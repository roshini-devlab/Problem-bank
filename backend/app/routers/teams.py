from typing import List
from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy.orm import Session
from app.core.deps import get_current_user
from app.db.session import get_db
from app.models.problem import Problem
from app.models.team import Team
from app.models.team_member import TeamMember
from app.models.team_task import TeamTask
from app.models.user import User, UserRole
from app.schemas.team import (
    AddMemberRequest,
    TeamCreate,
    TeamMemberOut,
    TeamResponse,
    TeamTaskCreate,
    TeamTaskOut,
    TeamTaskUpdate,
    TeamUpdate,
)
from app.services.notification_service import create_notification

router = APIRouter()



def _format_team_response(team: Team) -> TeamResponse:
    members_out = [
        TeamMemberOut(
            id=m.id,
            user_id=m.user_id,
            full_name=m.user.full_name if m.user else "Unknown",
            email=m.user.email if m.user else "",
            role=m.role,
            joined_at=m.joined_at,
        )
        for m in team.members
    ]
    tasks_out = [
        TeamTaskOut(
            id=t.id,
            team_id=t.team_id,
            title=t.title,
            description=t.description,
            assigned_to=t.assigned_to,
            assignee_name=t.assignee.full_name if t.assignee else None,
            status=t.status,
            priority=t.priority,
            due_date=t.due_date,
            created_at=t.created_at,
            updated_at=t.updated_at,
        )
        for t in team.tasks
    ]
    return TeamResponse(
        id=team.id,
        problem_id=team.problem_id,
        problem_title=team.problem.title if team.problem else None,
        name=team.name,
        description=team.description,
        created_by=team.created_by,
        leader_name=team.leader.full_name if team.leader else None,
        status=team.status,
        required_team_size=team.problem.required_team_size if team.problem else 5,
        members=members_out,
        tasks=tasks_out,
        created_at=team.created_at,
        updated_at=team.updated_at,
    )


@router.post(
    "",
    response_model=TeamResponse,
    status_code=status.HTTP_201_CREATED,
    summary="Create a new team for a problem"
)
def create_team(
    team_in: TeamCreate,
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db)
):
    problem = db.query(Problem).filter(Problem.id == team_in.problem_id).first()
    if not problem:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Problem not found")

    team = Team(
        problem_id=team_in.problem_id,
        name=team_in.name.strip(),
        description=team_in.description,
        created_by=current_user.id,
        status="forming",
    )
    db.add(team)
    db.flush()

    # Automatically add creator as leader
    leader_member = TeamMember(
        team_id=team.id,
        user_id=current_user.id,
        role="leader",
    )
    db.add(leader_member)
    db.commit()
    db.refresh(team)

    return _format_team_response(team)


@router.get(
    "/my",
    response_model=List[TeamResponse],
    summary="Get teams the current user belongs to"
)
def get_my_teams(
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db)
):
    team_ids = (
        db.query(TeamMember.team_id)
        .filter(TeamMember.user_id == current_user.id)
        .subquery()
    )
    teams = db.query(Team).filter(Team.id.in_(team_ids)).order_by(Team.created_at.desc()).all()
    return [_format_team_response(t) for t in teams]


@router.get(
    "/{team_id}",
    response_model=TeamResponse,
    summary="Get single team details and workspace"
)
def get_team(
    team_id: int,
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db)
):
    team = db.query(Team).filter(Team.id == team_id).first()
    if not team:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Team not found")

    # Verify user is a member of the team or org owner
    is_member = any(m.user_id == current_user.id for m in team.members)
    is_org = team.problem.organization_id == current_user.id
    if not is_member and not is_org and current_user.role != UserRole.ADMIN:
        raise HTTPException(
            status_code=status.HTTP_403_FORBIDDEN,
            detail="You are not authorized to view this team's private workspace"
        )

    return _format_team_response(team)


@router.put(
    "/{team_id}",
    response_model=TeamResponse,
    summary="Update team details (Leader only)"
)
def update_team(
    team_id: int,
    team_in: TeamUpdate,
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db)
):
    team = db.query(Team).filter(Team.id == team_id).first()
    if not team:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Team not found")

    if team.created_by != current_user.id and current_user.role != UserRole.ADMIN:
        raise HTTPException(
            status_code=status.HTTP_403_FORBIDDEN,
            detail="Only the team leader can modify team information"
        )

    if team_in.name is not None:
        team.name = team_in.name.strip()
    if team_in.description is not None:
        team.description = team_in.description
    if team_in.status is not None:
        team.status = team_in.status

    db.commit()
    db.refresh(team)
    return _format_team_response(team)


@router.post(
    "/{team_id}/members",
    response_model=TeamResponse,
    summary="Add a member to team (Leader only)"
)
def add_team_member(
    team_id: int,
    req: AddMemberRequest,
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db)
):
    team = db.query(Team).filter(Team.id == team_id).first()
    if not team:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Team not found")

    if team.created_by != current_user.id and current_user.role != UserRole.ADMIN:
        raise HTTPException(
            status_code=status.HTTP_403_FORBIDDEN,
            detail="Only the team leader can add members"
        )

    # Check maximum team size
    max_size = team.problem.required_team_size if team.problem else 5
    if len(team.members) >= max_size:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail=f"Team has reached maximum capacity of {max_size} members"
        )

    # Check target user exists
    target_user = db.query(User).filter(User.id == req.user_id).first()
    if not target_user:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="User not found")

    # Prevent duplicate member
    if any(m.user_id == req.user_id for m in team.members):
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="User is already a member of this team"
        )

    new_member = TeamMember(
        team_id=team_id,
        user_id=req.user_id,
        role=req.role or "member",
    )
    db.add(new_member)
    create_notification(
        db, req.user_id, "Added to Team",
        f"You have been added to team '{team.name}'.",
        "TEAM"
    )
    db.commit()
    db.refresh(team)
    return _format_team_response(team)


@router.delete(
    "/{team_id}/members/{user_id}",
    status_code=status.HTTP_200_OK,
    summary="Remove a member from team (Leader or self)"
)
def remove_team_member(
    team_id: int,
    user_id: int,
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db)
):
    team = db.query(Team).filter(Team.id == team_id).first()
    if not team:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Team not found")

    is_leader = team.created_by == current_user.id
    is_self = current_user.id == user_id
    if not is_leader and not is_self and current_user.role != UserRole.ADMIN:
        raise HTTPException(
            status_code=status.HTTP_403_FORBIDDEN,
            detail="Not authorized to remove this team member"
        )

    # Cannot remove team leader unless team is deleted
    if user_id == team.created_by and not is_self:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="Cannot remove team leader from team"
        )

    member = db.query(TeamMember).filter(
        TeamMember.team_id == team_id,
        TeamMember.user_id == user_id
    ).first()
    if not member:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Team member not found")

    db.delete(member)
    db.commit()
    return {"message": "Team member removed successfully"}


# ----------------------------------------------------
# Team Tasks
# ----------------------------------------------------

@router.post(
    "/{team_id}/tasks",
    response_model=TeamTaskOut,
    status_code=status.HTTP_201_CREATED,
    summary="Create a new task in team workspace"
)
def create_team_task(
    team_id: int,
    task_in: TeamTaskCreate,
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db)
):
    team = db.query(Team).filter(Team.id == team_id).first()
    if not team:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Team not found")

    is_member = any(m.user_id == current_user.id for m in team.members)
    if not is_member and current_user.role != UserRole.ADMIN:
        raise HTTPException(
            status_code=status.HTTP_403_FORBIDDEN,
            detail="Only team members can create tasks"
        )

    task = TeamTask(
        team_id=team_id,
        title=task_in.title.strip(),
        description=task_in.description,
        assigned_to=task_in.assigned_to,
        status=task_in.status or "TODO",
        priority=task_in.priority or "MEDIUM",
        due_date=task_in.due_date,
    )
    db.add(task)
    db.commit()
    db.refresh(task)

    return TeamTaskOut(
        id=task.id,
        team_id=task.team_id,
        title=task.title,
        description=task.description,
        assigned_to=task.assigned_to,
        assignee_name=task.assignee.full_name if task.assignee else None,
        status=task.status,
        priority=task.priority,
        due_date=task.due_date,
        created_at=task.created_at,
        updated_at=task.updated_at,
    )


@router.get(
    "/{team_id}/tasks",
    response_model=List[TeamTaskOut],
    summary="List all tasks for a team"
)
def list_team_tasks(
    team_id: int,
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db)
):
    team = db.query(Team).filter(Team.id == team_id).first()
    if not team:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Team not found")

    tasks = db.query(TeamTask).filter(TeamTask.team_id == team_id).order_by(TeamTask.created_at.desc()).all()
    return [
        TeamTaskOut(
            id=t.id,
            team_id=t.team_id,
            title=t.title,
            description=t.description,
            assigned_to=t.assigned_to,
            assignee_name=t.assignee.full_name if t.assignee else None,
            status=t.status,
            priority=t.priority,
            due_date=t.due_date,
            created_at=t.created_at,
            updated_at=t.updated_at,
        )
        for t in tasks
    ]


@router.put(
    "/{team_id}/tasks/{task_id}",
    response_model=TeamTaskOut,
    summary="Update a task status, priority, or assignee"
)
def update_team_task(
    team_id: int,
    task_id: int,
    task_in: TeamTaskUpdate,
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db)
):
    task = db.query(TeamTask).filter(TeamTask.id == task_id, TeamTask.team_id == team_id).first()
    if not task:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Task not found")

    # Verify user is a member of the team
    is_member = any(m.user_id == current_user.id for m in task.team.members)
    if not is_member and current_user.role != UserRole.ADMIN:
        raise HTTPException(status_code=status.HTTP_403_FORBIDDEN, detail="Not authorized to update tasks")

    update_data = task_in.model_dump(exclude_unset=True)
    for field, value in update_data.items():
        setattr(task, field, value)

    db.commit()
    db.refresh(task)

    return TeamTaskOut(
        id=task.id,
        team_id=task.team_id,
        title=task.title,
        description=task.description,
        assigned_to=task.assigned_to,
        assignee_name=task.assignee.full_name if task.assignee else None,
        status=task.status,
        priority=task.priority,
        due_date=task.due_date,
        created_at=task.created_at,
        updated_at=task.updated_at,
    )


@router.delete(
    "/{team_id}/tasks/{task_id}",
    status_code=status.HTTP_200_OK,
    summary="Delete a task from team workspace"
)
def delete_team_task(
    team_id: int,
    task_id: int,
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db)
):
    task = db.query(TeamTask).filter(TeamTask.id == task_id, TeamTask.team_id == team_id).first()
    if not task:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Task not found")

    is_member = any(m.user_id == current_user.id for m in task.team.members)
    if not is_member and current_user.role != UserRole.ADMIN:
        raise HTTPException(status_code=status.HTTP_403_FORBIDDEN, detail="Not authorized to delete tasks")

    db.delete(task)
    db.commit()
    return {"message": "Task deleted successfully"}
