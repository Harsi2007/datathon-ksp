import os
import json
import re
from typing import List, Dict, Any, Tuple
from ..schemas import ChatMessage, EntityHighlight, FIRDraftResponse

def clean_json_string(text: str) -> str:
    """Helper to remove markdown code fences from JSON output if LLM returns it."""
    text = text.strip()
    if text.startswith("```json"):
        text = text[7:]
    elif text.startswith("```"):
        text = text[3:]
    if text.endswith("```"):
        text = text[:-3]
    return text.strip()

def get_gemini_client():
    api_key = os.getenv("GEMINI_API_KEY")
    if not api_key:
        return None
    try:
        import google.generativeai as genai
        genai.configure(api_key=api_key)
        return genai.GenerativeModel('gemini-1.5-flash')
    except Exception as e:
        print(f"Error configuring Gemini client: {e}")
        return None

def generate_chat_response(messages: List[ChatMessage], system_prompt: str) -> str:
    """
    Generate conversational chatbot response using Gemini API, or high-fidelity mock fallback.
    """
    model = get_gemini_client()
    if model:
        try:
            # Build conversation context
            contents = [{"role": "user" if m.role == "user" else "model", "parts": [m.content]} for m in messages]
            # Add system prompt at the beginning of the user content or system instruction if supported
            # For simplicity, prepending to first message or passing as system instruction
            model_with_instruction = get_gemini_client()
            # Try to pass as system_instruction
            import google.generativeai as genai
            model_with_instruction = genai.GenerativeModel(
                model_name='gemini-1.5-flash',
                system_instruction=system_prompt
            )
            response = model_with_instruction.generate_content(contents)
            return response.text
        except Exception as e:
            print(f"Gemini API chat failed: {e}. Falling back to mock.")
            
    # Mock fallback
    last_user_msg = messages[-1].content.lower() if messages else ""
    if "mysuru" in last_user_msg or "ಮೈಸೂರು" in last_user_msg:
        return "I found 2 theft cases in Mysuru. One is a chain snatching near Palace Gate (Suresh Kumar, FIR/MYS/2026/0202) and another is a PG hostel theft in Gokulam (Kiran Lal, FIR/MYS/2026/0707). Would you like me to show the co-accused connections for Suresh Kumar?"
    elif "hubli" in last_user_msg or "ಹುಬ್ಬಳ್ಳಿ" in last_user_msg:
        return "There are 2 matches for Hubli: one housebreak theft in Vidyanagar (Ramesh Gowda and Suresh Kumar, FIR/HUB/2026/0101) and one town house burglary (Ramesh Gowda and Kiran Lal, FIR/HUB/2026/0505). Notice that Ramesh Gowda is co-accused in both cases. Let me know if you'd like to filter by timeline."
    elif "snatching" in last_user_msg or "snatch" in last_user_msg or "ಚೈನ್" in last_user_msg:
        return "Matching snatching incidents: FIR/MYS/2026/0202 (Mysuru Palace) and FIR/BLR/2026/0404 (Indiranagar Metro). Both cases involve Suresh Kumar as the primary accused."
    else:
        return "I have analyzed the case database. I can help search for similar modus operandi, filter by district (Hubli, Bengaluru, Mysuru, Belagavi), or examine connections. What details or district would you like to narrow down?"

def extract_entities_from_text(text: str) -> List[EntityHighlight]:
    """
    Extracts person names, locations, phone numbers, and vehicle numbers.
    Utilizes Gemini structured schema output, or regex fallback.
    """
    model = get_gemini_client()
    if model:
        prompt = f"""
        Analyze the following text and extract all entities:
        1. Person Names (flagged as 'person')
        2. Locations/Places (flagged as 'location')
        3. Phone numbers (flagged as 'phone')
        4. Vehicle registration numbers (flagged as 'vehicle')
        
        Return ONLY a JSON array of objects with the structure:
        [
          {{"text": "Extracted Text", "category": "person/location/phone/vehicle", "status": "flagged/matched/unknown", "details": "Explanation of match or check"}}
        ]
        
        If a person is a known offender in our seed list (Ramesh Gowda, Suresh Kumar, Anil Shetty, Kiran Lal, Vikram Singh), set status to "matched" and add details "Known repeat offender".
        If a vehicle or phone is found, set status to "flagged".
        
        Text to analyze:
        "{text}"
        """
        try:
            response = model.generate_content(prompt)
            clean_resp = clean_json_string(response.text)
            data = json.loads(clean_resp)
            highlights = []
            for item in data:
                highlights.append(EntityHighlight(
                    text=item["text"],
                    category=item["category"],
                    status=item["status"],
                    details=item.get("details", "")
                ))
            return highlights
        except Exception as e:
            print(f"Gemini entity extraction failed: {e}. Falling back to local parser.")
            
    # Local Regex & Keyword Parser
    highlights = []
    
    # Check known offenders
    offenders = {
        "Ramesh Gowda": "Known repeat offender (Theft, Burglary, Robbery)",
        "Suresh Kumar": "Known repeat offender (Snatching, Theft)",
        "Anil Shetty": "Known accomplice (Burglary, Snatching)",
        "Kiran Lal": "Known repeat offender (Burglary, PG Theft, Wire Theft)",
        "Vikram Singh": "Wanted suspect (Armed Robbery)"
    }
    
    for name, detail in offenders.items():
        if re.search(r'\b' + re.escape(name) + r'\b', text, re.IGNORECASE):
            highlights.append(EntityHighlight(text=name, category="person", status="matched", details=detail))
            
    # Check phone numbers
    phones = re.findall(r'\b\d{10}\b', text)
    for phone in phones:
        highlights.append(EntityHighlight(text=phone, category="phone", status="flagged", details="Flagged for CDR network analysis"))
        
    # Check vehicle numbers (e.g. KA-03-HA-1234)
    vehicles = re.findall(r'\b[A-Z]{2}[-\s]?\d{2}[-\s]?[A-Z]{1,2}[-\s]?\d{4}\b', text, re.IGNORECASE)
    for veh in vehicles:
        highlights.append(EntityHighlight(text=veh, category="vehicle", status="flagged", details="Flagged for ANPR camera lookup"))
        
    # Check locations
    locations = ["Hubli", "Mysuru", "Bengaluru", "Indiranagar", "Jayanagar", "Gokulam", "Belagavi", "Mangaluru", "Vidyanagar", "Palace Gate"]
    for loc in locations:
        if re.search(r'\b' + re.escape(loc) + r'\b', text, re.IGNORECASE):
            # Avoid duplicates
            if not any(h.text == loc for h in highlights):
                highlights.append(EntityHighlight(text=loc, category="location", status="unknown", details="Karnataka location map link available"))
                
    return highlights

def generate_fir_draft(transcript: str) -> FIRDraftResponse:
    """
    Generate structured FIR draft from interrogation transcript using Gemini, or fallback template.
    """
    model = get_gemini_client()
    if model:
        prompt = f"""
        From this interrogation transcript, draft a formal FIR (First Information Report).
        Pre-fill the following fields in JSON format:
        - fir_number_draft: Auto-generated serial (e.g. DRAFT/2026/XXXX)
        - station_name: Identify station or default to "Central Police Station"
        - district: Identify district or default to "Bengaluru"
        - crime_type: Primary classification (e.g. Theft, Snatching, Robbery)
        - crime_description: 2-3 sentence summary of the incident
        - sections: Matching BNS (Bharatiya Nyaya Sanhita) sections (e.g. Section 303 for Theft, Section 304 for Snatching, Section 309 for Robbery)
        - accused_list: List of names of accused persons mentioned
        - victim_name: Name of victim / complainant if mentioned, or 'Unknown'
        - legal_draft_text: A formal narrative statement written in English, structured with Date, Time, Modus Operandi, and Statement.
        
        Transcript:
        "{transcript}"
        """
        try:
            response = model.generate_content(prompt)
            clean_resp = clean_json_string(response.text)
            data = json.loads(clean_resp)
            return FIRDraftResponse(
                fir_number_draft=data.get("fir_number_draft", "DRAFT/2026/999"),
                station_name=data.get("station_name", "Central Police Station"),
                district=data.get("district", "Bengaluru"),
                crime_type=data.get("crime_type", "Theft"),
                crime_description=data.get("crime_description", "Theft incident reported in details"),
                sections=data.get("sections", "BNS Section 303"),
                accused_list=data.get("accused_list", []),
                victim_name=data.get("victim_name", "Unknown"),
                legal_draft_text=data.get("legal_draft_text", "Formal draft text")
            )
        except Exception as e:
            print(f"Gemini FIR drafting failed: {e}. Falling back to template.")
            
    # Mock Fallback Template
    # Parse transcript for keywords
    crime_type = "Theft"
    sections = "BNS Section 303 (Theft)"
    accused = []
    district = "Bengaluru"
    station = "Central Station"
    victim = "Unknown"
    
    lower_t = transcript.lower()
    if "snatch" in lower_t:
        crime_type = "Snatching"
        sections = "BNS Section 304 (Snatching)"
    elif "rob" in lower_t or "robbery" in lower_t:
        crime_type = "Robbery"
        sections = "BNS Section 309 (Robbery)"
        
    for name in ["Ramesh Gowda", "Suresh Kumar", "Anil Shetty", "Kiran Lal", "Vikram Singh"]:
        if name.lower() in lower_t:
            accused.append(name)
            
    for loc in ["Hubli", "Mysuru", "Bengaluru", "Belagavi", "Mangaluru"]:
        if loc.lower() in lower_t:
            district = loc
            station = f"{loc} Town Station"
            
    if "shanti" in lower_t:
        victim = "K. Shanti Lal"
    elif "radha" in lower_t:
        victim = "Radha R."
    elif "aparna" in lower_t:
        victim = "Aparna S."
        
    legal_narrative = f"""FIRST INFORMATION REPORT DRAFT
----------------------------------
District: {district}
Police Station: {station}
Report Date: {datetime.now().strftime('%d-%m-%Y')}

STATEMENT OF FACTS:
Based on the verbal interrogation of suspect/witness, the incident occurred at around the late night hours.
The suspect(s) {', '.join(accused) if accused else 'unidentified persons'} allegedly committed {crime_type.lower()} in the vicinity of {district}.
The complainant {victim} reported losses of valuable properties.

LEGAL ACTION:
Registered under {sections}. Accused profiles cross-matched with KavachAI repeat offender database."""

    return FIRDraftResponse(
        fir_number_draft=f"DRAFT/2026/{hash(transcript) % 1000:03d}",
        station_name=station,
        district=district,
        crime_type=crime_type,
        crime_description=f"Incident regarding {crime_type.lower()} at {district} station limits.",
        sections=sections,
        accused_list=accused,
        victim_name=victim,
        legal_draft_text=legal_narrative
    )
from datetime import datetime
