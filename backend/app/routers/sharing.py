from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session

from app.database import get_db
from app.models.document import Document
from app.models.share import DocumentShare
from app.models.user import User

router = APIRouter(prefix="/sharing", tags=["Sharing"])


@router.post("/{document_id}")
def share_document(
    document_id: int,
    owner_id: int,
    user_id: int,
    permission: str = "viewer",
    db: Session = Depends(get_db)
):
    document = (
        db.query(Document)
        .filter(Document.id == document_id)
        .first()
    )

    if not document:
        raise HTTPException(
            status_code=404,
            detail="Document not found"
        )

    if document.owner_id != owner_id:
        raise HTTPException(
            status_code=403,
            detail="Only the document owner can share it"
        )

    user = (
        db.query(User)
        .filter(User.id == user_id)
        .first()
    )

    if not user:
        raise HTTPException(
            status_code=404,
            detail="User not found"
        )

    existing_share = (
        db.query(DocumentShare)
        .filter(
            DocumentShare.document_id == document_id,
            DocumentShare.user_id == user_id
        )
        .first()
    )

    if existing_share:
        existing_share.permission = permission
        db.commit()
        db.refresh(existing_share)

        return {
            "message": "Document sharing updated",
            "share": existing_share
        }

    share = DocumentShare(
        document_id=document_id,
        user_id=user_id,
        permission=permission
    )

    db.add(share)
    db.commit()
    db.refresh(share)

    return {
        "message": "Document shared successfully",
        "share": share
    }


@router.get("/user/{user_id}")
def get_shared_documents(
    user_id: int,
    db: Session = Depends(get_db)
):
    shares = (
        db.query(DocumentShare)
        .filter(DocumentShare.user_id == user_id)
        .all()
    )

    result = []

    for share in shares:
        document = (
            db.query(Document)
            .filter(Document.id == share.document_id)
            .first()
        )

        if document:
            result.append({
                "document_id": document.id,
                "title": document.title,
                "permission": share.permission,
                "owner_id": document.owner_id
            })

    return result