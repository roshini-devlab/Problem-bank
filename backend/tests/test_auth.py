def test_health_endpoint(client):
    """Test the /api/health endpoint returns expected service status."""
    response = client.get("/api/health")
    assert response.status_code == 200
    data = response.json()
    assert data["status"] == "ok"
    assert data["service"] == "problem-bank-backend"


def test_successful_registration(client):
    """Test registering a new student account."""
    payload = {
        "full_name": "Alice Innovator",
        "email": "alice@example.com",
        "password": "SecurePassword123",
        "role": "student"
    }
    response = client.post("/api/auth/register", json=payload)
    assert response.status_code == 201
    data = response.json()
    assert data["email"] == "alice@example.com"
    assert data["full_name"] == "Alice Innovator"
    assert data["role"] == "student"
    assert data["is_active"] is True
    assert "id" in data
    # Password must NEVER be returned in response
    assert "password" not in data
    assert "password_hash" not in data


def test_duplicate_email_registration(client):
    """Test that registering an existing email returns HTTP 400."""
    payload = {
        "full_name": "Bob Organization",
        "email": "bob@org.com",
        "password": "SecurePassword123",
        "role": "organization"
    }
    # First registration
    res1 = client.post("/api/auth/register", json=payload)
    assert res1.status_code == 201

    # Second registration with duplicate email
    res2 = client.post("/api/auth/register", json=payload)
    assert res2.status_code == 400
    assert "already exists" in res2.json()["detail"].lower()


def test_cannot_register_as_admin(client):
    """Test that users cannot register with the admin role."""
    payload = {
        "full_name": "Malicious Admin",
        "email": "admin@example.com",
        "password": "SecurePassword123",
        "role": "admin"
    }
    response = client.post("/api/auth/register", json=payload)
    assert response.status_code == 422


def test_password_requirements_validation(client):
    """Test that passwords shorter than 8 chars or missing numbers are rejected."""
    # Too short
    res_short = client.post("/api/auth/register", json={
        "full_name": "Short Pass",
        "email": "short@example.com",
        "password": "short",
        "role": "student"
    })
    assert res_short.status_code == 422

    # No numbers
    res_no_num = client.post("/api/auth/register", json={
        "full_name": "No Number",
        "email": "nonum@example.com",
        "password": "lettersonlypassword",
        "role": "student"
    })
    assert res_no_num.status_code == 422


def test_invalid_email_format(client):
    """Test that malformed email strings are rejected."""
    response = client.post("/api/auth/register", json={
        "full_name": "Bad Email",
        "email": "not-an-email",
        "password": "SecurePassword123",
        "role": "student"
    })
    assert response.status_code == 422


def test_successful_login(client):
    """Test successful login returns access token and user information."""
    # Register user
    reg_payload = {
        "full_name": "Carol Mentor",
        "email": "carol@mentor.org",
        "password": "MentorPassword999",
        "role": "mentor"
    }
    client.post("/api/auth/register", json=reg_payload)

    # Login
    login_payload = {
        "email": "carol@mentor.org",
        "password": "MentorPassword999"
    }
    response = client.post("/api/auth/login", json=login_payload)
    assert response.status_code == 200
    data = response.json()
    assert "access_token" in data
    assert data["token_type"] == "bearer"
    assert data["user"]["email"] == "carol@mentor.org"
    assert data["user"]["role"] == "mentor"


def test_invalid_login_wrong_password(client):
    """Test login with wrong password returns HTTP 401."""
    reg_payload = {
        "full_name": "David Student",
        "email": "david@student.edu",
        "password": "GoodPassword123",
        "role": "student"
    }
    client.post("/api/auth/register", json=reg_payload)

    # Attempt wrong password
    login_payload = {
        "email": "david@student.edu",
        "password": "WrongPassword123"
    }
    response = client.post("/api/auth/login", json=login_payload)
    assert response.status_code == 401
    assert "Invalid email or password" in response.json()["detail"]


def test_invalid_login_nonexistent_email(client):
    """Test login with non-existent email returns HTTP 401."""
    login_payload = {
        "email": "nonexistent@example.com",
        "password": "SomePassword123"
    }
    response = client.post("/api/auth/login", json=login_payload)
    assert response.status_code == 401
    assert "Invalid email or password" in response.json()["detail"]


def test_protected_me_endpoint_success(client):
    """Test accessing /api/auth/me with valid bearer token."""
    reg_payload = {
        "full_name": "Eva Innovator",
        "email": "eva@innovate.org",
        "password": "EvaPassword123",
        "role": "student"
    }
    client.post("/api/auth/register", json=reg_payload)

    login_res = client.post("/api/auth/login", json={
        "email": "eva@innovate.org",
        "password": "EvaPassword123"
    })
    token = login_res.json()["access_token"]

    # Call /api/auth/me
    headers = {"Authorization": f"Bearer {token}"}
    me_res = client.get("/api/auth/me", headers=headers)
    assert me_res.status_code == 200
    me_data = me_res.json()
    assert me_data["email"] == "eva@innovate.org"
    assert me_data["full_name"] == "Eva Innovator"
    assert me_data["role"] == "student"


def test_protected_me_endpoint_missing_token(client):
    """Test accessing /api/auth/me without token returns HTTP 401."""
    response = client.get("/api/auth/me")
    assert response.status_code == 401


def test_protected_me_endpoint_invalid_token(client):
    """Test accessing /api/auth/me with forged or invalid token returns HTTP 401."""
    headers = {"Authorization": "Bearer totally_invalid_fake_token_string"}
    response = client.get("/api/auth/me", headers=headers)
    assert response.status_code == 401
