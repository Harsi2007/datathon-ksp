"use client";

import { useState, useEffect, useRef } from "react";
import { useRouter } from "next/navigation";
import { 
  Shield, 
  Search, 
  MapPin, 
  Users, 
  FileText, 
  Lock, 
  Globe, 
  Sun, 
  Moon, 
  LogOut, 
  Mic, 
  MicOff, 
  AlertTriangle, 
  Download, 
  ChevronRight, 
  RefreshCw,
  Info,
  Calendar,
  AlertOctagon,
  Eye,
  FileSpreadsheet
} from "lucide-react";

// Bilingual dictionary
const TRANSLATIONS = {
  en: {
    logoTitle: "KAVACH AI",
    logoSub: "Secure Police Intelligence Hub",
    logout: "Logout",
    role: "Role",
    district: "District Limits",
    auditAlert: "All actions logged and audited",
    authorityRequired: "Legal Authority details required to run queries",
    enterAuthority: "E.g., CRPC Section 91, Investigation Order #241",
    languageToggle: "ಕನ್ನಡ",
    tabs: {
      crimematch: "CrimeMatch (FIR Search)",
      predictive: "Hotspot Engine",
      interrogation: "Interrogation Assistant",
      network: "Network Tracker",
      audit: "Audit Trail"
    },
    crimematch: {
      title: "Smart FIR Similarity Search",
      desc: "Paste or speak a crime incident report. The engine will query all 1100+ stations in Karnataka and find matching past FIRs with similarity scores.",
      placeholder: "Ask in plain English: 'Show jewelry thefts in Mysuru similar to this case'...",
      districtFilter: "Filter by District",
      timeFilter: "Timeline Filter",
      allDistricts: "All Districts",
      allTime: "All History",
      last3: "Last 3 Months",
      last6: "Last 6 Months",
      authority: "Legal Authority / CRPC Code",
      runSearch: "Analyze Modus Operandi",
      matchedFirs: "Top Matching Cases from Database",
      noFirs: "Enter a query to run vector search.",
      similarityScore: "Similarity Score",
      station: "Station",
      date: "Reported Date",
      sections: "IPC / BNS Sections",
      accused: "Accused Suspects",
      victim: "Victim details",
      aadhaar: "Aadhaar Card",
      masked: "[MASKED - Constable role cannot view]"
    },
    predictive: {
      title: "Predictive Hotspot Map & Risk Forecasting",
      desc: "Weekly hotspots predicted using Time-Series Forecasting models. Areas with score > 70 trigger early patrol alerts.",
      activeAlerts: "Early Patrol Warnings (Score > 70)",
      alertsDesc: "High probability crime hotspots detected for next week. Deploy patrols.",
      explainTitle: "Risk Forecast Explanation",
      explainEmpty: "Click any hotspot marker on the map to view explainable AI factors.",
      explainConstable: "Risk details restricted to Inspector level and above.",
      seasonalTitle: "Karnataka Seasonal Crime Calendar",
      trendsTitle: "Crime Counts Trend (Last 6 Weeks)"
    },
    interrogation: {
      title: "Interrogation Assistant",
      desc: "Simulate voice questioning of suspects. Speech-to-text isolates key entities (names, locations, phones, vehicles) and auto-drafts FIRs.",
      recorderTitle: "Verbal Statement Recorder",
      recordPreset: "Select Interrogation Preset Scenario",
      selectPreset: "-- Select a statement to transcribe --",
      preset1: "Hubli Housebreak Theft (Kannada Voice)",
      preset2: "Mysuru Palace Chain Snatching (Kannada Voice)",
      preset3: "Jayanagar Bengaluru Burglary (English Voice)",
      statusRecording: "Capturing Audio Statement...",
      statusIdle: "Click Record to simulate audio transcript",
      startRecord: "Start Recording",
      stopRecord: "Process Transcript",
      transcriptResult: "Bilingual Statement Transcription",
      entitiesTitle: "Isolated Entities & Verification Details",
      persons: "Accused Names",
      locations: "Incident Places",
      phones: "Phone CDR Links",
      vehicles: "Vehicle Numbers",
      entityCheck: "Database Check",
      draftTitle: "Generated BNS FIR Draft",
      draftBtn: "Generate Auto FIR Draft",
      pdfBtn: "Export Secured PDF",
      pdfConstable: "PDF Export restricted to Inspector & DGP"
    },
    network: {
      title: "Criminal Syndicate Tracker",
      desc: "Force-directed suspect connection network generated from co-accused logs, burner phone CDRs, and shared address links.",
      restricted: "Access Denied: Criminal Syndicate Tracker is restricted to Inspector and DGP level officers.",
      networkSearch: "Search Syndicate Suspects",
      clickNode: "Click any suspect node in the graph to view profile history and connection links.",
      profileTitle: "Suspect Profile History",
      accusedIn: "Listed Accused in Cases:",
      riskLevel: "Assigned Risk Level",
      lastKnown: "Last Known Location",
      status: "Legal Status",
      connectionDetails: "Explainable Connection Link",
      clickLink: "Click any link line to view why suspects are connected."
    },
    audit: {
      title: "Secure System Access Audit Logs",
      desc: "Chronological ledger logging every search query, network access, and document download. Restricted to DGP / SP level.",
      restricted: "Access Denied: Audit Logs are strictly restricted to DGP/SP level administration.",
      time: "Timestamp",
      officer: "Officer ID",
      action: "Action Type",
      details: "Audit Details",
      legal: "Legal Order"
    }
  },
  kn: {
    logoTitle: "ಕವಚ್ ಎಐ",
    logoSub: "ಸುರಕ್ಷಿತ ಪೊಲೀಸ್ ಗುಪ್ತಚರ ಕೇಂದ್ರ",
    logout: "ಲಾಗೌಟ್",
    role: "ಪಾತ್ರ",
    district: "ಜಿಲ್ಲಾ ಮಿತಿ",
    auditAlert: "ಎಲ್ಲಾ ಕ್ರಮಗಳನ್ನು ದಾಖಲಿಸಲಾಗಿದೆ ಮತ್ತು ಆಡಿಟ್ ಮಾಡಲಾಗಿದೆ",
    authorityRequired: "ಪ್ರಶ್ನೆಗಳನ್ನು ಚಲಾಯಿಸಲು ಕಾನೂನು ಪ್ರಾಧಿಕಾರದ ವಿವರಗಳು ಅಗತ್ಯವಿದೆ",
    enterAuthority: "ಉದಾ., ಸಿಆರ್‌ಪಿಸಿ ಸೆಕ್ಷನ್ 91, ತನಿಖಾ ಆದೇಶ #241",
    languageToggle: "English",
    tabs: {
      crimematch: "ಕ್ರೈಮ್‌ಮ್ಯಾಚ್ (ಎಫ್‌ಐಆರ್ ಹುಡುಕಾಟ)",
      predictive: "ಹಾಟ್‌ಸ್ಪಾಟ್ ಎಂಜಿನ್",
      interrogation: "ವಿಚಾರಣಾ ಸಹಾಯಕ",
      network: "ನೆಟ್‌ವರ್ಕ್ ಟ್ರ್ಯಾಕರ್",
      audit: "ಆಡಿಟ್ ಲಾಗ್"
    },
    crimematch: {
      title: "ಸ್ಮಾರ್ಟ್ ಎಫ್‌ಐಆರ್ ಹೋಲಿಕೆ ಹುಡುಕಾಟ",
      desc: "ಅಪರಾಧದ ವಿವರಣೆಯನ್ನು ಬರೆಯಿರಿ ಅಥವಾ ಮಾತನಾಡಿ. ಇಂಜಿನ್ ಕರ್ನಾಟಕದ ಎಲ್ಲಾ 1100+ ಠಾಣೆಗಳನ್ನು ಹುಡುಕಿ ಹೋಲುವ ಪ್ರಕರಣಗಳನ್ನು ನೀಡುತ್ತದೆ.",
      placeholder: "ಕನ್ನಡದಲ್ಲಿ ಕೇಳಿ: 'ಮೈಸೂರಿನಲ್ಲಿ ಈ ಪ್ರಕರಣಕ್ಕೆ ಹೋಲುವ ಚಿನ್ನದ ಸರ ಕಳ್ಳತನ ತೋರಿಸಿ'...",
      districtFilter: "ಜಿಲ್ಲಾವಾರು ಫಿಲ್ಟರ್",
      timeFilter: "ಸಮಯದ ಫಿಲ್ಟರ್",
      allDistricts: "ಎಲ್ಲಾ ಜಿಲ್ಲೆಗಳು",
      allTime: "ಸಂಪೂರ್ಣ ಇತಿಹಾಸ",
      last3: "ಕಳೆದ 3 ತಿಂಗಳು",
      last6: "ಕಳೆದ 6 ತಿಂಗಳು",
      authority: "ಕಾನೂನು ಪ್ರಾಧಿಕಾರ / ಸಿಆರ್‌ಪಿಸಿ ಕೋಡ್",
      runSearch: "ವಿಧಾನವನ್ನು ವಿಶ್ಲೇಷಿಸಿ",
      matchedFirs: "ಹೋಲುವ ಪ್ರಮುಖ ಪ್ರಕರಣಗಳು",
      noFirs: "ವೆಕ್ಟರ್ ಹುಡುಕಾಟ ನಡೆಸಲು ಪ್ರಶ್ನೆಯನ್ನು ಬರೆಯಿರಿ.",
      similarityScore: "ಹೋಲಿಕೆಯ ಅಂಕ",
      station: "ಠಾಣೆ",
      date: "ವರದಿಯಾದ ದಿನಾಂಕ",
      sections: "ಐಪಿಸಿ / ಬಿಎನ್ಎಸ್ ಸೆಕ್ಷನ್ಗಳು",
      accused: "ಆರೋಪಿಗಳು",
      victim: "ಸಂತ್ರಸ್ತರ ವಿವರಗಳು",
      aadhaar: "ಆಧಾರ್ ಕಾರ್ಡ್",
      masked: "[ಮರೆಮಾಡಲಾಗಿದೆ - ಕಾನ್‌ಸ್ಟೆಬಲ್ ನೋಡಲು ಸಾಧ್ಯವಿಲ್ಲ]"
    },
    predictive: {
      title: "ಹಾಟ್‌ಸ್ಪಾಟ್ ಮ್ಯಾಪ್ ಮತ್ತು ಅಪಾಯದ ಮುನ್ಸೂಚನೆ",
      desc: "ಸಮಯ-ಸರಣಿ ಮಾದರಿಗಳನ್ನು ಬಳಸಿ ವಾರಕ್ಕೊಮ್ಮೆ ಹಾಟ್‌ಸ್ಪಾಟ್‌ಗಳನ್ನು ಊಹಿಸಲಾಗುತ್ತದೆ. ಸ್ಕೋರ್ > 70 ಹೊಂದಿರುವ ಪ್ರದೇಶಗಳು ಎಚ್ಚರಿಕೆಯನ್ನು ನೀಡುತ್ತವೆ.",
      activeAlerts: "ಪ್ಯಾಟ್ರೋಲ್ ಮುನ್ನೆಚ್ಚರಿಕೆಗಳು (ಸ್ಕೋರ್ > 70)",
      alertsDesc: "ಮುಂದಿನ ವಾರದ ಹೆಚ್ಚಿನ ಅಪಾಯದ ವಲಯಗಳು ಪತ್ತೆಯಾಗಿವೆ. ಪ್ಯಾಟ್ರೋಲ್ ನಿಯೋಜಿಸಿ.",
      explainTitle: "ಮುನ್ಸೂಚನೆ ವಿವರಣೆ",
      explainEmpty: "ವಿವರಣೆಯನ್ನು ನೋಡಲು ನಕ್ಷೆಯಲ್ಲಿರುವ ಹಾಟ್‌ಸ್ಪಾಟ್ ಗುರುತನ್ನು ಕ್ಲಿಕ್ ಮಾಡಿ.",
      explainConstable: "ವಿವರವಾದ ಮಾಹಿತಿ ಇನ್ಸ್‌ಪೆಕ್ಟರ್ ಮತ್ತು ಮೇಲಿನ ಅಧಿಕಾರಿಗಳಿಗೆ ಸೀಮಿತವಾಗಿದೆ.",
      seasonalTitle: "ಕರ್ನಾಟಕದ ಕಾಲೋಚಿತ ಅಪರಾಧ ಕ್ಯಾಲೆಂಡರ್",
      trendsTitle: "ಅಪರಾಧಗಳ ಪ್ರವೃತ್ತಿ (ಕಳೆದ 6 ವಾರಗಳು)"
    },
    interrogation: {
      title: "ವಿಚಾರಣಾ ಸಹಾಯಕ",
      desc: "ಆರೋಪಿಗಳ ವಿಚಾರಣೆಯನ್ನು ಸಿಮ್ಯುಲೇಟ್ ಮಾಡಿ. ಧ್ವನಿಯಿಂದ ಪಠ್ಯಕ್ಕೆ ಪರಿವರ್ತಿಸಿ ಹೆಸರು, ಸ್ಥಳ, ಫೋನ್, ವಾಹನಗಳನ್ನು ಗುರುತಿಸಿ ಎಫ್‌ಐಆರ್ ಕರಡು ಸಿದ್ಧಪಡಿಸುತ್ತದೆ.",
      recorderTitle: "ಹೇಳಿಕೆ ರೆಕಾರ್ಡರ್",
      recordPreset: "ವಿಚಾರಣಾ ಸನ್ನಿವೇಶವನ್ನು ಆಯ್ಕೆ ಮಾಡಿ",
      selectPreset: "-- ಸಿಮ್ಯುಲೇಶನ್ ಹೇಳಿಕೆಯನ್ನು ಆರಿಸಿ --",
      preset1: "ಹುಬ್ಬಳ್ಳಿ ಕಳ್ಳತನ (ಕನ್ನಡ ಧ್ವನಿ)",
      preset2: "ಮೈಸೂರು ಚೈನ್ ಕಳ್ಳತನ (ಕನ್ನಡ ಧ್ವನಿ)",
      preset3: "ಬೆಂಗಳೂರು ಕಳ್ಳತನ (ಇಂಗ್ಲಿಷ್ ಧ್ವನಿ)",
      statusRecording: "ಹೇಳಿಕೆಯನ್ನು ರೆಕಾರ್ಡ್ ಮಾಡಲಾಗುತ್ತಿದೆ...",
      statusIdle: "ರೆಕಾರ್ಡ್ ಕ್ಲಿಕ್ ಮಾಡಿ ಸಿಮ್ಯುಲೇಶನ್ ಆರಂಭಿಸಿ",
      startRecord: "ರೆಕಾರ್ಡಿಂಗ್ ಆರಂಭಿಸಿ",
      stopRecord: "ಹೇಳಿಕೆ ಪ್ರಕ್ರಿಯೆಗೊಳಿಸಿ",
      transcriptResult: "ದ್ವಿಭಾಷಾ ಹೇಳಿಕೆ ಪ್ರತಿಲಿಪಿ",
      entitiesTitle: "ಗುರುತಿಸಲಾದ ಘಟಕಗಳು ಮತ್ತು ಪರಿಶೀಲನೆ ವಿವರ",
      persons: "ಆರೋಪಿಗಳ ಹೆಸರು",
      locations: "ಘಟನೆಯ ಸ್ಥಳ",
      phones: "ಫೋನ್ ಸಿಡಿಆರ್ ಲಿಂಕ್",
      vehicles: "ವಾಹನದ ನಂಬರ್",
      entityCheck: "ಡೇಟಾಬೇಸ್ ಪರಿಶೀಲನೆ",
      draftTitle: "ರಚಿಸಲಾದ ಬಿಎನ್ಎಸ್ ಎಫ್‌ಐಆರ್ ಕರಡು",
      draftBtn: "ಎಫ್‌ಐಆರ್ ಕರಡು ರಚಿಸಿ",
      pdfBtn: "ಸುರಕ್ಷಿತ ಪಿಡಿಎಫ್ ಡೌನ್‌ಲೋಡ್",
      pdfConstable: "ಪಿಡಿಎಫ್ ಡೌನ್‌ಲೋಡ್ ಇನ್ಸ್‌ಪೆಕ್ಟರ್ ಮತ್ತು ಡಿಜಿಪಿ ಅವರಿಗೆ ಮಾತ್ರ ಸೀಮಿತವಾಗಿದೆ"
    },
    network: {
      title: "ಅಪರಾಧ ಜಾಲ ಟ್ರ್ಯಾಕರ್",
      desc: "ಸಹ-ಆರೋಪಿ ಲಾಗ್‌ಗಳು, ಬರ್ನರ್ ಫೋನ್ ಸಿಡಿಆರ್‌ಗಳು ಮತ್ತು ಸಾಮಾನ್ಯ ವಿಳಾಸಗಳಿಂದ ರಚಿಸಲಾದ ಅಪರಾಧಿಗಳ ನೆಟ್‌ವರ್ಕ್ ಜಾಲ.",
      restricted: "ಪ್ರವೇಶ ನಿರಾಕರಿಸಲಾಗಿದೆ: ಈ ಪುಟವನ್ನು ಇನ್ಸ್‌ಪೆಕ್ಟರ್ ಮತ್ತು ಡಿಜಿಪಿ ಮಟ್ಟದ ಅಧಿಕಾರಿಗಳು ಮಾತ್ರ ನೋಡಬಹುದು.",
      networkSearch: "ನೆಟ್‌ವರ್ಕ್ ಆರೋಪಿಗಳನ್ನು ಹುಡುಕಿ",
      clickNode: "ಆರೋಪಿಯ ವಿವರಗಳನ್ನು ಮತ್ತು ಜಾಲದ ಕೊಂಡಿಗಳನ್ನು ನೋಡಲು ನೋಡ್ ಕ್ಲಿಕ್ ಮಾಡಿ.",
      profileTitle: "ಆರೋಪಿಯ ವಿವರಗಳು",
      accusedIn: "ದಾಖಲಾಗಿರುವ ಪ್ರಕರಣಗಳು:",
      riskLevel: "ಅಪಾಯದ ಮಟ್ಟ",
      lastKnown: "ಕೊನೆಯದಾಗಿ ಪತ್ತೆಯಾದ ಸ್ಥಳ",
      status: "ಕಾನೂನು ಸ್ಥಿತಿ",
      connectionDetails: "ಸಂಪರ್ಕ ಕೊಂಡಿಯ ವಿವರಣೆ",
      clickLink: "ಸಂಪರ್ಕದ ಕಾರಣವನ್ನು ತಿಳಿಯಲು ರೇಖೆಯನ್ನು ಕ್ಲಿಕ್ ಮಾಡಿ."
    },
    audit: {
      title: "ಸಿಸ್ಟಮ್ ಆಡಿಟ್ ಲಾಗ್",
      desc: "ಹುಡುಕಾಟ, ನೆಟ್‌ವರ್ಕ್ ಪ್ರವೇಶ ಮತ್ತು ಡಾಕ್ಯುಮೆಂಟ್ ಡೌನ್‌ಲೋಡ್‌ಗಳ ಆಡಿಟ್ ಲಾಗ್. ಡಿಜಿಪಿ / ಎಸ್ಪಿ ಅವರಿಗೆ ಮಾತ್ರ ಸೀಮಿತವಾಗಿದೆ.",
      restricted: "ಪ್ರವೇಶ ನಿರಾಕರಿಸಲಾಗಿದೆ: ಆಡಿಟ್ ಲಾಗ್‌ಗಳನ್ನು ಡಿಜಿಪಿ ಮಟ್ಟದ ಅಧಿಕಾರಿಗಳು ಮಾತ್ರ ನೋಡಬಹುದು.",
      time: "ಸಮಯ",
      officer: "ಅಧಿಕಾರಿ ಐಡಿ",
      action: "ಕ್ರಮದ ವಿಧ",
      details: "ಆಡಿಟ್ ವಿವರ",
      legal: "ಕಾನೂನು ಆದೇಶ"
    }
  }
};

export default function Dashboard() {
  const router = useRouter();
  const [lang, setLang] = useState("en");
  const [theme, setTheme] = useState("dark");
  const [activeTab, setActiveTab] = useState("crimematch");
  const [role, setRole] = useState("constable");
  const [user, setUser] = useState("Officer");
  const t = TRANSLATIONS[lang];

  // Auth credentials verification
  useEffect(() => {
    const token = localStorage.getItem("kavach_token");
    const uRole = localStorage.getItem("kavach_role");
    const uName = localStorage.getItem("kavach_user");

    if (!token || !uRole) {
      router.push("/");
    } else {
      setRole(uRole);
      setUser(uName || "Officer");
    }
  }, [router]);

  // Dark/Light Theme Handler
  useEffect(() => {
    const root = window.document.documentElement;
    if (theme === "dark") {
      root.classList.add("dark");
    } else {
      root.classList.remove("dark");
    }
  }, [theme]);

  const handleLogout = () => {
    localStorage.clear();
    router.push("/");
  };

  // ----------------------------------------------------
  // MODULE 1: CrimeMatch Search States & Functions
  // ----------------------------------------------------
  const [chatInput, setChatInput] = useState("");
  const [chatMessages, setChatMessages] = useState([]);
  const [matchedFirs, setMatchedFirs] = useState([]);
  const [districtFilter, setDistrictFilter] = useState("");
  const [timeFilter, setTimeFilter] = useState(0);
  const [legalAuthority, setLegalAuthority] = useState("");
  const [searchLoading, setSearchLoading] = useState(false);
  const [cmError, setCmError] = useState("");

  const handleCrimeMatchSearch = async (e) => {
    if (e) e.preventDefault();
    if (!chatInput.trim()) return;
    if (!legalAuthority.trim()) {
      setCmError(t.authorityRequired);
      return;
    }
    setCmError("");
    setSearchLoading(true);

    const newUserMsg = { role: "user", content: chatInput };
    const updatedMessages = [...chatMessages, newUserMsg];
    setChatMessages(updatedMessages);
    const query = chatInput;
    setChatInput("");

    try {
      const token = localStorage.getItem("kavach_token");
      const res = await fetch("http://127.0.0.1:8000/api/crimematch/chat", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          "Authorization": `Bearer ${token}`
        },
        body: JSON.stringify({
          messages: updatedMessages,
          district_filter: districtFilter || null,
          time_filter_months: timeFilter || null,
          legal_authority: legalAuthority
        })
      });

      if (!res.ok) throw new Error("Search failed");
      const data = await res.json();
      
      setChatMessages([...updatedMessages, { role: "assistant", content: data.response }]);
      setMatchedFirs(data.matched_firs);
    } catch (err) {
      console.error(err);
      setCmError("Connection error with search engine. Try again.");
    } finally {
      setSearchLoading(false);
    }
  };

  // ----------------------------------------------------
  // MODULE 2: Hotspot Engine States & Functions
  // ----------------------------------------------------
  const [hotspots, setHotspots] = useState([]);
  const [alerts, setAlerts] = useState([]);
  const [selectedHotspot, setSelectedHotspot] = useState(null);
  const [trends, setTrends] = useState({});
  const [seasonal, setSeasonal] = useState([]);
  const [hsLoading, setHsLoading] = useState(false);

  const fetchHotspotData = async () => {
    setHsLoading(true);
    try {
      const token = localStorage.getItem("kavach_token");
      const hsRes = await fetch("http://127.0.0.1:8000/api/predictive/hotspots", {
        headers: { "Authorization": `Bearer ${token}` }
      });
      const alertRes = await fetch("http://127.0.0.1:8000/api/predictive/alerts", {
        headers: { "Authorization": `Bearer ${token}` }
      });
      const trendRes = await fetch("http://127.0.0.1:8000/api/predictive/trends", {
        headers: { "Authorization": `Bearer ${token}` }
      });
      const seasonalRes = await fetch("http://127.0.0.1:8000/api/predictive/seasonal", {
        headers: { "Authorization": `Bearer ${token}` }
      });

      if (hsRes.ok) setHotspots(await hsRes.json());
      if (alertRes.ok) setAlerts(await alertRes.json());
      if (trendRes.ok) setTrends(await trendRes.json());
      if (seasonalRes.ok) setSeasonal(await seasonalRes.json());
    } catch (err) {
      console.error("Hotspot fetch failed", err);
    } finally {
      setHsLoading(false);
    }
  };

  useEffect(() => {
    if (activeTab === "predictive") {
      fetchHotspotData();
    }
  }, [activeTab]);

  // ----------------------------------------------------
  // MODULE 3: Interrogation States & Functions
  // ----------------------------------------------------
  const [selectedPreset, setSelectedPreset] = useState("");
  const [isRecording, setIsRecording] = useState(false);
  const [interrogationTranscript, setInterrogationTranscript] = useState("");
  const [entities, setEntities] = useState([]);
  const [firDraft, setFirDraft] = useState(null);
  const [draftLoading, setDraftLoading] = useState(false);
  const [suspectName, setSuspectName] = useState("Suresh Kumar");
  const [interrogateAuth, setInterrogateAuth] = useState("");
  const [intError, setIntError] = useState("");

  const handleStartRecordingSimulation = () => {
    if (!selectedPreset) {
      setIntError("Select a preset scenario first to simulate statement recording.");
      return;
    }
    setIntError("");
    setIsRecording(true);
    
    // Simulate audio capture and transcription delay
    setTimeout(async () => {
      try {
        const token = localStorage.getItem("kavach_token");
        const res = await fetch("http://127.0.0.1:8000/api/interrogation/transcribe", {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
            "Authorization": `Bearer ${token}`
          },
          body: JSON.stringify({
            text_fallback: selectedPreset,
            language: lang
          })
        });

        if (!res.ok) throw new Error();
        const data = await res.json();
        setInterrogationTranscript(data.transcript);
        setEntities(data.entities);
        setFirDraft(null); // Reset draft
      } catch (err) {
        setIntError("Recording simulation failed.");
      } finally {
        setIsRecording(false);
      }
    }, 2000);
  };

  const handleDraftFIR = async () => {
    if (!interrogationTranscript) return;
    setDraftLoading(true);
    try {
      const token = localStorage.getItem("kavach_token");
      const res = await fetch("http://127.0.0.1:8000/api/interrogation/draft-fir", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          "Authorization": `Bearer ${token}`
        },
        body: JSON.stringify({
          transcript: interrogationTranscript
        })
      });
      if (res.ok) {
        const data = await res.json();
        setFirDraft(data);
      }
    } catch (err) {
      console.error(err);
    } finally {
      setDraftLoading(false);
    }
  };

  const handleDownloadPDF = async () => {
    if (!interrogationTranscript) return;
    if (role === "constable") {
      setIntError(t.interrogation.pdfConstable);
      return;
    }
    
    try {
      const token = localStorage.getItem("kavach_token");
      const res = await fetch("http://127.0.0.1:8000/api/interrogation/export-pdf", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          "Authorization": `Bearer ${token}`
        },
        body: JSON.stringify({
          suspect_name: suspectName,
          transcript: interrogationTranscript,
          entities: entities,
          fir_draft: firDraft ? firDraft.legal_draft_text : null,
          legal_authority: interrogateAuth || "CRPC Record Inquiry"
        })
      });

      if (!res.ok) {
        const errorText = await res.text();
        throw new Error(errorText || "Download failed");
      }
      
      const blob = await res.blob();
      const url = window.URL.createObjectURL(blob);
      const a = document.createElement("a");
      a.href = url;
      a.download = `kavach_interrogation_${suspectName.replace(" ", "_")}.pdf`;
      document.body.appendChild(a);
      a.click();
      a.remove();
    } catch (err) {
      console.error(err);
      setIntError(err.message || "Failed to download secure PDF.");
    }
  };

  // Preset Selection Helper
  const handlePresetChange = (e) => {
    setSelectedPreset(e.target.value);
    setInterrogationTranscript("");
    setEntities([]);
    setFirDraft(null);
    if (e.target.value === "theft_hubli") setSuspectName("Ramesh Gowda");
    else if (e.target.value === "snatching_mysuru") setSuspectName("Suresh Kumar");
    else if (e.target.value === "burglary_bangalore") setSuspectName("Kiran Lal");
  };

  // ----------------------------------------------------
  // MODULE 4: Network Tracker States & Simulation
  // ----------------------------------------------------
  const [networkNodes, setNetworkNodes] = useState([]);
  const [networkLinks, setNetworkLinks] = useState([]);
  const [selectedSuspect, setSelectedSuspect] = useState(null);
  const [selectedLink, setSelectedLink] = useState(null);
  const [networkSearch, setNetworkSearch] = useState("");
  const [networkAuth, setNetworkAuth] = useState("");
  const [networkError, setNetworkError] = useState("");
  
  // Custom force-directed simulation tick/physics states
  const [tick, setTick] = useState(0);
  const graphInitializedRef = useRef(false);

  const fetchNetworkData = async () => {
    if (role === "constable") return;
    setNetworkError("");
    try {
      const token = localStorage.getItem("kavach_token");
      const res = await fetch(`http://127.0.0.1:8000/api/network/graph?legal_authority=${encodeURIComponent(networkAuth || "Syndicate Verification")}`, {
        headers: { "Authorization": `Bearer ${token}` }
      });
      if (!res.ok) throw new Error("syndicate restricted");
      const data = await res.json();
      
      // Add random x,y coordinates if not initialized
      const nodesWithCoords = data.nodes.map((n, i) => ({
        ...n,
        x: 100 + Math.random() * 300,
        y: 100 + Math.random() * 200,
        vx: 0,
        vy: 0
      }));
      
      setNetworkNodes(nodesWithCoords);
      setNetworkLinks(data.links);
    } catch (err) {
      console.error(err);
      setNetworkError("Syndicate data access restricted or offline.");
    }
  };

  // Simple physics simulation for force directed syndicate nodes
  useEffect(() => {
    if (networkNodes.length === 0) return;
    let animId;
    
    const step = () => {
      const nodes = [...networkNodes];
      
      // 1. Repulsion between nodes
      for (let i = 0; i < nodes.length; i++) {
        for (let j = i + 1; j < nodes.length; j++) {
          const dx = nodes[j].x - nodes[i].x;
          const dy = nodes[j].y - nodes[i].y;
          const dist = Math.sqrt(dx * dx + dy * dy) || 1;
          if (dist < 160) {
            const force = (160 - dist) * 0.05;
            const fx = (dx / dist) * force;
            const fy = (dy / dist) * force;
            nodes[j].vx += fx;
            nodes[j].vy += fy;
            nodes[i].vx -= fx;
            nodes[i].vy -= fy;
          }
        }
      }
      
      // 2. Attraction along links
      networkLinks.forEach(link => {
        const sourceNode = nodes.find(n => n.id === link.source);
        const targetNode = nodes.find(n => n.id === link.target);
        if (sourceNode && targetNode) {
          const dx = targetNode.x - sourceNode.x;
          const dy = targetNode.y - sourceNode.y;
          const dist = Math.sqrt(dx * dx + dy * dy) || 1;
          const force = (dist - 120) * 0.015;
          const fx = (dx / dist) * force;
          const fy = (dy / dist) * force;
          targetNode.vx -= fx;
          targetNode.vy -= fy;
          sourceNode.vx += fx;
          sourceNode.vy += fy;
        }
      });
      
      // 3. Keep within SVG bounds (500x350) & Gravity
      nodes.forEach(n => {
        const dx = 250 - n.x;
        const dy = 175 - n.y;
        n.vx += dx * 0.005;
        n.vy += dy * 0.005;
        
        n.x += n.vx;
        n.y += n.vy;
        
        n.vx *= 0.85; // friction
        n.vy *= 0.85;
        
        // Bounds checking
        if (n.x < 30) n.x = 30;
        if (n.x > 470) n.x = 470;
        if (n.y < 30) n.y = 30;
        if (n.y > 320) n.y = 320;
      });
      
      setTick(t => t + 1);
      animId = requestAnimationFrame(step);
    };
    
    animId = requestAnimationFrame(step);
    return () => cancelAnimationFrame(animId);
  }, [networkNodes, networkLinks]);

  useEffect(() => {
    if (activeTab === "network") {
      fetchNetworkData();
    }
  }, [activeTab]);

  const handleSuspectSelect = async (name) => {
    setSelectedLink(null);
    try {
      const token = localStorage.getItem("kavach_token");
      const res = await fetch(`http://127.0.0.1:8000/api/network/suspect/${name}`, {
        headers: { "Authorization": `Bearer ${token}` }
      });
      if (res.ok) {
        setSelectedSuspect(await res.json());
      }
    } catch (err) {
      console.error(err);
    }
  };

  // ----------------------------------------------------
  // MODULE 5: Audit Log States & Functions
  // ----------------------------------------------------
  const [auditLogs, setAuditLogs] = useState([]);
  const [auditLoading, setAuditLoading] = useState(false);

  const fetchAuditLogs = async () => {
    if (role !== "dgp") return;
    setAuditLoading(true);
    try {
      const token = localStorage.getItem("kavach_token");
      const res = await fetch("http://127.0.0.1:8000/api/audit/logs", {
        headers: { "Authorization": `Bearer ${token}` }
      });
      if (res.ok) {
        setAuditLogs(await res.json());
      }
    } catch (err) {
      console.error(err);
    } finally {
      setAuditLoading(false);
    }
  };

  useEffect(() => {
    if (activeTab === "audit") {
      fetchAuditLogs();
    }
  }, [activeTab]);

  // Utility to determine color pills based on risk
  const getRiskColor = (level) => {
    switch (level?.toLowerCase()) {
      case "high":
        return "bg-rose-950/40 text-rose-400 border border-rose-900/50";
      case "medium":
        return "bg-amber-950/40 text-amber-400 border border-amber-900/50";
      case "low":
        return "bg-emerald-950/40 text-emerald-400 border border-emerald-900/50";
      default:
        return "bg-slate-800 text-slate-400 border border-slate-700";
    }
  };

  return (
    <div className="flex flex-col min-h-screen bg-slate-950 text-slate-100 font-sans">
      
      {/* Header Banner */}
      <header className="border-b border-slate-800 bg-slate-900/60 backdrop-blur-md sticky top-0 z-50">
        <div className="max-w-[1600px] mx-auto px-6 py-4 flex flex-col md:flex-row md:items-center md:justify-between gap-4">
          
          {/* Logo & Subtitle */}
          <div className="flex items-center gap-3">
            <div className="p-2.5 bg-gradient-to-tr from-blue-600 to-emerald-500 rounded-xl shadow-lg shadow-blue-900/10">
              <Shield className="w-6 h-6 text-white" />
            </div>
            <div>
              <h1 className="text-xl font-extrabold tracking-tight bg-gradient-to-r from-blue-400 to-emerald-400 bg-clip-text text-transparent">
                {t.logoTitle}
              </h1>
              <p className="text-[10px] font-semibold uppercase tracking-wider text-slate-400">
                {t.logoSub}
              </p>
            </div>
          </div>

          {/* User profile, role and controls */}
          <div className="flex flex-wrap items-center gap-4">
            
            {/* Identity pill */}
            <div className="bg-slate-950 border border-slate-800 rounded-xl px-4 py-2 text-xs flex items-center gap-2">
              <span className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse" />
              <span className="text-slate-400 font-medium">{t.role}:</span>
              <span className="font-bold text-white uppercase">{role}</span>
              <span className="text-slate-600">|</span>
              <span className="text-slate-400 font-medium">{t.district}:</span>
              <span className="font-bold text-slate-300">Karnataka Limits</span>
            </div>

            {/* Language & Theme Controls */}
            <div className="flex items-center bg-slate-900 border border-slate-800 rounded-lg p-0.5">
              <button
                onClick={() => setLang(lang === "en" ? "kn" : "en")}
                className="px-2.5 py-1 text-[11px] font-bold rounded hover:bg-slate-800 text-blue-400 transition-colors flex items-center gap-1"
              >
                <Globe className="w-3 h-3" />
                <span>{t.languageToggle}</span>
              </button>
              
              <button
                onClick={() => setTheme(theme === "dark" ? "light" : "dark")}
                className="p-1.5 text-slate-400 hover:text-white rounded transition-colors"
                title="Toggle Theme"
              >
                {theme === "dark" ? <Sun className="w-3.5 h-3.5" /> : <Moon className="w-3.5 h-3.5" />}
              </button>
            </div>

            {/* Logout */}
            <button
              onClick={handleLogout}
              className="bg-rose-950/20 hover:bg-rose-900/30 border border-rose-900/30 text-rose-400 rounded-xl px-3.5 py-2 text-xs font-semibold flex items-center gap-1.5 transition-all"
            >
              <LogOut className="w-3.5 h-3.5" />
              <span>{t.logout}</span>
            </button>
          </div>
        </div>
      </header>

      {/* Main Container */}
      <main className="flex-1 max-w-[1600px] w-full mx-auto p-6 flex flex-col gap-6">
        
        {/* Alerts Center - Weekly hotspots warnings */}
        {alerts.length > 0 && activeTab === "predictive" && (
          <div className="bg-rose-950/20 border border-rose-900/30 text-rose-300 rounded-2xl p-4 flex gap-4 items-start shadow-md shadow-rose-950/5 animate-pulse">
            <AlertTriangle className="w-6 h-6 text-rose-400 shrink-0 mt-0.5" />
            <div>
              <h3 className="font-bold text-rose-200 text-sm">{t.predictive.activeAlerts}</h3>
              <p className="text-xs text-rose-400 mt-1">{t.predictive.alertsDesc}</p>
              <div className="flex flex-wrap gap-2 mt-3">
                {alerts.map((a) => (
                  <span 
                    key={a.id} 
                    className="px-2.5 py-1 bg-rose-900/30 border border-rose-800/40 text-[10px] font-bold rounded-lg uppercase"
                  >
                    🚨 {a.district}: Score {a.risk_score} ({a.crime_type})
                  </span>
                ))}
              </div>
            </div>
          </div>
        )}

        {/* Legal Authority Required Notice */}
        <div className="bg-slate-900 border border-slate-800 rounded-2xl p-4 flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <Lock className="w-5 h-5 text-blue-400" />
            <div>
              <h4 className="text-xs font-semibold uppercase tracking-wider text-slate-400">{t.crimematch.authority}</h4>
              <p className="text-[11px] text-slate-500">{t.enterAuthority}</p>
            </div>
          </div>
          <input
            type="text"
            value={legalAuthority}
            onChange={(e) => {
              setLegalAuthority(e.target.value);
              setInterrogateAuth(e.target.value);
              setNetworkAuth(e.target.value);
            }}
            placeholder={t.enterAuthority}
            className="bg-slate-950 border border-slate-800 rounded-xl px-4 py-2 text-xs focus:outline-none focus:ring-1 focus:ring-blue-500 w-full md:w-80 text-white placeholder:text-slate-700"
          />
        </div>

        {/* Tab Controls */}
        <nav className="flex flex-wrap gap-1 bg-slate-900 border border-slate-800 p-1 rounded-xl">
          {Object.entries(t.tabs).map(([key, label]) => {
            const isActive = activeTab === key;
            return (
              <button
                key={key}
                onClick={() => setActiveTab(key)}
                className={`flex-1 min-w-[120px] py-3 text-xs font-bold text-center rounded-lg transition-all ${
                  isActive 
                    ? "bg-slate-800 text-white shadow-sm" 
                    : "text-slate-400 hover:text-slate-200"
                }`}
              >
                {label}
              </button>
            );
          })}
        </nav>

        {/* Active Module Panel */}
        <div className="bg-slate-900/40 border border-slate-800 rounded-3xl p-6 min-h-[500px]">
          
          {/* TAB 1: CRIMEMATCH */}
          {activeTab === "crimematch" && (
            <div className="space-y-6">
              <div>
                <h2 className="text-lg font-bold text-white flex items-center gap-2">
                  <Search className="w-5 h-5 text-blue-400" />
                  <span>{t.crimematch.title}</span>
                </h2>
                <p className="text-xs text-slate-400 mt-1">{t.crimematch.desc}</p>
              </div>

              {cmError && (
                <div className="bg-rose-950/20 border border-rose-900/30 text-rose-300 rounded-xl p-3 text-xs flex gap-2">
                  <AlertTriangle className="w-4 h-4 shrink-0 mt-0.5" />
                  <span>{cmError}</span>
                </div>
              )}

              {/* Search Controls */}
              <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                <div>
                  <label className="block text-[11px] font-semibold text-slate-400 uppercase tracking-wider mb-2">
                    {t.crimematch.districtFilter}
                  </label>
                  <select
                    value={districtFilter}
                    onChange={(e) => setDistrictFilter(e.target.value)}
                    className="w-full bg-slate-950 border border-slate-800 rounded-xl px-4 py-2.5 text-xs text-white focus:outline-none"
                  >
                    <option value="">{t.crimematch.allDistricts}</option>
                    <option value="Bengaluru">Bengaluru</option>
                    <option value="Hubli">Hubli-Dharwad</option>
                    <option value="Mysuru">Mysuru</option>
                    <option value="Mangaluru">Mangaluru</option>
                    <option value="Belagavi">Belagavi</option>
                  </select>
                </div>

                <div>
                  <label className="block text-[11px] font-semibold text-slate-400 uppercase tracking-wider mb-2">
                    {t.crimematch.timeFilter}
                  </label>
                  <select
                    value={timeFilter}
                    onChange={(e) => setTimeFilter(Number(e.target.value))}
                    className="w-full bg-slate-950 border border-slate-800 rounded-xl px-4 py-2.5 text-xs text-white focus:outline-none"
                  >
                    <option value={0}>{t.crimematch.allTime}</option>
                    <option value={3}>{t.crimematch.last3}</option>
                    <option value={6}>{t.crimematch.last6}</option>
                  </select>
                </div>
              </div>

              {/* Chat Input / Console */}
              <form onSubmit={handleCrimeMatchSearch} className="relative mt-4">
                <input
                  type="text"
                  value={chatInput}
                  onChange={(e) => setChatInput(e.target.value)}
                  placeholder={t.crimematch.placeholder}
                  className="w-full bg-slate-950 border border-slate-800 rounded-xl px-4 py-4 pl-12 pr-32 text-xs text-white focus:outline-none focus:ring-1 focus:ring-blue-500/50 focus:border-blue-500 placeholder:text-slate-700"
                />
                <Search className="w-4 h-4 text-slate-600 absolute left-4 top-4.5" />
                <button
                  type="submit"
                  disabled={searchLoading}
                  className="absolute right-2 top-2 bg-blue-600 hover:bg-blue-500 disabled:opacity-50 text-white text-xs font-bold rounded-lg px-4 py-2 flex items-center gap-1.5 transition-colors"
                >
                  {searchLoading ? <RefreshCw className="w-3.5 h-3.5 animate-spin" /> : <Search className="w-3.5 h-3.5" />}
                  <span>{t.crimematch.runSearch}</span>
                </button>
              </form>

              {/* Chat Memory log */}
              {chatMessages.length > 0 && (
                <div className="bg-slate-900 border border-slate-800 rounded-2xl p-4 space-y-4">
                  {chatMessages.map((msg, i) => (
                    <div 
                      key={i} 
                      className={`flex gap-3 max-w-[85%] ${
                        msg.role === "user" ? "ml-auto flex-row-reverse" : "mr-auto"
                      }`}
                    >
                      <div className={`p-2.5 rounded-2xl text-xs ${
                        msg.role === "user" 
                          ? "bg-blue-600 text-white rounded-br-none" 
                          : "bg-slate-950 border border-slate-800 text-slate-300 rounded-bl-none"
                      }`}>
                        <div className="font-bold text-[10px] uppercase mb-1 text-slate-400">
                          {msg.role === "user" ? "Officer Query" : "CrimeMatch AI"}
                        </div>
                        <p className="leading-5">{msg.content}</p>
                      </div>
                    </div>
                  ))}
                </div>
              )}

              {/* Matched FIR listings */}
              <div>
                <h3 className="text-sm font-bold text-slate-300 mb-3 flex items-center gap-2">
                  <FileText className="w-4 h-4 text-emerald-400" />
                  <span>{t.crimematch.matchedFirs} ({matchedFirs.length})</span>
                </h3>

                {matchedFirs.length === 0 ? (
                  <div className="border border-dashed border-slate-800 rounded-2xl p-10 text-center text-xs text-slate-600">
                    {t.crimematch.noFirs}
                  </div>
                ) : (
                  <div className="space-y-4">
                    {matchedFirs.map((item, idx) => {
                      const f = item.fir;
                      return (
                        <div key={f.id} className="bg-slate-950 border border-slate-800 rounded-2xl p-5 hover:border-slate-700 transition-all flex flex-col md:flex-row justify-between gap-4">
                          
                          <div className="space-y-2 flex-1">
                            <div className="flex items-center gap-2 flex-wrap">
                              <span className="px-2.5 py-0.5 bg-blue-950/50 border border-blue-900/50 text-[10px] font-bold text-blue-400 rounded-md">
                                {f.fir_number}
                              </span>
                              <span className="text-[11px] font-semibold text-slate-500">
                                {t.crimematch.station}: {f.station_name} ({f.district})
                              </span>
                            </div>

                            <p className="text-xs text-slate-300 leading-5 bg-slate-900/50 border border-slate-800/40 p-3 rounded-lg">
                              {f.crime_description}
                            </p>

                            <div className="grid grid-cols-1 sm:grid-cols-2 gap-x-4 gap-y-1.5 text-[11px] pt-1">
                              <div className="text-slate-500">
                                <span className="font-semibold text-slate-400">{t.crimematch.sections}:</span> {f.sections}
                              </div>
                              <div className="text-slate-500">
                                <span className="font-semibold text-slate-400">{t.crimematch.accused}:</span> {f.accused_list || "None listed"}
                              </div>
                              <div className="text-slate-500">
                                <span className="font-semibold text-slate-400">{t.crimematch.victim}:</span>{" "}
                                {role === "constable" ? t.crimematch.masked : f.victim_name}
                              </div>
                              <div className="text-slate-500">
                                <span className="font-semibold text-slate-400">{t.crimematch.aadhaar}:</span>{" "}
                                {role === "constable" ? t.crimematch.masked : f.victim_aadhaar}
                              </div>
                            </div>
                          </div>

                          <div className="flex flex-col items-center md:items-end justify-center shrink-0 border-t md:border-t-0 md:border-l border-slate-800 pt-4 md:pt-0 md:pl-5">
                            <span className="text-[10px] font-bold text-slate-500 uppercase">{t.crimematch.similarityScore}</span>
                            <span className="text-2xl font-black text-emerald-400 mt-1">
                              {(item.similarity_score * 100).toFixed(1)}%
                            </span>
                            <div className="w-20 bg-slate-800 h-1.5 rounded-full overflow-hidden mt-2">
                              <div 
                                className="bg-emerald-500 h-full rounded-full" 
                                style={{ width: `${item.similarity_score * 100}%` }}
                              />
                            </div>
                          </div>

                        </div>
                      );
                    })}
                  </div>
                )}
              </div>
            </div>
          )}

          {/* TAB 2: PREDICTIVE HOTSPOTS */}
          {activeTab === "predictive" && (
            <div className="space-y-6">
              <div>
                <h2 className="text-lg font-bold text-white flex items-center gap-2">
                  <MapPin className="w-5 h-5 text-blue-400" />
                  <span>{t.predictive.title}</span>
                </h2>
                <p className="text-xs text-slate-400 mt-1">{t.predictive.desc}</p>
              </div>

              {hsLoading && (
                <div className="flex justify-center p-10">
                  <RefreshCw className="w-6 h-6 text-blue-500 animate-spin" />
                </div>
              )}

              {/* Map Split view */}
              <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
                
                {/* Visual Interactive Map Representation */}
                <div className="lg:col-span-2 space-y-4">
                  
                  {/* Map Panel Box */}
                  <div className="bg-slate-950 border border-slate-800 rounded-3xl p-5 relative overflow-hidden aspect-[4/3] flex flex-col justify-between">
                    
                    {/* Map Grid Background Representation */}
                    <div className="absolute inset-0 opacity-[0.03] bg-[linear-gradient(to_right,#cbd5e1_1px,transparent_1px),linear-gradient(to_bottom,#cbd5e1_1px,transparent_1px)] bg-[size:24px_24px]" />
                    
                    {/* Compass & Scale */}
                    <div className="z-10 flex justify-between text-[10px] text-slate-500 font-mono">
                      <div>KARNATAKA POLICE MAP DATABASE // SYSTEM 4A</div>
                      <div>SCALE: 1:1,500,000</div>
                    </div>

                    {/* Interactive Karnataka SVG Overlay Map */}
                    <div className="relative flex-1 flex items-center justify-center p-4 z-10">
                      <svg viewBox="0 0 500 400" className="w-full h-full max-h-[320px]">
                        {/* Outline paths of karnataka districts / region outline representation */}
                        <path 
                          d="M180,30 L220,50 L250,90 L260,130 L210,180 L230,220 L190,260 L180,310 L150,330 L120,380 L80,360 L60,310 L70,250 L100,210 L90,170 L110,130 L150,80 Z" 
                          fill="rgba(15, 23, 42, 0.6)" 
                          stroke="#334155" 
                          strokeWidth="1.5"
                          strokeDasharray="4 2"
                        />
                        
                        {/* Hotspot circle pulses */}
                        {hotspots.map((hp) => {
                          // Scale coordinates relative to SVG box
                          // Lat range approx 12-16 -> Y range 320 to 80
                          // Lng range approx 74-78 -> X range 80 to 420
                          const latY = 320 - ((hp.latitude - 12) * 60);
                          const lngX = 80 + ((hp.longitude - 74) * 85);
                          
                          const color = hp.risk_score > 70 ? "#ef4444" : "#f59e0b";
                          const isSelected = selectedHotspot?.id === hp.id;

                          return (
                            <g key={hp.id} className="cursor-pointer" onClick={() => setSelectedHotspot(hp)}>
                              {/* Pulse Ring */}
                              <circle 
                                cx={lngX} 
                                cy={latY} 
                                r={isSelected ? 24 : 14} 
                                fill="none" 
                                stroke={color} 
                                strokeWidth="1" 
                                opacity="0.4"
                                className="animate-ping"
                              />
                              {/* Main Center */}
                              <circle 
                                cx={lngX} 
                                cy={latY} 
                                r={isSelected ? 10 : 7} 
                                fill={color} 
                                className="node-hover"
                              />
                              {/* Text label */}
                              <text 
                                x={lngX + 12} 
                                y={latY + 4} 
                                fill="#94a3b8" 
                                fontSize="9" 
                                fontWeight="bold" 
                                fontFamily="monospace"
                              >
                                {hp.district} ({hp.risk_score})
                              </text>
                            </g>
                          );
                        })}
                      </svg>
                    </div>

                    <div className="z-10 flex justify-between items-center text-[10px] text-slate-500 border-t border-slate-900 pt-3">
                      <div className="flex gap-4">
                        <span className="flex items-center gap-1.5"><span className="w-2.5 h-2.5 rounded-full bg-rose-500 shrink-0" /> High risk (&gt;70)</span>
                        <span className="flex items-center gap-1.5"><span className="w-2.5 h-2.5 rounded-full bg-amber-500 shrink-0" /> Mod risk (50-70)</span>
                      </div>
                      <div>CLICK MARKER TO INSPECT EARLY FORECAST</div>
                    </div>
                  </div>

                  {/* Trend chart per district limits */}
                  <div className="bg-slate-950 border border-slate-800 rounded-3xl p-5">
                    <h3 className="text-sm font-bold text-slate-300 mb-4 flex items-center gap-2">
                      <FileSpreadsheet className="w-4 h-4 text-blue-400" />
                      <span>{t.predictive.trendsTitle}</span>
                    </h3>
                    
                    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
                      {Object.entries(trends).map(([district, data]) => (
                        <div key={district} className="bg-slate-900 border border-slate-800/60 rounded-2xl p-4 space-y-3">
                          <div className="flex justify-between items-center">
                            <span className="text-xs font-bold text-slate-300">{district} Limits</span>
                            <span className="text-[10px] text-emerald-400 font-bold bg-emerald-950/40 px-2 py-0.5 rounded border border-emerald-900/50">
                              Stable Count
                            </span>
                          </div>
                          
                          {/* SVG Mini Line Chart */}
                          <div className="h-16 flex items-end">
                            <svg className="w-full h-full" viewBox="0 0 100 30" preserveAspectRatio="none">
                              {/* Draw grid line */}
                              <line x1="0" y1="25" x2="100" y2="25" stroke="#1e293b" strokeWidth="0.5" />
                              
                              {/* Draw line */}
                              <polyline
                                fill="none"
                                stroke="#3b82f6"
                                strokeWidth="2"
                                points={data.counts.map((val, idx) => {
                                  // Scale index to X: 0 to 100
                                  const x = (idx / (data.counts.length - 1)) * 100;
                                  // Scale value to Y: min-max mapping
                                  const minVal = Math.min(...data.counts);
                                  const maxVal = Math.max(...data.counts);
                                  const range = maxVal - minVal || 1;
                                  const y = 25 - ((val - minVal) / range) * 20;
                                  return `${x},${y}`;
                                }).join(" ")}
                              />
                            </svg>
                          </div>
                          <div className="flex justify-between text-[9px] text-slate-500 font-mono">
                            <span>{data.labels[0]}</span>
                            <span>{data.labels[data.labels.length - 1]}</span>
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>
                </div>

                {/* Hotspot details sidebar */}
                <div className="space-y-4">
                  
                  {/* Risk factor explanations (Explainable AI) */}
                  <div className="bg-slate-950 border border-slate-800 rounded-3xl p-5 space-y-4">
                    <h3 className="text-sm font-bold text-white flex items-center gap-1.5">
                      <Info className="w-4 h-4 text-blue-400" />
                      <span>{t.predictive.explainTitle}</span>
                    </h3>

                    {!selectedHotspot ? (
                      <div className="text-center py-12 text-xs text-slate-600 italic">
                        {t.predictive.explainEmpty}
                      </div>
                    ) : (
                      <div className="space-y-4">
                        <div>
                          <span className="text-[10px] font-bold uppercase text-slate-500">Selected Location</span>
                          <h4 className="text-base font-extrabold text-white mt-0.5">
                            {selectedHotspot.district} Spot Limits
                          </h4>
                          <span className="text-[10px] font-mono text-slate-500">
                            Lat: {selectedHotspot.latitude.toFixed(4)}, Lng: {selectedHotspot.longitude.toFixed(4)}
                          </span>
                        </div>

                        {/* Risk score circle indicator */}
                        <div className="flex items-center gap-4 bg-slate-900 border border-slate-800/80 p-3.5 rounded-2xl">
                          <div className="shrink-0 w-16 h-16 rounded-full border-4 border-slate-800 flex items-center justify-center relative">
                            {/* Score color ring */}
                            <svg className="absolute inset-0 w-full h-full -rotate-90">
                              <circle 
                                cx="28" cy="28" r="24" 
                                fill="none" 
                                stroke={selectedHotspot.risk_score > 70 ? "#ef4444" : "#f59e0b"} 
                                strokeWidth="4" 
                                strokeDasharray="150" 
                                strokeDashoffset={150 - (selectedHotspot.risk_score / 100) * 150}
                              />
                            </svg>
                            <span className="text-base font-black text-white">{selectedHotspot.risk_score}</span>
                          </div>
                          <div>
                            <span className="text-[10px] font-bold uppercase text-slate-500">Early Danger Threat</span>
                            <div className="text-xs font-bold text-slate-200 mt-0.5 uppercase tracking-wide">
                              {selectedHotspot.crime_type_risk}
                            </div>
                          </div>
                        </div>

                        {/* Risk factors list */}
                        <div className="space-y-2">
                          <span className="text-[10px] font-bold uppercase text-slate-500">AI Logic Factors ("Why?")</span>
                          
                          {role === "constable" ? (
                            <div className="bg-amber-950/20 border border-amber-900/40 text-amber-300 text-xs p-3 rounded-lg flex gap-2">
                              <Lock className="w-4 h-4 shrink-0 mt-0.5" />
                              <span>{t.predictive.explainConstable}</span>
                            </div>
                          ) : (
                            <ul className="space-y-2">
                              {selectedHotspot.factors.map((f, i) => (
                                <li key={i} className="text-xs text-slate-300 leading-5 flex gap-2 items-start bg-slate-900/40 border border-slate-900 p-2.5 rounded-lg">
                                  <ChevronRight className="w-3.5 h-3.5 text-emerald-400 shrink-0 mt-0.5" />
                                  <span>{f}</span>
                                </li>
                              ))}
                            </ul>
                          )}
                        </div>
                      </div>
                    )}
                  </div>

                  {/* Seasonal crime calendar */}
                  <div className="bg-slate-950 border border-slate-800 rounded-3xl p-5 space-y-4">
                    <h3 className="text-sm font-bold text-white flex items-center gap-1.5">
                      <Calendar className="w-4 h-4 text-emerald-400" />
                      <span>{t.predictive.seasonalTitle}</span>
                    </h3>
                    
                    <div className="space-y-3">
                      {seasonal.map((item, idx) => (
                        <div key={idx} className="border-b border-slate-900 pb-3 last:border-0 last:pb-0">
                          <div className="flex justify-between items-center">
                            <span className="text-xs font-bold text-slate-200">{item.month}</span>
                            <span className={`text-[9px] font-extrabold uppercase px-1.5 py-0.5 rounded ${
                              item.probability === "High" ? "bg-rose-950/40 text-rose-400" : "bg-slate-800 text-slate-400"
                            }`}>
                              {item.probability} risk
                            </span>
                          </div>
                          <p className="text-[11px] text-slate-400 mt-1 font-semibold">{item.crime_type}</p>
                          <p className="text-[10px] text-slate-500 mt-0.5 leading-4">{item.note}</p>
                        </div>
                      ))}
                    </div>
                  </div>

                </div>

              </div>
            </div>
          )}

          {/* TAB 3: INTERROGATION ASSISTANT */}
          {activeTab === "interrogation" && (
            <div className="space-y-6">
              <div>
                <h2 className="text-lg font-bold text-white flex items-center gap-2">
                  <Mic className="w-5 h-5 text-blue-400" />
                  <span>{t.interrogation.title}</span>
                </h2>
                <p className="text-xs text-slate-400 mt-1">{t.interrogation.desc}</p>
              </div>

              {intError && (
                <div className="bg-rose-950/20 border border-rose-900/30 text-rose-300 rounded-xl p-3.5 text-xs flex gap-2">
                  <AlertTriangle className="w-4 h-4 shrink-0 mt-0.5" />
                  <span>{intError}</span>
                </div>
              )}

              <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
                
                {/* Statement Input Panel */}
                <div className="lg:col-span-2 space-y-4">
                  
                  {/* Recording wave box */}
                  <div className="bg-slate-950 border border-slate-800 rounded-3xl p-6 space-y-5">
                    <div className="flex justify-between items-center">
                      <h3 className="text-xs font-bold uppercase text-slate-400 tracking-wider">
                        {t.interrogation.recorderTitle}
                      </h3>
                      <span className="text-[10px] bg-slate-900 px-2 py-0.5 rounded text-blue-400 font-mono">
                        SECURE AUDIO CAPTURE
                      </span>
                    </div>

                    {/* Audio wave simulation */}
                    <div className="bg-slate-900 rounded-2xl p-6 flex flex-col items-center justify-center border border-slate-800/40 relative overflow-hidden min-h-[160px]">
                      
                      {isRecording ? (
                        <>
                          <div className="flex items-center gap-1.5 h-10 mb-4">
                            {[1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12].map((x) => (
                              <span 
                                key={x} 
                                className="w-1 bg-gradient-to-t from-blue-500 to-emerald-400 rounded-full animate-bounce"
                                style={{
                                  height: `${20 + Math.random() * 40}px`,
                                  animationDelay: `${x * 0.08}s`
                                }}
                              />
                            ))}
                          </div>
                          <span className="text-xs font-bold text-blue-400 animate-pulse">
                            {t.interrogation.statusRecording}
                          </span>
                        </>
                      ) : (
                        <>
                          <div className="w-12 h-12 bg-slate-950 border border-slate-800 rounded-full flex items-center justify-center mb-3">
                            <MicOff className="w-5 h-5 text-slate-600" />
                          </div>
                          <span className="text-xs text-slate-500 font-semibold">
                            {t.interrogation.statusIdle}
                          </span>
                        </>
                      )}
                    </div>

                    {/* Preset Picker */}
                    <div className="space-y-2">
                      <label className="block text-[11px] font-semibold text-slate-400 uppercase tracking-wider">
                        {t.interrogation.recordPreset}
                      </label>
                      <select
                        value={selectedPreset}
                        onChange={handlePresetChange}
                        className="w-full bg-slate-900 border border-slate-800 rounded-xl px-4 py-3 text-xs text-slate-200 focus:outline-none"
                      >
                        <option value="">{t.interrogation.selectPreset}</option>
                        <option value="theft_hubli">{t.interrogation.preset1}</option>
                        <option value="snatching_mysuru">{t.interrogation.preset2}</option>
                        <option value="burglary_bangalore">{t.interrogation.preset3}</option>
                      </select>
                    </div>

                    <button
                      onClick={handleStartRecordingSimulation}
                      disabled={isRecording}
                      className="w-full bg-gradient-to-r from-blue-600 to-emerald-600 hover:from-blue-500 hover:to-emerald-500 disabled:opacity-50 text-white font-bold text-xs rounded-xl py-3.5 transition-colors flex items-center justify-center gap-2"
                    >
                      <Mic className="w-4 h-4" />
                      <span>{isRecording ? t.interrogation.stopRecord : t.interrogation.startRecord}</span>
                    </button>
                  </div>

                  {/* Transcription Output Box */}
                  {interrogationTranscript && (
                    <div className="bg-slate-950 border border-slate-800 rounded-3xl p-6 space-y-4">
                      <h3 className="text-xs font-bold uppercase text-slate-400 tracking-wider">
                        {t.interrogation.transcriptResult}
                      </h3>
                      
                      <div className="bg-slate-900/60 border border-slate-800/80 p-4 rounded-2xl text-xs leading-6 text-slate-300 min-h-[100px] whitespace-pre-line">
                        {interrogationTranscript}
                      </div>

                      {/* Control options: Auto Draft & PDF */}
                      <div className="flex flex-col sm:flex-row gap-3 pt-2">
                        <button
                          onClick={handleDraftFIR}
                          disabled={draftLoading}
                          className="flex-1 bg-blue-600 hover:bg-blue-500 disabled:opacity-50 text-white font-bold text-xs rounded-xl py-3 transition-colors flex items-center justify-center gap-2"
                        >
                          <RefreshCw className={`w-3.5 h-3.5 ${draftLoading ? 'animate-spin' : ''}`} />
                          <span>{t.interrogation.draftBtn}</span>
                        </button>
                        
                        <button
                          onClick={handleDownloadPDF}
                          disabled={role === "constable"}
                          className="flex-1 bg-emerald-600 hover:bg-emerald-500 disabled:opacity-50 text-white font-bold text-xs rounded-xl py-3 transition-colors flex items-center justify-center gap-2"
                        >
                          <Download className="w-3.5 h-3.5" />
                          <span>{t.interrogation.pdfBtn}</span>
                        </button>
                      </div>
                    </div>
                  )}

                </div>

                {/* Sidebar details panel: Entities highlights */}
                <div className="bg-slate-950 border border-slate-800 rounded-3xl p-6 space-y-5">
                  <h3 className="text-xs font-bold uppercase text-slate-400 tracking-wider">
                    {t.interrogation.entitiesTitle}
                  </h3>

                  {entities.length === 0 ? (
                    <div className="text-center py-16 text-xs text-slate-700 italic">
                      No entities isolated yet. Process statement transcript.
                    </div>
                  ) : (
                    <div className="space-y-4">
                      {entities.map((ent, i) => (
                        <div key={i} className="bg-slate-900 border border-slate-800 rounded-xl p-3.5 space-y-2">
                          <div className="flex justify-between items-start">
                            <div>
                              <span className="text-[10px] font-bold uppercase text-slate-500">
                                {ent.category === "person" ? t.interrogation.persons : 
                                 ent.category === "location" ? t.interrogation.locations : 
                                 ent.category === "phone" ? t.interrogation.phones : t.interrogation.vehicles}
                              </span>
                              <h4 className="text-xs font-bold text-white mt-0.5">{ent.text}</h4>
                            </div>
                            <span className={`text-[9px] font-bold uppercase px-2 py-0.5 rounded ${
                              ent.status === "matched" ? "bg-rose-950/40 text-rose-400 border border-rose-900/40" :
                              ent.status === "flagged" ? "bg-amber-950/40 text-amber-400 border border-amber-900/40" :
                              "bg-slate-800 text-slate-400 border border-slate-700"
                            }`}>
                              {ent.status}
                            </span>
                          </div>
                          
                          {ent.details && (
                            <p className="text-[10px] text-slate-400 leading-4 pt-1 border-t border-slate-800">
                              <span className="font-semibold">{t.interrogation.entityCheck}:</span> {ent.details}
                            </p>
                          )}
                        </div>
                      ))}
                    </div>
                  )}
                </div>

              </div>

              {/* FIR Draft section popup/accordion */}
              {firDraft && (
                <div className="bg-slate-950 border border-slate-800 rounded-3xl p-6 mt-6 space-y-4">
                  <div className="flex justify-between items-center">
                    <h3 className="text-sm font-bold text-white flex items-center gap-2">
                      <FileText className="w-4 h-4 text-emerald-400" />
                      <span>{t.interrogation.draftTitle} — {firDraft.fir_number_draft}</span>
                    </h3>
                    <span className="px-2 py-0.5 bg-blue-950/50 border border-blue-900/50 text-[10px] font-bold text-blue-400 rounded">
                      DRAFT
                    </span>
                  </div>

                  <div className="grid grid-cols-1 md:grid-cols-3 gap-4 bg-slate-900 p-4 rounded-2xl text-xs">
                    <div>
                      <span className="font-bold text-slate-500 uppercase text-[9px]">{t.crimematch.station} Limits</span>
                      <p className="text-slate-200 mt-0.5 font-semibold">{firDraft.station_name} ({firDraft.district})</p>
                    </div>
                    <div>
                      <span className="font-bold text-slate-500 uppercase text-[9px]">BNS Crime Type</span>
                      <p className="text-slate-200 mt-0.5 font-semibold">{firDraft.crime_type}</p>
                    </div>
                    <div>
                      <span className="font-bold text-slate-500 uppercase text-[9px]">{t.crimematch.sections}</span>
                      <p className="text-slate-200 mt-0.5 font-semibold">{firDraft.sections}</p>
                    </div>
                  </div>

                  <div className="bg-slate-900 border border-slate-800 rounded-2xl p-4 text-xs font-mono text-slate-300 leading-6 whitespace-pre-wrap">
                    {firDraft.legal_draft_text}
                  </div>
                </div>
              )}
            </div>
          )}

          {/* TAB 4: CRIMINAL NETWORK TRACKER */}
          {activeTab === "network" && (
            <div className="space-y-6">
              <div>
                <h2 className="text-lg font-bold text-white flex items-center gap-2">
                  <Users className="w-5 h-5 text-blue-400" />
                  <span>{t.network.title}</span>
                </h2>
                <p className="text-xs text-slate-400 mt-1">{t.network.desc}</p>
              </div>

              {/* Secure Role Check */}
              {role === "constable" ? (
                <div className="border border-dashed border-slate-800 rounded-3xl p-16 text-center space-y-3">
                  <Lock className="w-10 h-10 text-rose-500 mx-auto" />
                  <p className="text-sm font-bold text-slate-300">{t.network.restricted}</p>
                  <p className="text-xs text-slate-500">Contact SP / DGP Administration for clearance.</p>
                </div>
              ) : (
                <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
                  
                  {/* Interactive Network Graph representation */}
                  <div className="lg:col-span-2 space-y-4">
                    
                    <div className="bg-slate-950 border border-slate-800 rounded-3xl p-5 relative overflow-hidden aspect-[4/3] flex flex-col justify-between">
                      <div className="z-10 flex justify-between text-[10px] text-slate-500 font-mono">
                        <div>NETWORK LINK ANALYTICS // SYNDICATE MAP</div>
                        <div>ACTIVE NODES: {networkNodes.length}</div>
                      </div>

                      {/* SVG Canvas for nodes & links */}
                      <div className="relative flex-1 flex items-center justify-center z-10">
                        <svg className="w-full h-full max-h-[300px]" viewBox="0 0 500 350">
                          {/* Render links/edges */}
                          {networkLinks.map((link, idx) => {
                            const sourceNode = networkNodes.find(n => n.id === link.source);
                            const targetNode = networkNodes.find(n => n.id === link.target);
                            if (!sourceNode || !targetNode) return null;
                            
                            const isSelected = selectedLink && selectedLink.source === link.source && selectedLink.target === link.target;
                            
                            return (
                              <line
                                key={idx}
                                x1={sourceNode.x}
                                y1={sourceNode.y}
                                x2={targetNode.x}
                                y2={targetNode.y}
                                stroke={isSelected ? "#60a5fa" : (link.type === "co-accused" ? "#cbd5e1" : "#f59e0b")}
                                strokeWidth={isSelected ? "3" : (link.type === "co-accused" ? "1.5" : "1")}
                                strokeDasharray={link.type !== "co-accused" ? "3 3" : "0"}
                                opacity={isSelected ? "1" : "0.5"}
                                className="cursor-pointer"
                                onClick={() => setSelectedLink(link)}
                              />
                            );
                          })}

                          {/* Render node circles */}
                          {networkNodes.map((node) => {
                            const isSelected = selectedSuspect && selectedSuspect.name === node.id;
                            const color = node.risk_level === "high" ? "#ef4444" : "#f59e0b";
                            
                            return (
                              <g 
                                key={node.id} 
                                className="cursor-pointer"
                                onClick={() => handleSuspectSelect(node.id)}
                              >
                                <circle
                                  cx={node.x}
                                  cy={node.y}
                                  r={isSelected ? 16 : 11}
                                  fill={color}
                                  stroke={isSelected ? "#ffffff" : "#1e293b"}
                                  strokeWidth="2"
                                  className="node-hover"
                                />
                                <text
                                  x={node.x}
                                  y={node.y - (isSelected ? 20 : 15)}
                                  textAnchor="middle"
                                  fill={isSelected ? "#ffffff" : "#94a3b8"}
                                  fontSize="9"
                                  fontWeight="bold"
                                  fontFamily="monospace"
                                >
                                  {node.id}
                                </text>
                              </g>
                            );
                          })}
                        </svg>
                      </div>

                      <div className="z-10 flex justify-between text-[10px] text-slate-500 border-t border-slate-900 pt-3">
                        <div className="flex gap-4">
                          <span className="flex items-center gap-1.5"><span className="w-2 h-2 rounded-full bg-slate-300" /> Co-accused link</span>
                          <span className="flex items-center gap-1.5"><span className="w-2 h-2 rounded-full bg-amber-500" /> Phone/IMEI link</span>
                        </div>
                        <div>CLICK NODE FOR HISTORICAL BIO</div>
                      </div>
                    </div>

                    {/* Explanations Card for clicked connection links */}
                    {selectedLink && (
                      <div className="bg-slate-950 border border-slate-800 rounded-3xl p-5 space-y-2.5">
                        <h4 className="text-xs font-bold text-blue-400 uppercase tracking-wider">
                          {t.network.connectionDetails}
                        </h4>
                        <div className="bg-slate-900 border border-slate-800/80 p-3.5 rounded-2xl flex items-center gap-3">
                          <AlertOctagon className="w-5 h-5 text-amber-400 shrink-0" />
                          <div>
                            <p className="text-xs text-slate-200 font-bold uppercase tracking-wide">
                              {selectedLink.source} 🔗 {selectedLink.target} ({selectedLink.type.replace("_", " ")})
                            </p>
                            <p className="text-[11px] text-slate-400 mt-1 leading-5">
                              {selectedLink.explanation}
                            </p>
                          </div>
                        </div>
                      </div>
                    )}
                  </div>

                  {/* Sidebar suspect details */}
                  <div className="space-y-4">
                    <div className="bg-slate-950 border border-slate-800 rounded-3xl p-5 space-y-4">
                      <h3 className="text-sm font-bold text-white flex items-center gap-1.5">
                        <Info className="w-4 h-4 text-blue-400" />
                        <span>{t.network.profileTitle}</span>
                      </h3>

                      {!selectedSuspect ? (
                        <div className="text-center py-16 text-xs text-slate-700 italic">
                          {t.network.clickNode}
                        </div>
                      ) : (
                        <div className="space-y-4">
                          <div>
                            <span className="text-[10px] font-bold uppercase text-slate-500">Name</span>
                            <h4 className="text-base font-extrabold text-white mt-0.5">{selectedSuspect.name}</h4>
                            <span className="text-[10px] text-slate-400 font-medium">
                              Age: {selectedSuspect.profile.age} | {t.network.status}: {selectedSuspect.profile.status}
                            </span>
                          </div>

                          <div className={`p-3 rounded-xl text-xs font-bold ${getRiskColor(selectedSuspect.profile.risk)}`}>
                            {t.network.riskLevel}: {selectedSuspect.profile.risk.toUpperCase()}
                          </div>

                          <div>
                            <span className="text-[10px] font-bold uppercase text-slate-500">{t.network.lastKnown}</span>
                            <p className="text-xs text-slate-200 mt-0.5">{selectedSuspect.profile.location}</p>
                          </div>

                          <div>
                            <span className="text-[10px] font-bold uppercase text-slate-500">Modus Operandi Bio</span>
                            <p className="text-xs text-slate-400 mt-1 leading-5">{selectedSuspect.profile.crimes_summary}</p>
                          </div>

                          <div className="space-y-2">
                            <span className="text-[10px] font-bold uppercase text-slate-500">{t.network.accusedIn}</span>
                            
                            <ul className="space-y-2">
                              {selectedSuspect.cases.map((c, i) => (
                                <li key={i} className="bg-slate-900 border border-slate-800/80 p-2.5 rounded-lg text-xs space-y-1">
                                  <div className="flex justify-between items-center">
                                    <span className="font-bold text-slate-200">{c.fir_number}</span>
                                    <span className="text-[9px] text-slate-500 font-medium">{c.date}</span>
                                  </div>
                                  <p className="text-[10px] text-slate-400">
                                    {c.crime_type} at {c.station} limits ({c.sections})
                                  </p>
                                </li>
                              ))}
                            </ul>
                          </div>
                        </div>
                      )}
                    </div>
                  </div>

                </div>
              )}
            </div>
          )}

          {/* TAB 5: SECURE AUDIT LOGS */}
          {activeTab === "audit" && (
            <div className="space-y-6">
              <div>
                <h2 className="text-lg font-bold text-white flex items-center gap-2">
                  <Lock className="w-5 h-5 text-blue-400" />
                  <span>{t.audit.title}</span>
                </h2>
                <p className="text-xs text-slate-400 mt-1">{t.audit.desc}</p>
              </div>

              {/* Secure Role Check */}
              {role !== "dgp" ? (
                <div className="border border-dashed border-slate-800 rounded-3xl p-16 text-center space-y-3">
                  <Lock className="w-10 h-10 text-rose-500 mx-auto" />
                  <p className="text-sm font-bold text-slate-300">{t.audit.restricted}</p>
                  <p className="text-xs text-slate-500">Contact SP / DGP Administrative office for permission.</p>
                </div>
              ) : (
                <div className="space-y-4">
                  {auditLoading ? (
                    <div className="flex justify-center p-8">
                      <RefreshCw className="w-5 h-5 text-blue-500 animate-spin" />
                    </div>
                  ) : (
                    <div className="bg-slate-950 border border-slate-800 rounded-2xl overflow-hidden">
                      <div className="overflow-x-auto">
                        <table className="w-full text-xs text-left">
                          <thead className="bg-slate-900 text-slate-400 uppercase text-[9px] tracking-wider border-b border-slate-850">
                            <tr>
                              <th className="px-5 py-3.5 font-bold">{t.audit.time}</th>
                              <th className="px-5 py-3.5 font-bold">{t.audit.officer}</th>
                              <th className="px-5 py-3.5 font-bold">{t.audit.action}</th>
                              <th className="px-5 py-3.5 font-bold">{t.audit.legal}</th>
                              <th className="px-5 py-3.5 font-bold">{t.audit.details}</th>
                            </tr>
                          </thead>
                          <tbody className="divide-y divide-slate-900 text-slate-300">
                            {auditLogs.map((log) => (
                              <tr key={log.id} className="hover:bg-slate-900/50 transition-colors">
                                <td className="px-5 py-3 font-mono text-[10px] text-slate-500">
                                  {new Date(log.timestamp).toLocaleString()}
                                </td>
                                <td className="px-5 py-3">
                                  <span className="font-bold text-white">{log.username}</span>
                                  <span className="text-[10px] text-slate-500 uppercase block">({log.role})</span>
                                </td>
                                <td className="px-5 py-3">
                                  <span className={`px-2 py-0.5 rounded text-[10px] font-bold ${
                                    log.action_type === "SEARCH_FIR" ? "bg-blue-950 text-blue-400 border border-blue-900" :
                                    log.action_type === "EXPORT_REPORT" ? "bg-emerald-950 text-emerald-400 border border-emerald-900" :
                                    "bg-purple-950 text-purple-400 border border-purple-900"
                                  }`}>
                                    {log.action_type}
                                  </span>
                                </td>
                                <td className="px-5 py-3 font-medium text-slate-400">
                                  {log.legal_authority || "N/A"}
                                </td>
                                <td className="px-5 py-3 text-slate-400 leading-5">
                                  {log.query_details}
                                </td>
                              </tr>
                            ))}
                          </tbody>
                        </table>
                      </div>
                    </div>
                  )}
                </div>
              )}
            </div>
          )}

        </div>

      </main>

      {/* Footer System Notice */}
      <footer className="border-t border-slate-900 bg-slate-950/80 py-5 text-center text-[10px] text-slate-600">
        <div className="max-w-[1600px] mx-auto px-6 flex flex-col sm:flex-row justify-between items-center gap-2">
          <span>🚨 KAVACH AI — LOCAL DEMO ENGINE // SECURED INTERFACE</span>
          <span>{t.auditAlert}</span>
        </div>
      </footer>

    </div>
  );
}
