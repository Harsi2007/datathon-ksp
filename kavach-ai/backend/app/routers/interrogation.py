from fastapi import APIRouter, Depends, HTTPException, status, Response
from fastapi.responses import StreamingResponse
from sqlalchemy.orm import Session
from pydantic import BaseModel
from typing import Optional, List
import io

from ..database import get_db
from ..models import User, Interrogation, AuditLog
from ..schemas import InterrogationVoiceRequest, InterrogationResponse, FIRDraftResponse
from ..auth import get_current_user
from ..services.gemini_service import extract_entities_from_text, generate_fir_draft
from ..services.pdf_generator import generate_interrogation_pdf

router = APIRouter(prefix="/api/interrogation", tags=["interrogation"])

# Presets for high-fidelity simulation
SIMULATED_TRANSCRIPTS = {
    "theft_hubli": {
        "text": "ನಾನು ಮತ್ತು ರಮೇಶ್ ಗೌಡ (Ramesh Gowda) ಸೇರಿ ಹುಬ್ಬಳ್ಳಿ ವಿದ್ಯಾ‌ನಗರದಲ್ಲಿ (Vidyanagar, Hubli) ಆ ಮನೆ ಲಾಕ್ ಮುರಿದು ಒಳಗೆ ಹೋದೆವು. ಅಲ್ಲಿ ಬೀರುವಿನಲ್ಲಿದ್ದ ಚಿನ್ನದ ಸರ ಕದ್ದೆವು. ನಂತರ ನಮ್ಮ ಬೈಕ್ KA-25-EF-9900 ನಲ್ಲಿ ತಪ್ಪಿಸಿಕೊಂಡೆವು. ನನ್ನ ಮೊಬೈಲ್ ನಂಬರ್ 9876543210.",
        "translation": "I and Ramesh Gowda broke open the lock of that house in Vidyanagar, Hubli, and went inside. We stole the gold chain in the cupboard. Later we escaped on our bike KA-25-EF-9900. My mobile number is 9876543210."
    },
    "snatching_mysuru": {
        "text": "ಮೈಸೂರು ಅರಮನೆ (Mysuru Palace) ಹತ್ತಿರ ರಸ್ತೆಯಲ್ಲಿ ಹೋಗುತ್ತಿದ್ದ ಹೆಂಗಸಿನ ಚಿನ್ನದ ಚೈನ್ ಕಿತ್ತುಕೊಂಡಿದ್ದು ನಾನೇ. ಆ ಸಮಯದಲ್ಲಿ ಸುರೇಶ್ ಕುಮಾರ್ (Suresh Kumar) ಬೈಕ್ ಓಡಿಸುತ್ತಿದ್ದ. ನಾವು ಅನಿಲ್ ಶೆಟ್ಟಿ (Anil Shetty) ಗೆ ಫೋನ್ ಮಾಡಿ ಮೈಸೂರಿನಲ್ಲೇ ಭೇಟಿಯಾಗಲು ಹೇಳಿದ್ದೆವು. ಅನಿಲ್ ನಂಬರ್ 9900887766.",
        "translation": "It was me who snatched the gold chain of the lady walking on the road near Mysuru Palace. At that time Suresh Kumar was riding the bike. We called Anil Shetty on phone 9900887766 and told him to meet in Mysuru."
    },
    "burglary_bangalore": {
        "text": "We targeted the electronics shop in Jayanagar, Bengaluru. Kiran Lal pried open the shutter with an iron bar while I loaded the laptops in the car. Contacted our buyer on 9845012345.",
        "translation": "ನಾವು ಬೆಂಗಳೂರಿನ ಜಯನಗರದಲ್ಲಿರುವ ಎಲೆಕ್ಟ್ರಾನಿಕ್ಸ್ ಅಂಗಡಿಯನ್ನು ಗುರಿಯಾಗಿಸಿಕೊಂಡಿದ್ದೆವು. ನಾನು ಕಾರಿನಲ್ಲಿ ಲ್ಯಾಪ್‌ಟಾಪ್‌ಗಳನ್ನು ತುಂಬಿಸುತ್ತಿರುವಾಗ ಕಿರಣ್ ಲಾಲ್ ಕಬ್ಬಿಣದ ಸಲಾಕೆಯಿಂದ ಶಟರ್ ಅನ್ನು ತೆರೆದನು. 9845012345 ರಲ್ಲಿ ನಮ್ಮ ಖರೀದಿದಾರನನ್ನು ಸಂಪರ್ಕಿಸಿದ್ದೆವು."
    }
}

class PDFExportRequest(BaseModel):
    suspect_name: str
    transcript: str
    entities: List[dict]
    fir_draft: Optional[str] = None
    legal_authority: Optional[str] = None

@router.post("/transcribe", response_model=InterrogationResponse)
def transcribe_audio(
    req: InterrogationVoiceRequest,
    current_user: User = Depends(get_current_user)
):
    """
    Simulates speech-to-text with auto-entity extraction.
    If real base64 audio is provided, it can invoke Google STT / Gemini API,
    or fallback to preset simulation matching request text.
    """
    transcript_text = ""
    
    # Check if this matches a simulation preset keyword
    preset_key = req.text_fallback.strip() if req.text_fallback else ""
    if preset_key in SIMULATED_TRANSCRIPTS:
        preset = SIMULATED_TRANSCRIPTS[preset_key]
        transcript_text = f"Kannada Voice:\n{preset['text']}\n\nEnglish Translation:\n{preset['translation']}"
    elif req.text_fallback:
        transcript_text = req.text_fallback
    else:
        transcript_text = "Simulated Audio: No voice audio parsed. Please use simulation options."
        
    # Extract entities (using Gemini or local regex/dictionary fallback)
    entities = extract_entities_from_text(transcript_text)
    
    return InterrogationResponse(
        transcript=transcript_text,
        entities=entities
    )

@router.post("/draft-fir", response_model=FIRDraftResponse)
def draft_fir(
    payload: dict,
    current_user: User = Depends(get_current_user)
):
    transcript = payload.get("transcript", "")
    if not transcript:
        raise HTTPException(status_code=400, detail="Transcript is required to draft FIR")
        
    draft = generate_fir_draft(transcript)
    return draft

@router.post("/export-pdf")
def export_interrogation_pdf(
    req: PDFExportRequest,
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db)
):
    """
    Generates and returns the watermarked PDF report of the interrogation transcript.
    Logs audit log entry.
    """
    # Restrict report export to Inspector and above
    # Let's enforce this check
    if current_user.role == "constable":
        raise HTTPException(
            status_code=status.HTTP_403_FORBIDDEN,
            detail="Access denied: Report export restricted to Inspector level and above."
        )
        
    # Write Audit Log
    audit = AuditLog(
        username=current_user.username,
        role=current_user.role,
        action_type="EXPORT_REPORT",
        legal_authority=req.legal_authority or "CRPC Section 161 Record",
        query_details=f"Exported interrogation PDF for suspect: '{req.suspect_name}'"
    )
    db.add(audit)
    db.commit()
    
    pdf_buffer = generate_interrogation_pdf(
        suspect_name=req.suspect_name,
        officer_name=current_user.username,
        role=current_user.role,
        transcript=req.transcript,
        entities=req.entities,
        fir_draft=req.fir_draft
    )
    
    return StreamingResponse(
        io.BytesIO(pdf_buffer.getvalue()),
        media_type="application/pdf",
        headers={"Content-Disposition": f"attachment; filename=kavach_interrogation_{req.suspect_name.replace(' ', '_')}.pdf"}
    )
