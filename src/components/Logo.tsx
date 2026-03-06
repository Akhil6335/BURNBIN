"use client";

import { useSettings } from "./SettingsProvider";
import Image from "next/image";

interface LogoProps {
    className?: string; // Optional custom classes for the wrapper or text
}

export default function Logo({ className = "" }: LogoProps) {
    const { settings } = useSettings();

    return (
        <div className={`flex items-center justify-center gap-1.5 ${className}`}>
            {settings.logoImageBase64 ? (
                <img
                    src={settings.logoImageBase64}
                    alt={settings.siteName}
                    className="h-10 sm:h-12 w-auto object-contain"
                />
            ) : (
                <svg className="w-8 h-8 text-purple-400" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.5} d="M12 15v2m-6 4h12a2 2 0 002-2v-6a2 2 0 00-2-2H6a2 2 0 00-2 2v6a2 2 0 002 2zm10-10V7a4 4 0 00-8 0v4h8z" />
                </svg>
            )}
            <span className="text-2xl font-extrabold tracking-tight bg-gradient-to-r from-purple-400 to-cyan-400 bg-clip-text text-transparent ml-[2px]">
                {settings.siteName}
            </span>
        </div>
    );
}
