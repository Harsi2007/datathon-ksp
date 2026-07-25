from sqlalchemy import create_engine
from sqlalchemy.orm import sessionmaker
from datetime import datetime, timedelta
import os
import json

from .models import Base, User, FIR, HotspotPrediction, AuditLog

DATABASE_URL = "sqlite:///./kavach.db"

engine = create_engine(DATABASE_URL, connect_args={"check_same_thread": False})
SessionLocal = sessionmaker(autocommit=False, autoflush=False, bind=engine)

def get_db():
    db = SessionLocal()
    try:
        yield db
    finally:
        db.close()

def init_db():
    Base.metadata.create_all(bind=engine)
    
    # Check if database is already seeded
    db = SessionLocal()
    if db.query(User).first() is not None:
        db.close()
        return
        
    print("Seeding database...")
    
    # Hash passwords dynamically
    import bcrypt
    hash_pwd = lambda p: bcrypt.hashpw(p.encode('utf-8'), bcrypt.gensalt()).decode('utf-8') # Mock pre-hashed 'password'
        
    # Create seed users
    users = [
        User(username="constable", badge_number="CONST-4021", full_name="Constable Mahesh", hashed_password=hash_pwd("constable123"), role="constable", district="Mysuru"),
        User(username="inspector", badge_number="INSP-8022", full_name="Inspector R. K. Patil", hashed_password=hash_pwd("inspector123"), role="inspector", district="Hubli"),
        User(username="dgp", badge_number="DGP-1001", full_name="DGP Alok Kumar", hashed_password=hash_pwd("dgp123"), role="dgp", district="Bengaluru"),
    ]
    db.add_all(users)
    
    # Create seed FIRs
    # Description contains keywords for similarity search
    firs = [
        FIR(
            fir_number="FIR/HUB/2026/0101",
            station_name="Hubli North Station",
            district="Hubli",
            crime_type="Theft",
            crime_description="Theft of gold ornaments weighing 150 grams and cash of Rs. 50,000 from a locked residential house in Vidyanagar. The thieves broke the front door latch at night using an iron crowbar.",
            date=datetime.now() - timedelta(days=45),
            sections="BNS Section 303 (Theft)",
            accused_list="Ramesh Gowda,Suresh Kumar",
            victim_name="K. Shanti Lal",
            victim_aadhaar="4321-8765-1092",
            embedding_json=None # Will be calculated/mocked in router
        ),
        FIR(
            fir_number="FIR/MYS/2026/0202",
            station_name="Mysuru Palace Station",
            district="Mysuru",
            crime_type="Assault & Snatching",
            crime_description="Snatching of a gold neck chain from a female pedestrian near Palace Gate. Two suspects on a black Pulsar motorcycle rode past, pulled the chain, and fled towards Chamundi Hills. Suspect in custody identified as Suresh Kumar.",
            date=datetime.now() - timedelta(days=30),
            sections="BNS Section 304 (Snatching)",
            accused_list="Suresh Kumar",
            victim_name="Radha R.",
            victim_aadhaar="9876-5432-1098",
            embedding_json=None
        ),
        FIR(
            fir_number="FIR/BLR/2026/0303",
            station_name="Jayanagar Station",
            district="Bengaluru",
            crime_type="Burglary",
            crime_description="Burglary reported at an electronics shop in Jayanagar 4th Block. Glass windows were shattered, and 12 high-end smartphones and 3 laptops were stolen during the early morning hours. Suspects Kiran Lal and Anil Shetty were seen on CCTV.",
            date=datetime.now() - timedelta(days=20),
            sections="BNS Section 305 (Burglary)",
            accused_list="Anil Shetty,Kiran Lal",
            victim_name="Vinay Electronics",
            victim_aadhaar="N/A",
            embedding_json=None
        ),
        FIR(
            fir_number="FIR/BLR/2026/0404",
            station_name="Indiranagar Station",
            district="Bengaluru",
            crime_type="Assault & Snatching",
            crime_description="Chain snatching incident near Metro Station. Victim was walking home when a bike rider stopped and forcefully snatched her gold chain. Suspect Suresh Kumar was later apprehended matching descriptions. Accused accomplice identified as Anil Shetty.",
            date=datetime.now() - timedelta(days=15),
            sections="BNS Section 304 (Snatching)",
            accused_list="Suresh Kumar,Anil Shetty",
            victim_name="Aparna S.",
            victim_aadhaar="8877-6655-4433",
            embedding_json=None
        ),
        FIR(
            fir_number="FIR/HUB/2026/0505",
            station_name="Hubli Town Station",
            district="Hubli",
            crime_type="Burglary",
            crime_description="Housebreak theft during afternoon. Resident had gone out for shopping. Lock was pried open. Gold jewelry and silver articles were stolen. Accused Ramesh Gowda and accomplice Kiran Lal suspected based on local informant reports.",
            date=datetime.now() - timedelta(days=10),
            sections="BNS Section 305 (Burglary)",
            accused_list="Ramesh Gowda,Kiran Lal",
            victim_name="H. S. Patil",
            victim_aadhaar="1111-2222-3333",
            embedding_json=None
        ),
        FIR(
            fir_number="FIR/MNG/2026/0606",
            station_name="Mangaluru Port Station",
            district="Mangaluru",
            crime_type="Vehicle Theft",
            crime_description="Theft of a parked Royal Enfield motorcycle from the port parking area. Handle lock was broken. Witness statements place Ramesh Gowda in the area during the theft time. Bike was later found abandoned near Udupi.",
            date=datetime.now() - timedelta(days=60),
            sections="BNS Section 303 (Theft)",
            accused_list="Ramesh Gowda",
            victim_name="Girish K.",
            victim_aadhaar="5544-3322-1100",
            embedding_json=None
        ),
        FIR(
            fir_number="FIR/MYS/2026/0707",
            station_name="Mysuru Gokulam Station",
            district="Mysuru",
            crime_type="Theft",
            crime_description="Theft of a Dell laptop and iPad from a PG accommodation in Gokulam. Roommate reported that Kiran Lal visited the PG room and left shortly before the devices were noticed missing.",
            date=datetime.now() - timedelta(days=5),
            sections="BNS Section 303 (Theft)",
            accused_list="Kiran Lal",
            victim_name="Mohit Jain",
            victim_aadhaar="3322-1100-9988",
            embedding_json=None
        ),
        FIR(
            fir_number="FIR/BEL/2026/0808",
            station_name="Belagavi Market Station",
            district="Belagavi",
            crime_type="Robbery",
            crime_description="Armed robbery at a convenience store near Highway Junction. Two males brandishing country pistols threatened the cashier and looted Rs. 35,000. Suspects fled on a bike. Cashier identified one suspect as Vikram Singh and his co-accused helper as Ramesh Gowda.",
            date=datetime.now() - timedelta(days=12),
            sections="BNS Section 309 (Robbery)",
            accused_list="Vikram Singh,Ramesh Gowda",
            victim_name="Daily Needs Store",
            victim_aadhaar="N/A",
            embedding_json=None
        ),
        FIR(
            fir_number="FIR/BLR/2026/0909",
            station_name="Whitefield Station",
            district="Bengaluru",
            crime_type="Theft",
            crime_description="Copper wiring theft from a construction site in Whitefield. Security guard reported seeing Kiran Lal scaling the boundary wall with bundles of wire.",
            date=datetime.now() - timedelta(days=3),
            sections="BNS Section 303 (Theft)",
            accused_list="Kiran Lal",
            victim_name="Akar Construction Ltd",
            victim_aadhaar="N/A",
            embedding_json=None
        ),
        FIR(
            fir_number="FIR/DHR/2026/1010",
            station_name="Dharwad Fort Station",
            district="Dharwad",
            crime_type="Burglary",
            crime_description="Attempted house break-in during late night hours. Neighbor woke up by clanking noises and raised alarm. Suspect Suresh Kumar fled from the scene, dropping a toolbox.",
            date=datetime.now() - timedelta(days=8),
            sections="BNS Section 305 (Burglary)",
            accused_list="Suresh Kumar",
            victim_name="Sharanappa G.",
            victim_aadhaar="9080-7060-5040",
            embedding_json=None
        )
    ]
    db.add_all(firs)
    
    # Create weekly hotspot predictions
    hotspots = [
        # Bengaluru hotspots
        HotspotPrediction(
            district="Bengaluru",
            latitude=12.9716,
            longitude=77.5946,
            risk_score=85,
            crime_type_risk="Theft & Burglary",
            factors=json.dumps([
                "3 similar burglaries in the past fortnight in Jayanagar & Indiranagar",
                "High density of commercial electronics establishments",
                "Upcoming weekend holidays (increased target vulnerability)"
            ])
        ),
        HotspotPrediction(
            district="Bengaluru",
            latitude=12.9784,
            longitude=77.6408, # Near Indiranagar Metro
            risk_score=78,
            crime_type_risk="Chain Snatching",
            factors=json.dumps([
                "Recent snatching case reported near Metro station in July 2026",
                "Favorable dark escape routes identified in local service roads",
                "Offender Anil Shetty spotted in the vicinity by local intelligence"
            ])
        ),
        # Hubli hotspots
        HotspotPrediction(
            district="Hubli",
            latitude=15.3647,
            longitude=75.1240,
            risk_score=68,
            crime_type_risk="Burglary",
            factors=json.dumps([
                "Housebreak thefts matching Ramesh Gowda's modus operandi",
                "Known offender Ramesh Gowda released on bail from Hubli jail recently",
                "Low night-patrol coverage in the residential suburbs"
            ])
        ),
        # Mysuru hotspots
        HotspotPrediction(
            district="Mysuru",
            latitude=12.2958,
            longitude=76.6394, # Near Mysuru Palace
            risk_score=72,
            crime_type_risk="Chain Snatching",
            factors=json.dumps([
                "Tourist rush peak leading to high density of pedestrian targets",
                "Snatching incident reported on the Chamundi Hills route",
                "Suresh Kumar's network associates active in the region"
            ])
        ),
        HotspotPrediction(
            district="Mysuru",
            latitude=12.3250,
            longitude=76.6180, # Gokulam
            risk_score=60,
            crime_type_risk="PG Theft",
            factors=json.dumps([
                "PG room thefts reporting multiple stolen devices (laptops/iPads)",
                "Kiran Lal's profile matches recent PG entry descriptions",
                "Poor access control in student hostel areas"
            ])
        ),
        # Mangaluru hotspots
        HotspotPrediction(
            district="Mangaluru",
            latitude=12.9141,
            longitude=74.8560,
            risk_score=45,
            crime_type_risk="Vehicle Theft",
            factors=json.dumps([
                "Historical monsoon season records drop in open-air thefts",
                "Patrolling increased in Mangaluru port areas"
            ])
        ),
        # Belagavi hotspots
        HotspotPrediction(
            district="Belagavi",
            latitude=15.8497,
            longitude=74.4977,
            risk_score=65,
            crime_type_risk="Robbery",
            factors=json.dumps([
                "Recent highway junction robbery involving Vikram Singh & Ramesh Gowda",
                "Proximity to borders allowing easy getaway routes",
                "Active smuggling nodes detected along state border checkpoints"
            ])
        )
    ]
    db.add_all(hotspots)
    
    # Create initial audit logs
    logs = [
        AuditLog(
            username="constable",
            role="constable",
            action_type="SEARCH_FIR",
            legal_authority="Routine patrol check",
            query_details="Search for 'theft in Hubli'"
        ),
        AuditLog(
            username="inspector",
            role="inspector",
            action_type="VIEW_NETWORK",
            legal_authority="CRPC Section 91 Co-accused link search",
            query_details="Network graph lookup for Ramesh Gowda"
        ),
        AuditLog(
            username="dgp",
            role="dgp",
            action_type="ACCESS_PREDICTIONS",
            legal_authority="District level deployment planning",
            query_details="View overall Karnataka hotspot heatmap"
        )
    ]
    db.add_all(logs)
    
    db.commit()
    db.close()
    print("Database seeding completed.")
