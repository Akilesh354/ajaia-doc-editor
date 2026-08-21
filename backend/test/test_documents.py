from fastapi.testclient import TestClient
from app.main import app

client = TestClient(app)


def test_create_document():
    response = client.post(
        "/documents/",
        params={
            "title": "Automated Test Document",
            "owner_id": 1,
        },
    )

    assert response.status_code == 200

    data = response.json()

    assert data["title"] == "Automated Test Document"
    assert data["owner_id"] == 1