"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";

export default function AdminLogin() {
    const [username, setUsername] = useState("");
    const [passcode, setPasscode] = useState("");
    const [showPasscode, setShowPasscode] = useState(false);
    const router = useRouter();

    const [isLoading, setIsLoading] = useState(false);

    const handleAdminLogin = async (e: React.FormEvent) => {
        e.preventDefault();
        setIsLoading(true);

        try {
            const res = await fetch("/api/admin/login", {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({ username, passcode })
            });

            if (res.ok) {
                // Cookie is set by the API
                router.push("/admin");
            } else {
                const data = await res.json();
                alert(data.error || "Unauthorized Access.");
            }
        } catch (error) {
            alert("Failed to connect to authentication server.");
        } finally {
            setIsLoading(false);
        }
    };

    return (
        <main className="min-h-screen flex items-center justify-center p-4 bg-slate-50">
            <div className="w-full max-w-sm animate-fade-in relative z-10">

                {/* Terminal Style Header */}
                <div className="text-center mb-6">
                    <svg className="w-12 h-12 text-red-500 mx-auto mb-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 15v2m-6 4h12a2 2 0 002-2v-6a2 2 0 00-2-2H6a2 2 0 00-2 2v6a2 2 0 002 2zm10-10V7a4 4 0 00-8 0v4h8z" />
                    </svg>
                    <h1 className="text-2xl font-mono text-red-600 tracking-[0.2em] font-bold uppercase">
                        Restricted Zone
                    </h1>
                    <p className="text-slate-500 text-xs font-mono mt-2">
                        UNAUTHORIZED ACCESS IS PROHIBITED
                    </p>
                </div>

                {/* Minimal Input Card */}
                <div className="bg-white border border-red-500/20 rounded-lg p-6 relative overflow-hidden shadow-sm shadow-red-500/10">
                    <form onSubmit={handleAdminLogin} className="space-y-6">
                        <div className="space-y-2">
                            <label className="text-xs font-mono text-red-500 block tracking-widest">
                                ADMIN IDENTIFIER
                            </label>
                            <input
                                type="text"
                                value={username}
                                onChange={(e) => setUsername(e.target.value)}
                                placeholder="USERNAME"
                                className="w-full p-3 bg-slate-50 border border-red-500/30 rounded text-red-600 placeholder-red-600/30 font-mono focus:outline-none focus:border-red-500 focus:shadow-[0_0_15px_rgba(239,68,68,0.2)] transition-all text-center tracking-[0.3em]"
                                required
                            />
                        </div>

                        <div className="space-y-2">
                            <label className="text-xs font-mono text-red-500 block tracking-widest">
                                SYSTEM PASSCODE
                            </label>
                            <div className="relative">
                                <input
                                    type={showPasscode ? "text" : "password"}
                                    value={passcode}
                                    onChange={(e) => setPasscode(e.target.value)}
                                    placeholder="********"
                                    className="w-full p-3 bg-slate-50 border border-red-500/30 rounded text-red-600 placeholder-red-600/30 font-mono focus:outline-none focus:border-red-500 focus:shadow-[0_0_15px_rgba(239,68,68,0.2)] transition-all text-center tracking-[0.3em]"
                                    required
                                />
                                <button type="button" onClick={() => setShowPasscode(!showPasscode)} className="absolute right-3 top-3.5 text-red-400 hover:text-red-600 transition-colors focus:outline-none">
                                    {showPasscode ? (
                                        <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13.875 18.825A10.05 10.05 0 0112 19c-4.478 0-8.268-2.943-9.543-7a9.97 9.97 0 011.563-3.029m5.858.908a3 3 0 114.243 4.243M9.878 9.878l4.242 4.242M9.88 9.88l-3.29-3.29m7.532 7.532l3.29 3.29M3 3l3.59 3.59m0 0A9.953 9.953 0 0112 5c4.478 0 8.268 2.943 9.543 7a10.025 10.025 0 01-4.132 5.411m0 0L21 21" /></svg>
                                    ) : (
                                        <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 12a3 3 0 11-6 0 3 3 0 016 0z" /><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M2.458 12C3.732 7.943 7.523 5 12 5c4.478 0 8.268 2.943 9.542 7-1.274 4.057-5.064 7-9.542 7-4.477 0-8.268-2.943-9.542-7z" /></svg>
                                    )}
                                </button>
                            </div>
                        </div>

                        <button
                            type="submit"
                            disabled={isLoading}
                            className={`w-full py-3 px-4 ${isLoading ? 'bg-red-200 cursor-not-allowed' : 'bg-red-50 hover:bg-red-100 border-red-500/30 hover:border-red-500/50'} text-red-600 border rounded font-mono text-sm tracking-widest transition-all`}
                        >
                            {isLoading ? "AUTHENTICATING..." : "INITIALIZE OVERRIDE"}
                        </button>
                    </form>
                </div>
            </div>
        </main>
    );
}
