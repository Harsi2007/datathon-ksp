from pydantic import BaseModel, Field
from typing import List, Optional, Dict, Any
from datetime import datetime

# Auth Schemas
class UserLogin(BaseModel):
    username: str
    password: str

class UserResponse(BaseModel):
    id: int
    username: str
    role: str
    district: Optional[str] = None
    
    class Config:
        from_attributes = True

class Token(BaseModel):
    access_token: str
    token_type: str
    role: str
    username: str

class TokenData(BaseModel):
    username: Optional[str] = None
    role: Optional[str] = None

# FIR Schemas
class FIRCreate(BaseModel):
    fir_number: str
    station_name: str
    district: str
    crime_type: str
    crime_description: str
    sections: Optional[str] = None
    accused_list: Optional[str] = None
    victim_name: Optional[str] = None
    victim_aadhaar: Optional[str] = None

class FIRResponse(BaseModel):
    id: int
    fir_number: str
    station_name: str
    district: str
    crime_type: str
    crime_description: str
    date: datetime
    sections: Optional[str] = None
    accused_list: Optional[str] = None
    victim_name: Optional[str] = None
    victim_aadhaar: Optional[str] = None
    
    class Config:
        from_attributes = True

class FIRSimilarityResponse(BaseModel):
    fir: FIRResponse
    similarity_score: float

# Chat Schemas for CrimeMatch
class ChatMessage(BaseModel):
    role: str # user, assistant
    content: str

class ChatRequest(BaseModel):
    messages: List[ChatMessage]
    district_filter: Optional[str] = None
    time_filter_months: Optional[int] = None
    legal_authority: Optional[str] = None

class ChatResponse(BaseModel):
    response: str
    matched_firs: List[FIRSimilarityResponse]

# Hotspot Schemas
class HotspotResponse(BaseModel):
    id: int
    district: str
    latitude: float
    longitude: float
    risk_score: int
    prediction_date: datetime
    crime_type_risk: Optional[str] = None
    factors: List[str]
    
    class Config:
        from_attributes = True

# Interrogation Schemas
class InterrogationVoiceRequest(BaseModel):
    audio_base64: Optional[str] = None # Base64 encoded audio
    language: str = "en" # en, kn, mixed
    text_fallback: Optional[str] = None # In case client simulates with text

class EntityHighlight(BaseModel):
    text: str
    category: str # person, location, phone, vehicle
    status: str # flagged, matched, unknown
    details: Optional[str] = None

class InterrogationResponse(BaseModel):
    transcript: str
    entities: List[EntityHighlight]

class FIRDraftResponse(BaseModel):
    fir_number_draft: str
    station_name: str
    district: str
    crime_type: str
    crime_description: str
    sections: str
    accused_list: List[str]
    victim_name: str
    legal_draft_text: str

# Criminal Network Tracker Schemas
class NetworkNode(BaseModel):
    id: str # name of suspect
    role: str = "suspect"
    risk_level: str = "medium" # low, medium, high
    cases_count: int
    last_known_location: str

class NetworkEdge(BaseModel):
    source: str
    target: str
    type: str # co-accused, shared_address, shared_phone, etc.
    explanation: str

class NetworkGraphResponse(BaseModel):
    nodes: List[NetworkNode]
    links: List[NetworkEdge]

# Audit Schemas
class AuditLogResponse(BaseModel):
    id: int
    timestamp: datetime
    username: str
    role: str
    action_type: str
    legal_authority: Optional[str] = None
    query_details: Optional[str] = None
    
    class Config:
        from_attributes = True
