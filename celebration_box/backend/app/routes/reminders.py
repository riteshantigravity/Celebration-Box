from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy.orm import Session
from typing import List

from app.database import get_db
from app import models, schemas, auth

router = APIRouter(prefix="/reminders", tags=["Reminders"])


@router.get("", response_model=List[schemas.ReminderOut])
def list_reminders(
    current_user: models.User = Depends(auth.get_current_user),
    db: Session = Depends(get_db),
):
    return db.query(models.CelebrationReminder).filter(
        models.CelebrationReminder.user_id == current_user.id
    ).order_by(models.CelebrationReminder.reminder_date.asc()).all()


@router.post("", response_model=schemas.ReminderOut, status_code=status.HTTP_201_CREATED)
def create_reminder(
    reminder_in: schemas.ReminderCreate,
    current_user: models.User = Depends(auth.get_current_user),
    db: Session = Depends(get_db),
):
    reminder = models.CelebrationReminder(
        user_id=current_user.id,
        title=reminder_in.title,
        occasion=reminder_in.occasion,
        recipient_name=reminder_in.recipient_name,
        reminder_date=reminder_in.reminder_date,
        notes=reminder_in.notes,
    )
    db.add(reminder)
    db.commit()
    db.refresh(reminder)
    return reminder


@router.delete("/{reminder_id}", status_code=status.HTTP_204_NO_CONTENT)
def delete_reminder(
    reminder_id: int,
    current_user: models.User = Depends(auth.get_current_user),
    db: Session = Depends(get_db),
):
    reminder = db.query(models.CelebrationReminder).filter(
        models.CelebrationReminder.id == reminder_id,
        models.CelebrationReminder.user_id == current_user.id,
    ).first()
    if not reminder:
        raise HTTPException(status_code=404, detail="Reminder not found")
    db.delete(reminder)
    db.commit()
    return None
