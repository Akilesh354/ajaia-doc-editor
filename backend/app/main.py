from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from app.routers.documents import router as documents_router
from app.routers.upload import router as upload_router
from app.routers.sharing import router as sharing_router
from app.database import Base, engine
from app.models import User, Document, DocumentShare

Base.metadata.create_all(bind=engine)

app = FastAPI(title="Ajaia Collaborative Document Editor")
app.include_router(documents_router)
app.include_router(upload_router)
app.include_router(sharing_router)
app.add_middleware(
    CORSMiddleware,
    allow_origins=[
        "http://localhost:5173",
        "http://127.0.0.1:5173",
    ],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)


@app.get("/")
def root():
    return {"message": "Ajaia Document Editor API is running"}


@app.get("/health")
def health():
    return {"status": "healthy"}