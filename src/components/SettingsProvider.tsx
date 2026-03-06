"use client";

import React, { createContext, useContext, useEffect, useState } from "react";
import { SiteSettings } from "@/lib/settingsStore";

type SettingsContextType = {
    settings: SiteSettings;
    refreshSettings: () => Promise<void>;
};

const SettingsContext = createContext<SettingsContextType | null>(null);

export function SettingsProvider({
    children,
    initialSettings,
}: {
    children: React.ReactNode;
    initialSettings: SiteSettings;
}) {
    const [settings, setSettings] = useState<SiteSettings>(initialSettings);

    const refreshSettings = async () => {
        try {
            const res = await fetch("/api/settings");
            if (res.ok) {
                const data = await res.json();
                setSettings(data);
            }
        } catch (e) {
            console.error("Failed to refresh settings:", e);
        }
    };

    return (
        <SettingsContext.Provider value={{ settings, refreshSettings }}>
            {children}
        </SettingsContext.Provider>
    );
}

export function useSettings() {
    const context = useContext(SettingsContext);
    if (!context) {
        throw new Error("useSettings must be used within a SettingsProvider");
    }
    return context;
}
