/**
 * settingsStore.ts
 * A simple in-memory key-value store to hold site configuration.
 */

export interface SiteSettings {
    siteName: string;
    logoImageBase64: string | null; // null means use text logo (siteName)
}

import { burnbinLogoBase64 } from "./burnbinLogoBase64";

// Attach to global object to survive Next.js HMR during development
const globalForSettings = globalThis as unknown as {
    siteSettings: SiteSettings;
};

// Initial default settings
const initialSettings: SiteSettings = {
    siteName: "BURNBIN",
    logoImageBase64: burnbinLogoBase64,
};

export const siteSettings = globalForSettings.siteSettings || { ...initialSettings };

if (process.env.NODE_ENV !== 'production') {
    globalForSettings.siteSettings = siteSettings;
}

export function getSettings(): SiteSettings {
    return siteSettings;
}

export function updateSettings(newSettings: Partial<SiteSettings>) {
    if (newSettings.siteName !== undefined) {
        siteSettings.siteName = newSettings.siteName;
    }
    if (newSettings.logoImageBase64 !== undefined) {
        siteSettings.logoImageBase64 = newSettings.logoImageBase64;
    }
}
