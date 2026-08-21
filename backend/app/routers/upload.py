from fastapi import APIRouter, Depends, File, HTTPException, UploadFile
from sqlalchemy.orm import Session

from app.database import get_db
from app.models.document import Document

router = APIRouter(prefix="/upload", tags=["File Upload"])

ALLOWED_EXTENSIONS = {".txt", ".md"}


@router.post("/")
async def upload_file(
    owner_id: int,
    file: UploadFile = File(...),
    db: Session = Depends(get_db)
):
    filename = file.filename or ""
    extension = "." + filename.rsplit(".", 1)[-1].lower() if "." in filename else ""

    if extension not in ALLOWED_EXTENSIONS:
        raise HTTPException(
            status_code=400,
            detail="Only .txt and .md files are supported"
        )

    file_content = await file.read()

    try:
        content = file_content.decode("utf-8")
    except UnicodeDecodeError:
        raise HTTPException(
            status_code=400,
            detail="File must be UTF-8 encoded text"
        )

    document = Document(
        title=filename.rsplit(".", 1)[0] or "Imported Document",
        content=content,
        owner_id=owner_id
    )

    db.add(document)
    db.commit()
    db.refresh(document)

    return {
        "message": "File imported successfully",
        "document": document
    }