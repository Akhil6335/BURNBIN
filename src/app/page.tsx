"use client";

import Link from "next/link";
import Logo from "@/components/Logo";
import { useState, useEffect } from "react";
import { generateKey, encryptText } from "@/lib/encryption";

export default function Home() {
  const [activeTab, setActiveTab] = useState<"text" | "file">("text");
  const [message, setMessage] = useState("");
  const [file, setFile] = useState<File | null>(null);
  const [expiry, setExpiry] = useState("5m");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);

  // Custom timer state
  const [customTime, setCustomTime] = useState({ hours: 0, minutes: 0, seconds: 0 });

  // Generation State
  const [isGenerating, setIsGenerating] = useState(false);
  const [shareableLink, setShareableLink] = useState<string | null>(null);
  const [copied, setCopied] = useState(false);

  // Auth State
  const [isAuthenticated, setIsAuthenticated] = useState(false);

  // Check auth status on mount
  useEffect(() => {
    fetch("/api/auth/me")
      .then((res) => setIsAuthenticated(res.ok))
      .catch(() => setIsAuthenticated(false));
  }, []);

  const handleGenerate = async (e: React.FormEvent) => {
    e.preventDefault();
    if (activeTab === "text" && !message.trim()) {
      alert("Please enter a secret message to encrypt.");
      return;
    }
    if (activeTab === "file" && !file) {
      alert("Please select a file to encrypt.");
      return;
    }
    if (activeTab === "file" && file && file.size > 5 * 1024 * 1024) {
      alert("File size exceeds 5MB limit.");
      return;
    }

    setIsGenerating(true);
    setShareableLink(null);

    let finalExpiry = expiry;
    if (expiry === "custom") {
      finalExpiry = `${customTime.hours}h ${customTime.minutes}m ${customTime.seconds}s`;
    }

    try {
      // 0. Prepare payload
      let payloadStr = "";
      if (activeTab === "text") {
        payloadStr = JSON.stringify({ type: "text", text: message });
      } else {
        const base64Data = await new Promise<string>((resolve, reject) => {
          const reader = new FileReader();
          reader.onloadend = () => resolve(reader.result as string);
          reader.onerror = reject;
          reader.readAsDataURL(file!);
        });
        payloadStr = JSON.stringify({ type: "file", name: file!.name, data: base64Data });
      }

      // 1. Generate client-side key
      const secretKey = generateKey();

      // 2. Encrypt the payload locally
      const { ciphertext, iv } = await encryptText(payloadStr, secretKey);

      // 3. Hash password if provided (for server-side gating)
      let passwordHash: string | null = null;
      if (password.trim()) {
        const encoder = new TextEncoder();
        const hashBuffer = await crypto.subtle.digest('SHA-256', encoder.encode(password));
        passwordHash = Array.from(new Uint8Array(hashBuffer)).map(b => b.toString(16).padStart(2, '0')).join('');
      }

      // 4. Send encrypted garbage to server
      const res = await fetch("/api/message", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          ciphertext,
          iv,
          timer: finalExpiry,
          passwordHash
        })
      });

      const data = await res.json();

      if (!res.ok) throw new Error(data.error);

      // 4. Construct URL. Crucially, append the key as a URL Hash Fragment (#key).
      // Browsers do NOT send hash fragments to the server, preserving Zero Knowledge.
      const fullUrl = `${window.location.origin}${data.url}#${secretKey}`;
      setShareableLink(fullUrl);

    } catch (err) {
      console.error(err);
      alert("Failed to encrypt and secure data payload.");
    } finally {
      setIsGenerating(false);
    }
  };

  const copyToClipboard = () => {
    if (shareableLink) {
      navigator.clipboard.writeText(shareableLink);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    }
  };

  return (
    <main className="min-h-screen flex flex-col items-center justify-center p-4 relative">

      {/* Auth Navigation */}
      <div className="absolute top-6 right-6 flex gap-4 text-sm font-medium z-20 animate-fade-in">
        {isAuthenticated ? (
          <Link href="/profile" className="text-black dark:text-white bg-white dark:bg-white/10 hover:bg-slate-50 dark:hover:bg-white/20 border border-black/10 dark:border-white/10 transition-colors py-2 px-4 rounded-lg shadow-sm backdrop-blur-md flex items-center gap-2">
            <svg className="w-4 h-4 text-purple-600" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z" />
            </svg>
            My Profile
          </Link>
        ) : (
          <>
            <Link href="/login" className="text-gray-700 dark:text-gray-300 hover:text-black dark:hover:text-white transition-colors py-2 px-4 rounded-lg hover:bg-black/5 dark:hover:bg-white/10">
              Sign In
            </Link>
            <Link href="/signup" className="text-black dark:text-white bg-white dark:bg-white/10 hover:bg-slate-50 dark:hover:bg-white/20 border border-black/10 dark:border-white/10 transition-colors py-2 px-4 rounded-lg shadow-sm backdrop-blur-md">
              Sign Up
            </Link>
          </>
        )}
      </div>

      {/* Global Logo - Top Left */}
      <div className="absolute top-6 left-6 z-20">
        <Link href="/" className="inline-flex items-center justify-center gap-2 transition-transform hover:scale-105">
          <Logo />
        </Link>
      </div>

      <div className="w-full max-w-lg animate-fade-in relative z-10 mt-12">

        {/* Header */}
        <div className="text-center mb-10 flex flex-col items-center">
          <h2 className="text-4xl sm:text-5xl font-extrabold tracking-tight mb-4 text-slate-900 dark:text-white leading-tight">
            Encrypt. Share. <br className="hidden sm:block" />
            <span className="bg-gradient-to-r from-red-500 via-purple-500 to-cyan-500 bg-clip-text text-transparent animate-gradient-x">
              Burn after reading.
            </span>
          </h2>
          <p className="text-gray-500 dark:text-gray-400 text-sm sm:text-base tracking-wide max-w-md">
            The ultimate zero-knowledge platform for sharing sensitive data.
          </p>
        </div>

        {/* Main Card */}
        <div className="glass-panel rounded-2xl p-6 sm:p-8 relative overflow-hidden">
          {/* Subtle background glow inside card */}
          <div className="absolute top-0 left-1/2 -translate-x-1/2 w-3/4 h-32 bg-purple-500/10 blur-[50px] rounded-full pointer-events-none" />

          {/* Tabs */}
          <div className="flex gap-2 mb-6 p-1 bg-white/50 dark:bg-white/5 rounded-lg border border-black/5 dark:border-white/10">
            <button
              onClick={() => setActiveTab("text")}
              className={`flex-1 py-2 text-sm font-medium rounded-md transition-all ${activeTab === "text"
                ? "bg-white dark:bg-white/10 text-slate-900 dark:text-white shadow-sm border border-black/5 dark:border-white/10"
                : "text-gray-500 dark:text-gray-400 hover:text-gray-800 dark:hover:text-gray-200 hover:bg-white/50 dark:hover:bg-white/5"
                }`}
            >
              Secret Text
            </button>
            <button
              onClick={() => setActiveTab("file")}
              className={`flex-1 py-2 text-sm font-medium rounded-md transition-all ${activeTab === "file"
                ? "bg-white dark:bg-white/10 text-slate-900 dark:text-white shadow-sm border border-black/5 dark:border-white/10"
                : "text-gray-500 dark:text-gray-400 hover:text-gray-800 dark:hover:text-gray-200 hover:bg-white/50 dark:hover:bg-white/5"
                }`}
            >
              Secure File
            </button>
          </div>

          <form onSubmit={handleGenerate} className="space-y-6">
            {/* Input Area */}
            {activeTab === "text" ? (
              <div className="space-y-2">
                <label className="text-xs font-semibold text-gray-700 dark:text-gray-300 uppercase tracking-wider">
                  Your Message
                </label>
                <textarea
                  value={message}
                  onChange={(e) => setMessage(e.target.value)}
                  placeholder="Type a message that will self-destruct..."
                  className="w-full h-32 p-3 rounded-lg glass-input text-gray-900 dark:text-gray-100 placeholder-gray-400 dark:placeholder-gray-500 resize-none text-sm"
                  required
                />
              </div>
            ) : (
              <div className="space-y-2">
                <label className="text-xs font-semibold text-gray-700 dark:text-gray-300 uppercase tracking-wider">
                  Upload File
                </label>
                <div className="w-full h-32 rounded-lg border-2 border-dashed border-black/20 dark:border-white/20 hover:border-purple-500/50 hover:bg-black/5 dark:hover:bg-white/5 transition-all flex flex-col items-center justify-center cursor-pointer group relative">
                  <input
                    type="file"
                    onChange={(e) => setFile(e.target.files?.[0] || null)}
                    className="absolute inset-0 w-full h-full opacity-0 cursor-pointer"
                  />
                  {file ? (
                    <div className="text-center">
                      <svg className="w-8 h-8 text-green-500 mx-auto mb-2" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
                      </svg>
                      <span className="text-sm font-bold text-gray-900 dark:text-white block">{file.name}</span>
                      <span className="text-xs text-green-600 block mt-1">{(file.size / 1024 / 1024).toFixed(2)} MB • Ready to encrypt</span>
                    </div>
                  ) : (
                    <>
                      <svg className="w-8 h-8 text-gray-400 group-hover:text-purple-500 mb-2 transition-colors" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M7 16a4 4 0 01-.88-7.903A5 5 0 1115.9 6L16 6a5 5 0 011 9.9M15 13l-3-3m0 0l-3 3m3-3v12" />
                      </svg>
                      <span className="text-sm text-gray-600 dark:text-gray-400 group-hover:text-gray-900 dark:group-hover:text-white">Click or drag file to upload</span>
                      <span className="text-xs text-gray-500 dark:text-gray-500 mt-1">Max size: 5MB (Base64 limits)</span>
                    </>
                  )}
                </div>
              </div>
            )}

            {/* Config Row */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div className="space-y-2">
                <label className="text-xs font-semibold text-gray-700 dark:text-gray-300 uppercase tracking-wider block">
                  Self-Destruct In
                </label>
                <select
                  value={expiry}
                  onChange={(e) => setExpiry(e.target.value)}
                  className="w-full p-2.5 rounded-lg glass-input text-gray-800 text-sm appearance-none cursor-pointer border-[#0ea5e9]/20 focus:border-[#0ea5e9]"
                  style={{ backgroundImage: "url('data:image/svg+xml;charset=US-ASCII,%3Csvg%20xmlns%3D%22http%3A%2F%2Fwww.w3.org%2F2000%2Fsvg%22%20width%3D%22292.4%22%20height%3D%22292.4%22%3E%3Cpath%20fill%3D%22%239CA3AF%22%20d%3D%22M287%2069.4a17.6%2017.6%200%200%200-13-5.4H18.4c-5%200-9.3%201.8-12.9%205.4A17.6%2017.6%200%200%200%200%2082.2c0%205%201.8%209.3%205.4%2012.9l128%20127.9c3.6%203.6%207.8%205.4%2012.8%205.4s9.2-1.8%2012.8-5.4L287%2095c3.5-3.5%205.4-7.8%205.4-12.8%200-5-1.9-9.2-5.5-12.8z%22%2F%3E%3C%2Fsvg%3E')", backgroundRepeat: 'no-repeat', backgroundPosition: 'right .7rem top 50%', backgroundSize: '.65rem auto' }}
                >
                  <option value="1m" className="bg-white text-gray-800">1 Minute</option>
                  <option value="5m" className="bg-white text-gray-800">5 Minutes</option>
                  <option value="1h" className="bg-white text-gray-800">1 Hour</option>
                  <option value="1d" className="bg-white text-gray-800">1 Day</option>
                  <option value="burn" className="bg-white text-gray-800">After 1 Read</option>
                  <option value="custom" className="bg-white text-cyan-600 font-semibold">Custom Time...</option>
                </select>

                {/* Custom Time Inputs */}
                {expiry === "custom" && (
                  <div className="flex gap-2 mt-2 animate-fade-in">
                    <div className="flex-1">
                      <input
                        type="number"
                        min="0"
                        placeholder="H"
                        value={customTime.hours || ""}
                        onChange={(e) => setCustomTime({ ...customTime, hours: parseInt(e.target.value) || 0 })}
                        className="w-full p-2 text-center rounded-lg glass-input text-gray-900 text-sm"
                      />
                      <span className="text-[10px] text-gray-600 block text-center mt-1">HRS</span>
                    </div>
                    <div className="flex-1">
                      <input
                        type="number"
                        min="0"
                        max="59"
                        placeholder="M"
                        value={customTime.minutes || ""}
                        onChange={(e) => setCustomTime({ ...customTime, minutes: parseInt(e.target.value) || 0 })}
                        className="w-full p-2 text-center rounded-lg glass-input text-gray-900 text-sm"
                      />
                      <span className="text-[10px] text-gray-600 block text-center mt-1">MIN</span>
                    </div>
                    <div className="flex-1">
                      <input
                        type="number"
                        min="0"
                        max="59"
                        placeholder="S"
                        value={customTime.seconds || ""}
                        onChange={(e) => setCustomTime({ ...customTime, seconds: parseInt(e.target.value) || 0 })}
                        className="w-full p-2 text-center rounded-lg glass-input text-gray-900 text-sm"
                      />
                      <span className="text-[10px] text-gray-600 block text-center mt-1">SEC</span>
                    </div>
                  </div>
                )}
              </div>

              <div className="space-y-2">
                <label className="text-xs font-semibold text-gray-700 dark:text-gray-300 uppercase tracking-wider block flex justify-between">
                  Password <span className="text-gray-500 dark:text-gray-400">(Optional)</span>
                </label>
                <div className="relative">
                  <input
                    type={showPassword ? "text" : "password"}
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    placeholder="••••••••"
                    className="w-full p-2.5 rounded-lg glass-input text-gray-900 placeholder-gray-400 pl-9 pr-9 text-sm"
                  />
                  <svg className="w-4 h-4 text-gray-400 absolute left-3 top-3.5 pointer-events-none" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 15v2m-6 4h12a2 2 0 002-2v-6a2 2 0 00-2-2H6a2 2 0 00-2 2v6a2 2 0 002 2zm10-10V7a4 4 0 00-8 0v4h8z" />
                  </svg>
                  <button type="button" onClick={() => setShowPassword(!showPassword)} className="absolute right-3 top-3.5 text-gray-400 hover:text-cyan-600 transition-colors focus:outline-none">
                    {showPassword ? (
                      <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13.875 18.825A10.05 10.05 0 0112 19c-4.478 0-8.268-2.943-9.543-7a9.97 9.97 0 011.563-3.029m5.858.908a3 3 0 114.243 4.243M9.878 9.878l4.242 4.242M9.88 9.88l-3.29-3.29m7.532 7.532l3.29 3.29M3 3l3.59 3.59m0 0A9.953 9.953 0 0112 5c4.478 0 8.268 2.943 9.543 7a10.025 10.025 0 01-4.132 5.411m0 0L21 21" /></svg>
                    ) : (
                      <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 12a3 3 0 11-6 0 3 3 0 016 0z" /><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M2.458 12C3.732 7.943 7.523 5 12 5c4.478 0 8.268 2.943 9.542 7-1.274 4.057-5.064 7-9.542 7-4.477 0-8.268-2.943-9.542-7z" /></svg>
                    )}
                  </button>
                </div>
              </div>
            </div>

            {/* Submit Button */}
            <button
              type="submit"
              disabled={isGenerating}
              className={`w-full py-4 px-6 rounded-xl text-white font-bold text-lg tracking-wide shadow-[0_0_20px_rgba(168,85,247,0.3)] transition-all flex items-center justify-center gap-3 ${isGenerating ? 'bg-gray-700 cursor-not-allowed' : 'animated-gradient-btn'}`}
            >
              {isGenerating ? (
                <>
                  <svg className="animate-spin -ml-1 mr-3 h-5 w-5 text-white" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
                    <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                    <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                  </svg>
                  Encrypting...
                </>
              ) : (
                <>
                  <svg className="w-6 h-6" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 15v2m-6 4h12a2 2 0 002-2v-6a2 2 0 00-2-2H6a2 2 0 00-2 2v6a2 2 0 002 2zm10-10V7a4 4 0 00-8 0v4h8z" />
                  </svg>
                  Encrypt & Generate Link
                </>
              )}
            </button>
          </form>

          {/* Result Block */}
          {shareableLink && (
            <div className="mt-8 p-6 bg-green-500/10 border border-green-500/30 rounded-xl relative overflow-hidden animate-fade-in">
              <div className="absolute top-0 right-0 w-32 h-32 bg-green-500/10 blur-[50px] rounded-full pointer-events-none" />
              <h3 className="text-green-600 font-bold mb-2 flex items-center gap-2">
                <svg className="w-5 h-5 text-green-600" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" />
                </svg>
                Secure Link Generated Successfully!
              </h3>
              <p className="text-xs text-green-700/80 mb-4">
                The decryption key is securely embedded in the URL hash. Our servers cannot read your message.
              </p>
              <div className="flex gap-2">
                <input
                  readOnly
                  value={shareableLink}
                  className="flex-1 p-3 bg-white/50 dark:bg-white/10 border border-green-500/40 rounded-lg text-green-900 dark:text-green-300 font-mono text-xs focus:outline-none overflow-hidden text-ellipsis"
                />
                <button
                  onClick={copyToClipboard}
                  className={`px-4 py-3 ${copied ? 'bg-green-600 text-white' : 'bg-green-600/20 hover:bg-green-600/40 text-green-700'} border border-green-500/50 rounded-lg font-bold text-sm transition-colors flex items-center gap-2`}
                >
                  {copied ? (
                    <>
                      <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" /></svg>
                      Copied!
                    </>
                  ) : (
                    "Copy"
                  )}
                </button>
                <a
                  href={shareableLink}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="px-4 py-3 bg-purple-600/10 hover:bg-purple-600/20 text-purple-700 border border-purple-500/30 rounded-lg font-bold text-sm transition-colors flex items-center gap-2"
                >
                  Open
                </a>
              </div>
            </div>
          )}

          {/* Footer Notice */}
          <div className="mt-6 text-center">
            <p className="text-xs text-gray-600 dark:text-gray-400 flex items-center justify-center gap-1">
              <svg className="w-3 h-3 text-cyan-600" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12l2 2 4-4m5.618-4.016A11.955 11.955 0 0112 2.944a11.955 11.955 0 01-8.618 3.04A12.02 12.02 0 003 9c0 5.591 3.824 10.29 9 11.622 5.176-1.332 9-6.03 9-11.622 0-1.042-.133-2.052-.382-3.016z" />
              </svg>
              End-to-end encrypted in your browser.
            </p>
          </div>
        </div>
      </div>
    </main>
  );
}
