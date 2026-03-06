"use client";

import { useEffect, useState } from "react";
import { useParams } from "next/navigation";
import { encryptText, decryptText } from "@/lib/encryption";
import Link from "next/link";
import Logo from "@/components/Logo";

export default function ShareRetrievalPage() {
    const params = useParams();
    const id = params.id as string;

    const [status, setStatus] = useState<"loading" | "decrypted" | "error" | "burned" | "password_required">("loading");
    const [decryptedPayload, setDecryptedPayload] = useState<{ type: "text" | "file", content: string, name?: string } | null>(null);
    const [errorMessage, setErrorMessage] = useState<string>("");
    const [copied, setCopied] = useState(false);
    const [enteredPassword, setEnteredPassword] = useState("");
    const [showEnteredPassword, setShowEnteredPassword] = useState(false);
    const [passwordError, setPasswordError] = useState("");

    const hashPassword = async (pw: string): Promise<string> => {
        const encoder = new TextEncoder();
        const hashBuffer = await crypto.subtle.digest('SHA-256', encoder.encode(pw));
        return Array.from(new Uint8Array(hashBuffer)).map(b => b.toString(16).padStart(2, '0')).join('');
    };

    const fetchAndDecrypt = async (passwordHash?: string) => {
        try {
            const hash = window.location.hash.substring(1);

            if (!hash) {
                throw new Error("Invalid Link: Decryption key is missing from the URL.");
            }

            let url = `/api/message?id=${id}`;
            if (passwordHash) {
                url += `&ph=${passwordHash}`;
            }

            const res = await fetch(url);
            const data = await res.json();

            if (!res.ok) {
                if (res.status === 404) {
                    setStatus("burned");
                    return;
                }
                if (res.status === 403) {
                    setPasswordError("Incorrect password. Please try again.");
                    setStatus("password_required");
                    return;
                }
                throw new Error(data.error || "Failed to retrieve payload.");
            }

            // Check if password is required
            if (data.requiresPassword) {
                setStatus("password_required");
                return;
            }

            // Decrypt the payload
            const plaintext = await decryptText(data.ciphertext, hash, data.iv);

            try {
                const parsed = JSON.parse(plaintext);
                if (parsed.type === "file") {
                    setDecryptedPayload({ type: "file", content: parsed.data, name: parsed.name });
                } else if (parsed.type === "text") {
                    setDecryptedPayload({ type: "text", content: parsed.text });
                } else {
                    setDecryptedPayload({ type: "text", content: plaintext });
                }
            } catch {
                setDecryptedPayload({ type: "text", content: plaintext });
            }

            setStatus("decrypted");

        } catch (err: any) {
            console.error(err);
            setErrorMessage(err.message || "An unknown error occurred during decryption.");
            setStatus("error");
        }
    };

    useEffect(() => {
        if (id) {
            fetchAndDecrypt();
        }
    }, [id]);

    const handlePasswordSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        if (!enteredPassword.trim()) return;
        setPasswordError("");
        setStatus("loading");
        const ph = await hashPassword(enteredPassword);
        await fetchAndDecrypt(ph);
    };

    const copyToClipboard = () => {
        if (decryptedPayload?.type === "text") {
            navigator.clipboard.writeText(decryptedPayload.content);
            setCopied(true);
            setTimeout(() => setCopied(false), 2000);
        }
    };

    const downloadFile = () => {
        if (decryptedPayload?.type === "file") {
            const a = document.createElement("a");
            a.href = decryptedPayload.content;
            a.download = decryptedPayload.name || "secure_file";
            document.body.appendChild(a);
            a.click();
            document.body.removeChild(a);
        }
    };

    return (
        <main className="min-h-screen flex items-center justify-center p-4 relative">
            {/* Global Logo - Top Left */}
            <div className="absolute top-6 left-6 z-20 hidden sm:block">
                <Link href="/" className="inline-flex items-center justify-center gap-2 transition-transform hover:scale-105">
                    <Logo />
                </Link>
            </div>
            <div className="w-full max-w-lg animate-fade-in relative z-10">
                {/* Header */}
                <div className="text-center mb-10">
                    <h1 className="text-3xl font-bold tracking-widest uppercase text-slate-900 mb-2 flex items-center justify-center gap-2">
                        SECURE PAYLOAD DECRYPTION
                    </h1>
                    <p className="text-gray-600 font-mono text-sm tracking-widest mt-2">
                        SECURE PAYLOAD DECRYPTION
                    </p>
                </div>

                {status === "loading" && (
                    <div className="glass-panel p-10 rounded-2xl text-center space-y-4">
                        <svg className="animate-spin w-12 h-12 text-purple-600 mx-auto" fill="none" viewBox="0 0 24 24">
                            <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                            <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                        </svg>
                        <p className="text-gray-600 font-mono text-sm tracking-widest animate-pulse">DECRYPTING PAYLOAD...</p>
                    </div>
                )}

                {status === "password_required" && (
                    <div className="glass-panel rounded-2xl p-8 relative overflow-hidden border border-amber-500/30 shadow-[0_0_30px_rgba(245,158,11,0.1)]">
                        <div className="absolute top-0 right-0 w-32 h-32 bg-amber-500/10 blur-[50px] rounded-full pointer-events-none" />

                        <div className="flex items-center gap-3 mb-6">
                            <div className="w-10 h-10 rounded-full bg-amber-500/20 flex items-center justify-center text-amber-600">
                                <svg className="w-6 h-6" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 15v2m-6 4h12a2 2 0 002-2v-6a2 2 0 00-2-2H6a2 2 0 00-2 2v6a2 2 0 002 2zm10-10V7a4 4 0 00-8 0v4h8z" />
                                </svg>
                            </div>
                            <div>
                                <h3 className="text-slate-900 font-bold tracking-widest">PASSWORD PROTECTED</h3>
                                <p className="text-xs text-amber-600 font-mono">This payload requires a password to decrypt.</p>
                            </div>
                        </div>

                        {passwordError && (
                            <div className="bg-red-50 text-red-600 border border-red-200 p-3 rounded-lg text-sm text-center mb-4">
                                {passwordError}
                            </div>
                        )}

                        <form onSubmit={handlePasswordSubmit} className="space-y-4">
                            <div className="relative">
                                <input
                                    type={showEnteredPassword ? "text" : "password"}
                                    value={enteredPassword}
                                    onChange={(e) => setEnteredPassword(e.target.value)}
                                    placeholder="Enter password..."
                                    className="w-full p-3 rounded-lg glass-input text-gray-900 placeholder-gray-400 pl-10 pr-10 text-sm"
                                    required
                                    autoFocus
                                />
                                <svg className="w-4 h-4 text-gray-400 absolute left-3.5 top-3.5 pointer-events-none" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 15v2m-6 4h12a2 2 0 002-2v-6a2 2 0 00-2-2H6a2 2 0 00-2 2v6a2 2 0 002 2zm10-10V7a4 4 0 00-8 0v4h8z" />
                                </svg>
                                <button type="button" onClick={() => setShowEnteredPassword(!showEnteredPassword)} className="absolute right-3.5 top-3.5 text-gray-400 hover:text-amber-600 transition-colors focus:outline-none">
                                    {showEnteredPassword ? (
                                        <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13.875 18.825A10.05 10.05 0 0112 19c-4.478 0-8.268-2.943-9.543-7a9.97 9.97 0 011.563-3.029m5.858.908a3 3 0 114.243 4.243M9.878 9.878l4.242 4.242M9.88 9.88l-3.29-3.29m7.532 7.532l3.29 3.29M3 3l3.59 3.59m0 0A9.953 9.953 0 0112 5c4.478 0 8.268 2.943 9.543 7a10.025 10.025 0 01-4.132 5.411m0 0L21 21" /></svg>
                                    ) : (
                                        <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 12a3 3 0 11-6 0 3 3 0 016 0z" /><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M2.458 12C3.732 7.943 7.523 5 12 5c4.478 0 8.268 2.943 9.542 7-1.274 4.057-5.064 7-9.542 7-4.477 0-8.268-2.943-9.542-7z" /></svg>
                                    )}
                                </button>
                            </div>
                            <button
                                type="submit"
                                className="w-full py-3 px-4 bg-amber-500 hover:bg-amber-600 text-white font-bold rounded-lg text-sm tracking-widest transition-colors flex items-center justify-center gap-2"
                            >
                                <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 11V7a4 4 0 118 0m-4 8v2m-6 4h12a2 2 0 002-2v-6a2 2 0 00-2-2H6a2 2 0 00-2 2v6a2 2 0 002 2z" /></svg>
                                UNLOCK & DECRYPT
                            </button>
                        </form>
                    </div>
                )}

                {status === "decrypted" && (
                    <div className="glass-panel rounded-2xl p-8 relative overflow-hidden border border-green-500/20 shadow-[0_0_30px_rgba(34,197,94,0.1)]">
                        <div className="absolute top-0 right-0 w-32 h-32 bg-green-500/10 blur-[50px] rounded-full pointer-events-none" />

                        <div className="flex items-center gap-3 mb-6">
                            <div className="w-10 h-10 rounded-full bg-green-500/20 flex items-center justify-center text-green-600">
                                <svg className="w-6 h-6" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
                                </svg>
                            </div>
                            <div>
                                <h3 className="text-slate-900 font-bold tracking-widest">PAYLOAD DECRYPTED</h3>
                                <p className="text-xs text-green-600 font-mono">This message has now been burned from the server.</p>
                            </div>
                        </div>

                        <div className="bg-white/50 border border-black/5 rounded-lg p-4 mb-6">
                            {decryptedPayload?.type === "text" ? (
                                <p className="text-gray-800 font-mono text-sm whitespace-pre-wrap leading-relaxed">
                                    {decryptedPayload.content}
                                </p>
                            ) : (
                                <div className="text-center py-4">
                                    <svg className="w-12 h-12 text-purple-600 mx-auto mb-3" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
                                    </svg>
                                    <p className="text-slate-900 font-bold mb-1">{decryptedPayload?.name}</p>
                                    <p className="text-xs text-gray-500 font-mono">ENCRYPTED FILE STREAM</p>
                                </div>
                            )}
                        </div>

                        <div className="flex gap-4">
                            {decryptedPayload?.type === "text" ? (
                                <button
                                    onClick={copyToClipboard}
                                    className={`flex-1 py-3 px-4 ${copied ? 'bg-green-600 text-white' : 'bg-slate-100 hover:bg-slate-200 text-slate-800'} rounded font-mono text-sm tracking-widest transition-colors border border-black/10 flex justify-center items-center gap-2`}
                                >
                                    {copied ? (
                                        <>
                                            <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" /></svg>
                                            COPIED!
                                        </>
                                    ) : (
                                        <>
                                            <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 16H6a2 2 0 01-2-2V6a2 2 0 012-2h8a2 2 0 012 2v2m-6 12h8a2 2 0 002-2v-8a2 2 0 00-2-2h-8a2 2 0 00-2 2v8a2 2 0 002 2z" /></svg>
                                            COPY TEXT
                                        </>
                                    )}
                                </button>
                            ) : (
                                <button
                                    onClick={downloadFile}
                                    className="flex-1 py-3 px-4 bg-[#0ea5e9]/20 hover:bg-[#0ea5e9]/30 text-[#0ea5e9] rounded font-mono text-sm tracking-widest transition-colors border border-[#0ea5e9]/30 flex justify-center items-center gap-2"
                                >
                                    <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 16v1a3 3 0 003 3h10a3 3 0 003-3v-1m-4-4l-4 4m0 0l-4-4m4 4V4" /></svg>
                                    DOWNLOAD SECURE FILE
                                </button>
                            )}
                            <Link href="/" className="flex-1 py-3 px-4 bg-purple-600/10 hover:bg-purple-600/20 text-purple-700 rounded font-mono text-sm tracking-widest transition-colors border border-purple-500/20 text-center">
                                SEND NEW
                            </Link>
                        </div>
                    </div>
                )}

                {status === "burned" && (
                    <div className="glass-panel p-10 rounded-2xl text-center border-t-4 border-red-500">
                        <div className="w-16 h-16 rounded-full bg-red-500/10 flex items-center justify-center text-red-600 mx-auto mb-6">
                            <svg className="w-8 h-8" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17.657 16.657L13.414 20.9a1.998 1.998 0 01-2.827 0l-4.244-4.243a8 8 0 1111.314 0z" />
                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 11a3 3 0 11-6 0 3 3 0 016 0z" />
                            </svg>
                        </div>
                        <h2 className="text-2xl font-bold mb-2 tracking-widest text-red-600">PAYLOAD BURNED</h2>
                        <p className="text-gray-600 text-sm mb-8">
                            This message has either expired or was already read and permanently destroyed.
                        </p>
                        <Link href="/" className="inline-block py-3 px-8 bg-red-600/10 hover:bg-red-600/20 text-red-600 rounded-lg font-mono text-sm tracking-widest transition-colors border border-red-500/20">
                            RETURN TO SECURE TERMINAL
                        </Link>
                    </div>
                )}

                {status === "error" && (
                    <div className="glass-panel p-10 rounded-2xl text-center border-t-4 border-orange-500">
                        <h2 className="text-xl font-bold text-orange-600 mb-4 tracking-widest">DECRYPTION FAILED</h2>
                        <p className="text-gray-600 text-sm mb-6 bg-white/50 p-4 rounded font-mono border border-black/5">
                            {errorMessage}
                        </p>
                        <Link href="/" className="inline-block py-3 px-8 bg-slate-100 hover:bg-slate-200 text-slate-800 rounded-lg font-mono text-sm tracking-widest transition-colors border border-black/10">
                            RETURN
                        </Link>
                    </div>
                )}
            </div>
        </main>
    );
}
