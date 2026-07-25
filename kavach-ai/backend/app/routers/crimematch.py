from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy.orm import Session
from typing import List
import json

from ..database import get_db
from ..models import User, FIR, AuditLog
from ..schemas import ChatRequest, ChatResponse, FIRResponse, FIRSimilarityResponse
from ..auth import get_current_user
from ..services.vector_search import search_similar_firs
from ..services.gemini_service import generate_chat_response

router = APIRouter(prefix="/api/crimematch", tags=["crimematch"])

def mask_fir_sensitive_data(fir: FIR, role: str) -> FIRResponse:
    """
    Masks sensitive victim information for roles below Inspector (level 2).
    """
    # Create a pydantic representation
    pydantic_fir = FIRResponse.model_validate(fir)
    
    if role == "constable":
        if pydantic_fir.victim_name and pydantic_fir.victim_name != "N/A":
            parts = pydantic_fir.victim_name.split()
            masked_parts = []
            for p in parts:
                if len(p) > 1:
                    masked_parts.append(p[0] + "*" * (len(p) - 1))
                else:
                    masked_parts.append("*")
            pydantic_fir.victim_name = " ".join(masked_parts) + " [MASKED]"
        if pydantic_fir.victim_aadhaar and pydantic_fir.victim_aadhaar != "N/A":
            pydantic_fir.victim_aadhaar = "XXXX-XXXX-XXXX [MASKED]"
            
    return pydantic_fir

@router.post("/chat", response_model=ChatResponse)
def crimematch_chat(
    req: ChatRequest,
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db)
):
    if not req.messages:
        raise HTTPException(status_code=400, detail="Messages list cannot be empty")
        
    last_query = req.messages[-1].content
    
    # Perform vector similarity search based on the last message query
    similar_firs_raw = search_similar_firs(
        db, 
        query=last_query, 
        district_filter=req.district_filter,
        limit=5
    )
    
    # Process matched FIRs (applying masking depending on user role)
    matched_firs = []
    for fir, score in similar_firs_raw:
        masked = mask_fir_sensitive_data(fir, current_user.role)
        matched_firs.append(FIRSimilarityResponse(fir=masked, similarity_score=score))
        
    # Write Audit Log
    audit = AuditLog(
        username=current_user.username,
        role=current_user.role,
        action_type="SEARCH_FIR",
        legal_authority=req.legal_authority or "Routine Case Search",
        query_details=f"Query: '{last_query}' | District: {req.district_filter or 'All'}"
    )
    db.add(audit)
    db.commit()
    
    # Build System Prompt context from matched FIRs to feed to LLM
    context_str = "Below are the top similar past FIRs found in the database:\n"
    for i, item in enumerate(matched_firs):
        f = item.fir
        context_str += f"- [{i+1}] FIR: {f.fir_number}, Station: {f.station_name}, District: {f.district}, Modus Operandi: {f.crime_description}, Accused: {f.accused_list or 'Unknown'}\n"
        
    system_prompt = f"""
    You are 'KavachAI CrimeMatch Chatbot', a secure assistant for the Karnataka Police.
    Answer the officer's query in a professional, brief manner.
    You have direct access to similar past cases in the system. Use the matched cases provided below to answer and cross-reference.
    
    CRITICAL: 
    - Support both English and Kannada. If the user asks in Kannada, reply in Kannada or code-switched Kannada/English as appropriate.
    - If no relevant cases are found, inform them politely.
    - Reference specific FIR numbers when describing cases.
    - Maintain conversational context (multi-turn query memory).
    
    Context:
    {context_str}
    """
    
    # Generate conversational chat response
    response_text = generate_chat_response(req.messages, system_prompt)
    
    return ChatResponse(
        response=response_text,
        matched_firs=matched_firs
    )
