from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy.orm import Session
from typing import List, Dict, Any

from ..database import get_db
from ..models import User, FIR, AuditLog
from ..schemas import NetworkGraphResponse, NetworkNode, NetworkEdge
from ..auth import get_current_user, verify_role_level

router = APIRouter(prefix="/api/network", tags=["network"])

@router.get("/graph", response_model=NetworkGraphResponse)
def get_network_graph(
    legal_authority: str = "CRPC Section 91 Inquiry",
    current_user: User = Depends(verify_role_level("inspector")), # Restricted to Inspector and DGP
    db: Session = Depends(get_db)
):
    """
    Generate criminal network nodes and links from co-accused listings and shared resources.
    Requires at least Inspector role. Logs query with legal authority.
    """
    # Write Audit Log
    audit = AuditLog(
        username=current_user.username,
        role=current_user.role,
        action_type="VIEW_NETWORK",
        legal_authority=legal_authority,
        query_details="Accessed full criminal syndicate network map"
    )
    db.add(audit)
    db.commit()
    
    # Static mapping of node details
    nodes = [
        NetworkNode(id="Ramesh Gowda", cases_count=5, risk_level="high", last_known_location="Hubli Central, Dharwad"),
        NetworkNode(id="Suresh Kumar", cases_count=4, risk_level="high", last_known_location="K.R. Mohalla, Mysuru"),
        NetworkNode(id="Kiran Lal", cases_count=4, risk_level="medium", last_known_location="Gokulam 3rd Stage, Mysuru"),
        NetworkNode(id="Anil Shetty", cases_count=2, risk_level="medium", last_known_location="Jayanagar 4th Block, Bengaluru"),
        NetworkNode(id="Vikram Singh", cases_count=1, risk_level="medium", last_known_location="Nippani Boundary, Belagavi"),
        NetworkNode(id="Dinesh Hegde", cases_count=1, risk_level="low", last_known_location="Whitefield, Bengaluru")
    ]
    
    links = [
        # Co-accused in FIRs
        NetworkEdge(source="Ramesh Gowda", target="Suresh Kumar", type="co-accused", 
                    explanation="Co-accused in gold theft case FIR/HUB/2026/0101 at Hubli North Station"),
        NetworkEdge(source="Ramesh Gowda", target="Kiran Lal", type="co-accused", 
                    explanation="Co-accused in housebreak burglary FIR/HUB/2026/0505 at Hubli Town Station"),
        NetworkEdge(source="Ramesh Gowda", target="Vikram Singh", type="co-accused", 
                    explanation="Co-accused in highway armed robbery FIR/BEL/2026/0808 at Belagavi Market Station"),
        NetworkEdge(source="Suresh Kumar", target="Anil Shetty", type="co-accused", 
                    explanation="Co-accused in Indiranagar Metro chain snatching FIR/BLR/2026/0404"),
        NetworkEdge(source="Kiran Lal", target="Anil Shetty", type="co-accused", 
                    explanation="Co-accused in shop burglary FIR/BLR/2026/0303 in Jayanagar"),
        
        # Shared resources (CDR / Address / IMEI links)
        NetworkEdge(source="Suresh Kumar", target="Kiran Lal", type="shared_phone", 
                    explanation="CDR logs reveal 14 calls in June 2026; same burner handset IMEI shared between SIM swaps"),
        NetworkEdge(source="Anil Shetty", target="Kiran Lal", type="shared_address", 
                    explanation="Rented rooms at same address: No. 42, 2nd Main Jayanagar, Bengaluru"),
        NetworkEdge(source="Ramesh Gowda", target="Dinesh Hegde", type="co-accused", 
                    explanation="Co-accused in phishing cyber scam FIR/BLR/2026/1111 in Whitefield")
    ]
    
    return NetworkGraphResponse(nodes=nodes, links=links)

@router.get("/suspect/{name}")
def get_suspect_details(
    name: str,
    current_user: User = Depends(verify_role_level("inspector")),
    db: Session = Depends(get_db)
):
    """
    Fetch comprehensive profile of a suspect including all FIRs they are listed in.
    """
    # Write Audit Log
    audit = AuditLog(
        username=current_user.username,
        role=current_user.role,
        action_type="VIEW_SUSPECT",
        legal_authority="General case investigation profile check",
        query_details=f"Viewed profile: '{name}'"
    )
    db.add(audit)
    db.commit()
    
    # Query all FIRs containing the suspect in their accused_list
    firs = db.query(FIR).filter(FIR.accused_list.like(f"%{name}%")).all()
    
    # Construct history response
    cases = []
    for f in firs:
        cases.append({
            "fir_number": f.fir_number,
            "station": f.station_name,
            "district": f.district,
            "crime_type": f.crime_type,
            "date": f.date.strftime("%Y-%m-%d"),
            "sections": f.sections,
            "accused": f.accused_list
        })
        
    suspect_profiles = {
        "Ramesh Gowda": {"age": 34, "risk": "High", "location": "Hubli Central", "status": "Out on bail", "crimes_summary": "Involved in residential house burglaries, motorcycle theft, and highway robbery."},
        "Suresh Kumar": {"age": 29, "risk": "High", "location": "Mysuru Road", "status": "In custody", "crimes_summary": "Primary chain snatching operator working on motorcycles across southern districts."},
        "Kiran Lal": {"age": 26, "risk": "Medium", "location": "Gokulam, Mysuru", "status": "Absconding", "crimes_summary": "Specialist in breaking locks, active in PG hostel electronics theft and construction yard wire theft."},
        "Anil Shetty": {"age": 31, "risk": "Medium", "location": "Jayanagar, Bengaluru", "status": "Out on bail", "crimes_summary": "Accomplice supporting burglaries and chain snatchings, assists in disposing of stolen gold."},
        "Vikram Singh": {"age": 38, "risk": "Medium", "location": "Nippani, Belagavi", "status": "Wanted", "crimes_summary": "Accused of armed robbery using weapons on border checkposts."},
        "Dinesh Hegde": {"age": 27, "risk": "Low", "location": "Whitefield", "status": "Under interrogation", "crimes_summary": "Cyber facilitator handling fake accounts and payouts for theft syndicates."}
    }
    
    profile = suspect_profiles.get(name, {"age": "Unknown", "risk": "Unknown", "location": "Unknown", "status": "Unknown", "crimes_summary": "No biography details."})
    
    return {
        "name": name,
        "profile": profile,
        "cases": cases
    }
