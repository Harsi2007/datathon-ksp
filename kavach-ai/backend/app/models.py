from sqlalchemy import Column, Integer, String, Float, DateTime, Text, ForeignKey, Table
from sqlalchemy.orm import relationship, declarative_base
from datetime import datetime

Base = declarative_base()

# Association table for co-accused / suspect links if we want a formal relation,
# or we can parse links dynamically from co-accused names and common attributes.
# Storing suspect connections dynamically is more flexible.

class User(Base):
    __tablename__ = 'users'
    
    id = Column(Integer, primary_key=True, index=True)
    username = Column(String, unique=True, index=True, nullable=False)
    badge_number = Column(String, unique=True, index=True, nullable=True) # e.g. CONST-4021, INSP-8022
    full_name = Column(String, nullable=True) # Real name e.g. Ramesh Patil
    hashed_password = Column(String, nullable=False)
    role = Column(String, nullable=False)  # constable, inspector, dgp
    district = Column(String, nullable=True)  # Station location constraint

class FIR(Base):
    __tablename__ = 'firs'
    
    id = Column(Integer, primary_key=True, index=True)
    fir_number = Column(String, unique=True, index=True, nullable=False)
    station_name = Column(String, index=True, nullable=False)
    district = Column(String, index=True, nullable=False)
    crime_type = Column(String, index=True, nullable=False) # e.g. Theft, Assault
    crime_description = Column(Text, nullable=False)
    date = Column(DateTime, default=datetime.utcnow, nullable=False)
    sections = Column(String, nullable=True) # e.g. BNS Section 303, 305
    accused_list = Column(String, nullable=True) # Comma-separated accused names
    victim_name = Column(String, nullable=True) # Masked for lower roles
    victim_aadhaar = Column(String, nullable=True) # Masked for lower roles
    embedding_json = Column(Text, nullable=True) # JSON representation of embedding vector

class Interrogation(Base):
    __tablename__ = 'interrogations'
    
    id = Column(Integer, primary_key=True, index=True)
    suspect_name = Column(String, index=True, nullable=False)
    officer_id = Column(Integer, ForeignKey('users.id'), nullable=False)
    timestamp = Column(DateTime, default=datetime.utcnow, nullable=False)
    transcript = Column(Text, nullable=False)
    notes = Column(Text, nullable=True)
    entities_json = Column(Text, nullable=True) # Extracted entities mapping (persons, phones, vehicles, etc.)
    fir_draft = Column(Text, nullable=True) # Auto-generated FIR Draft content

class AuditLog(Base):
    __tablename__ = 'audit_logs'
    
    id = Column(Integer, primary_key=True, index=True)
    timestamp = Column(DateTime, default=datetime.utcnow, nullable=False)
    username = Column(String, nullable=False)
    role = Column(String, nullable=False)
    action_type = Column(String, nullable=False) # e.g. SEARCH_FIR, VIEW_NETWORK, ACCESS_PREDICTIONS
    legal_authority = Column(String, nullable=True) # Under what act/court order
    query_details = Column(Text, nullable=True)

class HotspotPrediction(Base):
    __tablename__ = 'hotspot_predictions'
    
    id = Column(Integer, primary_key=True, index=True)
    district = Column(String, index=True, nullable=False)
    latitude = Column(Float, nullable=False)
    longitude = Column(Float, nullable=False)
    risk_score = Column(Integer, nullable=False) # 0 to 100
    prediction_date = Column(DateTime, default=datetime.utcnow, nullable=False)
    crime_type_risk = Column(String, nullable=True) # Crime type likely to happen
    factors = Column(Text, nullable=True) # JSON array of why: e.g. ["3 similar crimes last month", "known offender out on bail"]
