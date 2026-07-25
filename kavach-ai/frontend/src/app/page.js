"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { Shield, Lock, Eye, EyeOff, AlertTriangle } from "lucide-react";

export default function Home() {
  const router = useRouter();
  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const handleLogin = async (e) => {
    e.preventDefault();
    if (!username || !password) {
      setError("Please enter both username and password.");
      return;
    }

    setLoading(true);
    setError("");

    try {
      const response = await fetch("http://127.0.0.1:8000/api/auth/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ username, password })
      });

      if (!response.ok) {
        const errData = await response.json();
        throw new Error(errData.detail || "Authentication failed");
      }

      const data = await response.json();
      
      // Save details to localStorage
      localStorage.setItem("kavach_token", data.access_token);
      localStorage.setItem("kavach_role", data.role);
      localStorage.setItem("kavach_user", data.username);
      
      router.push("/dashboard");
    } catch (err) {
      console.error(err);
      setError(err.message || "Unable to connect to KavachAI server.");
    } finally {
      setLoading(false);
    }
  };

  const handlePresetSelect = (user, pass) => {
    setUsername(user);
    setPassword(pass);
    setError("");
  };

  return (
    <div className="flex flex-col flex-1 items-center justify-center min-h-screen bg-slate-950 text-slate-100 relative overflow-hidden font-sans">
      {/* Background ambient glows */}
      <div className="absolute top-[-20%] left-[-10%] w-[500px] h-[500px] rounded-full bg-blue-900/10 blur-[120px]" />
      <div className="absolute bottom-[-20%] right-[-10%] w-[500px] h-[500px] rounded-full bg-emerald-950/10 blur-[120px]" />
      
      <div className="w-full max-w-md px-6 z-10 animate-fade-in">
        {/* Logo and Header */}
        <div className="flex flex-col items-center mb-8 text-center">
          <div className="p-4 bg-gradient-to-tr from-blue-600 to-emerald-500 rounded-2xl shadow-lg shadow-blue-500/20 mb-3">
            <Shield className="w-10 h-10 text-white animate-pulse" />
          </div>
          <h1 className="text-3xl font-extrabold tracking-tight bg-gradient-to-r from-blue-400 via-sky-200 to-emerald-400 bg-clip-text text-transparent">
            KAVACH AI
          </h1>
          <p className="text-sm font-medium uppercase tracking-wider text-slate-400 mt-1.5">
            Karnataka Secure Police Intelligence Hub
          </p>
        </div>

        {/* Login Box */}
        <div className="bg-slate-900/70 backdrop-blur-md border border-slate-800 rounded-2xl shadow-xl p-8">
          <h2 className="text-xl font-bold text-white mb-6">Agent Authentication</h2>
          
          {error && (
            <div className="flex items-start gap-2.5 p-3.5 mb-5 bg-rose-950/30 border border-rose-900/40 text-rose-300 rounded-lg text-sm">
              <AlertTriangle className="w-4 h-4 mt-0.5 shrink-0" />
              <span>{error}</span>
            </div>
          )}

          <form onSubmit={handleLogin} className="space-y-4">
            <div>
              <label className="block text-xs font-semibold uppercase tracking-wider text-slate-400 mb-1.5">
                Username / Service ID
              </label>
              <div className="relative">
                <input
                  type="text"
                  value={username}
                  onChange={(e) => setUsername(e.target.value)}
                  className="w-full bg-slate-950 border border-slate-800 rounded-xl px-4 py-3 pl-10 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500/50 focus:border-blue-500 text-slate-100 transition-all placeholder:text-slate-600"
                  placeholder="Enter Service ID"
                />
                <Shield className="w-4 h-4 text-slate-600 absolute left-3.5 top-3.5" />
              </div>
            </div>

            <div>
              <label className="block text-xs font-semibold uppercase tracking-wider text-slate-400 mb-1.5">
                Security Password
              </label>
              <div className="relative">
                <input
                  type={showPassword ? "text" : "password"}
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  className="w-full bg-slate-950 border border-slate-800 rounded-xl px-4 py-3 pl-10 pr-10 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500/50 focus:border-blue-500 text-slate-100 transition-all placeholder:text-slate-600"
                  placeholder="Enter Password"
                />
                <Lock className="w-4 h-4 text-slate-600 absolute left-3.5 top-3.5" />
                <button
                  type="button"
                  onClick={() => setShowPassword(!showPassword)}
                  className="absolute right-3 top-3.5 text-slate-500 hover:text-slate-300 focus:outline-none"
                >
                  {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                </button>
              </div>
            </div>

            <button
              type="submit"
              disabled={loading}
              className="w-full bg-gradient-to-r from-blue-600 to-emerald-600 hover:from-blue-500 hover:to-emerald-500 disabled:opacity-50 disabled:cursor-not-allowed text-white font-semibold rounded-xl py-3 shadow-md shadow-blue-900/20 transition-all mt-6"
            >
              {loading ? "Decrypting Credentials..." : "Authenticate Session"}
            </button>
          </form>

          {/* Secure Audit Notice */}
          <div className="mt-6 pt-5 border-t border-slate-800 text-[11px] text-slate-500 text-center flex items-center justify-center gap-1.5">
            <Lock className="w-3 h-3 text-slate-600" />
            <span>All sessions are monitored and audited under K.P. Act Section 36</span>
          </div>
        </div>

        {/* Demo Preset Helper */}
        <div className="mt-6 bg-slate-900/30 border border-slate-800/40 rounded-xl p-4 text-center">
          <p className="text-xs text-slate-400 font-semibold mb-2.5">Demo Credentials Quick Select</p>
          <div className="grid grid-cols-3 gap-2">
            <button
              onClick={() => handlePresetSelect("constable", "constable123")}
              className="px-2 py-1.5 bg-slate-900 hover:bg-slate-800 border border-slate-800 text-[11px] font-medium rounded-lg text-slate-300 transition-colors"
            >
              Constable
            </button>
            <button
              onClick={() => handlePresetSelect("inspector", "inspector123")}
              className="px-2 py-1.5 bg-slate-900 hover:bg-slate-800 border border-slate-800 text-[11px] font-medium rounded-lg text-slate-300 transition-colors"
            >
              Inspector
            </button>
            <button
              onClick={() => handlePresetSelect("dgp", "dgp123")}
              className="px-2 py-1.5 bg-slate-900 hover:bg-slate-800 border border-slate-800 text-[11px] font-medium rounded-lg text-slate-300 transition-colors"
            >
              SP / DGP
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
