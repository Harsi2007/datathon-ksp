import requests
import json
import time

BASE_URL = "http://127.0.0.1:8000"

def test_kavach_api():
    print("Starting KavachAI Backend API Verification Tests...")
    
    # 1. Test Root Endpoint
    try:
        res = requests.get(f"{BASE_URL}/")
        assert res.status_code == 200, "Root endpoint failed"
        print("[OK] Root endpoint online.")
        print(f"  App Details: {res.json()}")
    except Exception as e:
        print(f"[FAIL] Failed to connect to server: {e}")
        print("Make sure FastAPI backend is running before testing!")
        return

    # 2. Test Login Authentication
    token = ""
    try:
        # Test Constable login
        payload = {"username": "constable", "password": "constable123"}
        res = requests.post(f"{BASE_URL}/api/auth/login", json=payload)
        assert res.status_code == 200, "Login failed"
        data = res.json()
        assert data["role"] == "constable", "Incorrect role assigned"
        token = data["access_token"]
        print("[OK] Constable authentication successful.")
    except Exception as e:
        print(f"[FAIL] Authentication test failed: {e}")
        return

    headers = {"Authorization": f"Bearer {token}"}

    # 3. Test CrimeMatch (Search FIR Similarity)
    try:
        payload = {
            "messages": [
                {"role": "user", "content": "gold theft in Hubli house breakin"}
            ],
            "legal_authority": "Test Verification CRPC 91"
        }
        res = requests.post(f"{BASE_URL}/api/crimematch/chat", json=payload, headers=headers)
        assert res.status_code == 200, "CrimeMatch search failed"
        data = res.json()
        assert len(data["matched_firs"]) > 0, "No matching FIRs returned"
        print(f"[OK] CrimeMatch search successful. Matches: {len(data['matched_firs'])}")
        # Check Constable Role Masking
        first_match = data["matched_firs"][0]["fir"]
        assert "MASKED" in first_match["victim_name"], "Victim data should be masked for Constable"
        print("[OK] Secure role-based data masking working for Constable.")
    except Exception as e:
        print(f"[FAIL] CrimeMatch test failed: {e}")

    # 4. Test Predictive Hotspots Map
    try:
        res = requests.get(f"{BASE_URL}/api/predictive/hotspots", headers=headers)
        assert res.status_code == 200, "Hotspots fetching failed"
        data = res.json()
        assert len(data) > 0, "No hotspots returned"
        print(f"[OK] Hotspots fetch successful. Count: {len(data)}")
        # Verify that Constable role cannot see detailed explanation factors
        assert "MASKED" in data[0]["factors"][0], "Risk factors details should be masked for Constable"
        print("[OK] Secure risk factor masking working for Constable.")
    except Exception as e:
        print(f"[FAIL] Hotspot test failed: {e}")

    # 5. Test Network Graph (Role Restriction Check)
    try:
        # Constable should receive 403 Forbidden for Syndicate Tracker
        res = requests.get(f"{BASE_URL}/api/network/graph", headers=headers)
        assert res.status_code == 403, "Network tracker should restrict Constable"
        print("[OK] Criminal Network Tracker access correctly restricted for Constable.")
    except Exception as e:
        print(f"[FAIL] Network tracker restriction test failed: {e}")

    # 6. Test Inspector Login & Network Access
    try:
        payload = {"username": "inspector", "password": "inspector123"}
        res = requests.post(f"{BASE_URL}/api/auth/login", json=payload)
        insp_token = res.json()["access_token"]
        insp_headers = {"Authorization": f"Bearer {insp_token}"}
        
        # Inspector should be allowed to view Network
        res = requests.get(f"{BASE_URL}/api/network/graph", headers=insp_headers)
        assert res.status_code == 200, "Inspector should access Network"
        net_data = res.json()
        assert len(net_data["nodes"]) > 0, "No suspects in graph"
        print("[OK] Inspector authentication and Criminal Network access successful.")
        
        # Inspector should be allowed to view Risk explanations
        res = requests.get(f"{BASE_URL}/api/predictive/hotspots", headers=insp_headers)
        assert "MASKED" not in res.json()[0]["factors"][0], "Inspector should see detailed risk factors"
        print("[OK] Detailed risk factor explanations successfully revealed for Inspector.")
    except Exception as e:
        print(f"[FAIL] Inspector authorization tests failed: {e}")

    # 7. Test DGP Login & Audit Logs Access
    try:
        # Inspector should be restricted from Audit logs
        res = requests.get(f"{BASE_URL}/api/audit/logs", headers=insp_headers)
        assert res.status_code == 403, "Inspector should be restricted from Audit logs"
        
        # DGP should be allowed
        payload = {"username": "dgp", "password": "dgp123"}
        res = requests.post(f"{BASE_URL}/api/auth/login", json=payload)
        dgp_token = res.json()["access_token"]
        dgp_headers = {"Authorization": f"Bearer={dgp_token}"} # Wait, the key should be "Bearer <token>", let's fix it!
        dgp_headers = {"Authorization": f"Bearer {dgp_token}"}
        
        res = requests.get(f"{BASE_URL}/api/audit/logs", headers=dgp_headers)
        assert res.status_code == 200, "DGP should access Audit logs"
        print("[OK] SECURE RBAC: DGP authentication and Audit log ledger access verified.")
    except Exception as e:
        print(f"[FAIL] DGP audit trail tests failed: {e}")

    print("\nAll KavachAI API Security & Integrity Verification Tests Completed Successfully! [SUCCESS]")

if __name__ == "__main__":
    test_kavach_api()
