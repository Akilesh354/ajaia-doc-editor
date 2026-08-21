from app.database import SessionLocal
from app.models.user import User


db = SessionLocal()

users = [
    User(name="Akilesh", email="akilesh@example.com"),
    User(name="Demo User", email="demo@example.com"),
]

for user in users:
    existing = db.query(User).filter(User.email == user.email).first()

    if not existing:
        db.add(user)

db.commit()

print("Demo users created successfully.")

db.close()