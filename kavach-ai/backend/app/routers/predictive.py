from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy.orm import Session
from typing import List, Dict, Any
import json
from datetime import datetime, timedelta

from ..database import get_db
from ..models import User, HotspotPrediction, AuditLog
from ..schemas import HotspotResponse
from ..auth import get_current_user, verify_role_level

router = APIRouter(prefix="/api/predictive", tags=["predictive"])

@router.get("/hotspots", response_model=List[HotspotResponse])
def get_hotspots(
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db)
):
    # Enforce audit log for accessing predictive intelligence
    audit = AuditLog(
        username=current_user.username,
        role=current_user.role,
        action_type="ACCESS_PREDICTIONS",
        legal_authority="Routine Hotspot Heatmap View",
        query_details=f"Viewed prediction heatmap. User Role: {current_user.role}"
    )
    db.add(audit)
    db.commit()
    
    predictions = db.query(HotspotPrediction).all()
    results = []
    
    for p in predictions:
        # Load factors from JSON string
        try:
            factors_list = json.loads(p.factors) if p.factors else []
        except Exception:
            factors_list = []
            
        # Role-based restriction: Constable cannot see the explainable "Why?" factors breakdown
        if current_user.role == "constable":
            factors_list = ["Detailed risk factors restricted to Inspector level and above. [MASKED]"]
            
        results.append(HotspotResponse(
            id=p.id,
            district=p.district,
            latitude=p.latitude,
            longitude=p.longitude,
            risk_score=p.risk_score,
            prediction_date=p.prediction_date,
            crime_type_risk=p.crime_type_risk,
            factors=factors_list
        ))
        
    return results

@router.get("/alerts")
def get_early_warnings(
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db)
):
    """
    Returns auto-alerts when a zone's risk crosses a threshold (> 70).
    """
    predictions = db.query(HotspotPrediction).filter(HotspotPrediction.risk_score > 70).all()
    alerts = []
    for p in predictions:
        alerts.append({
            "id": p.id,
            "district": p.district,
            "coordinates": [p.latitude, p.longitude],
            "risk_score": p.risk_score,
            "crime_type": p.crime_type_risk,
            "message": f"CRITICAL RISK ALERT: Zone risk in {p.district} is {p.risk_score}/100 for {p.crime_type_risk}. Deploy patrol force immediately."
        })
    return alerts

@router.get("/trends")
def get_trends(
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db)
):
    """
    Returns weekly crime trends (historical simulated counts) for major districts.
    """
    # Restrict detailed trend analysis to Inspector level and above
    # (Allowing Constable to fetch but with warning, or restricting it. Let's make it available to all but mask or log).
    districts = ["Bengaluru", "Hubli", "Mysuru", "Mangaluru", "Belagavi"]
    
    # Simulate a weekly history for the last 6 weeks
    weeks = [(datetime.now() - timedelta(weeks=i)).strftime("Wk %U (%b)") for i in range(5, -1, -1)]
    
    trends = {}
    base_counts = {
        "Bengaluru": [45, 48, 52, 49, 56, 58],
        "Hubli": [18, 22, 19, 25, 21, 24],
        "Mysuru": [12, 15, 14, 18, 16, 20],
        "Mangaluru": [8, 10, 7, 9, 6, 8],
        "Belagavi": [14, 16, 12, 18, 15, 17]
    }
    
    for d in districts:
        trends[d] = {
            "labels": weeks,
            "counts": base_counts[d]
        }
        
    return trends

@router.get("/seasonal")
def get_seasonal_calendar():
    """
    Returns seasonal crime calendar mapping months to high probability crime categories.
    """
    return [
        {"month": "January - February", "crime_type": "House Burglary", "probability": "Medium", "note": "Winter lock-up breakins during late nights"},
        {"month": "March - May", "crime_type": "Water/Crop Theft & Rural Brawls", "probability": "High", "note": "Summer water scarcity conflicts in districts"},
        {"month": "June - September", "crime_type": "Vehicle Theft", "probability": "Low", "note": "Monsoon rain drops general footfall and thefts"},
        {"month": "October - December", "crime_type": "Gold & Chain Snatching", "probability": "High", "note": "Festival season (Dussehra/Deepavali) spikes tourist pedestrian targets"}
    ]
