from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy.orm import Session
from typing import List

from ..database import get_db
from ..models import User, AuditLog
from ..schemas import AuditLogResponse
from ..auth import get_current_user, verify_role_level

router = APIRouter(prefix="/api/audit", tags=["audit"])

@router.get("/logs", response_model=List[AuditLogResponse])
def get_audit_logs(
    current_user: User = Depends(verify_role_level("dgp")), # Strictly limited to DGP (SP) level
    db: Session = Depends(get_db)
):
    """
    Retrieve all audit trail history. Only accessible to SP/DGP role level.
    """
    logs = db.query(AuditLog).order_by(AuditLog.timestamp.desc()).all()
    return logs
