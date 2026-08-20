from sqlalchemy.orm import Session

from app.database.models import Resume


class ResumeRepository:

    @staticmethod
    def create_resume(
        db: Session,
        original_filename: str,
        stored_filename: str,
        content_type: str,
        file_size: int,
        status: str = "uploaded",
    ) -> Resume:

        resume = Resume(
            original_filename=original_filename,
            stored_filename=stored_filename,
            content_type=content_type,
            file_size=file_size,
            status=status,
        )

        db.add(resume)
        db.commit()
        db.refresh(resume)

        return resume

    @staticmethod
    def get_resume_by_id(
        db: Session,
        resume_id: str,
    ) -> Resume | None:

        return (
            db.query(Resume)
            .filter(Resume.id == resume_id)
            .first()
        )