/**
 * blogStore.ts
 * A simple in-memory key-value store to hold blog posts.
 * In production, this should be replaced with a real database like PostgreSQL or MongoDB.
 */

export interface BlogPost {
    id: string;
    slug: string;
    title: string;
    category: string;
    summary: string;
    content: string; // Markdown or HTML content
    publishedAt: number;
    readTime: string;
    isCorePage?: boolean;
}

// Attach to global object to survive Next.js HMR during development
const globalForStore = globalThis as unknown as {
    blogStore: Map<string, BlogPost>;
    blogStoreInited: boolean;
};

export const blogStore = globalForStore.blogStore || new Map<string, BlogPost>();

if (process.env.NODE_ENV !== 'production') {
    globalForStore.blogStore = blogStore;
}

// Seed the store with some initial data if empty and not initialized
if (!globalForStore.blogStoreInited) {
    globalForStore.blogStoreInited = true;
    if (blogStore.size === 0) {
        const initialPosts: BlogPost[] = [
            {
                id: "post-1",
                slug: "how-our-client-side-encryption-works",
                title: "How Our Client-Side Encryption Works",
                category: "SECURITY • UPDATES",
                summary: "A detailed technical breakdown of how we use the WebCrypto API to ensure your data is encrypted before it ever leaves your browser.",
                content: `At BURNBIN, we believe in true privacy. When you type a message and click "Encrypt & Generate Link", the magic happens entirely within your browser. 
        
We use the WebCrypto API to generate a strong AES-GCM 256-bit key locally. The plaintext is encrypted instantly, and only the scrambled ciphertext is sent to our servers.

The decryption key is embedded directly into the URL hash fragment \`#key\`. Because browsers explicitly do not send hash fragments to servers, our backend never sees your key. We couldn't read your secrets even if we wanted to.`,
                publishedAt: Date.now() - 86400000 * 2, // 2 days ago
                readTime: "5 min read"
            },
            {
                id: "post-2",
                slug: "the-architecture-of-burn-after-reading",
                title: "The Architecture of 'Burn After Reading'",
                category: "ENGINEERING • INFRASTRUCTURE",
                summary: "Explore the database mechanics and TTL (Time To Live) strategies we use to guarantee 100% data destruction upon expiry.",
                content: `Most databases are built to keep data forever. We built BURNBIN to forget.
        
When we designed our architecture, we knew that true privacy couldn't rely on trust—it had to rely on math. That's why we don't just delete your data; we ensure we can never read it in the first place. Every payload is encrypted in your browser before it ever hits the network.

Join our CTO as we dive into the open-source cryptographic primitives that make this possible.`,
                publishedAt: Date.now() - 86400000 * 5, // 5 days ago
                readTime: "8 min read"
            },
            {
                id: 'about',
                slug: 'about',
                title: 'About Our Company',
                category: 'CORE',
                summary: "We build privacy-first tools for the modern internet.",
                content: `### Our Mission\n\nAt BURNBIN, we believe that your data belongs to you. In an era where digital footprints are permanent and surveillance is ubiquitous, we provide a sanctuary for temporary, secure communication. Our mission is to democratize encryption, making it accessible, seamless, and absolutely reliable for everyone.\n\n### Bank-Grade Security\n\nEvery message and file shared through BURNBIN is encrypted directly in your browser. Our servers never see your raw data—only the encrypted ciphertext. Once the self-destruct timer hits zero, the data is algorithmically shredded and wiped from our temporary datastores forever. No backups. No logs. No traces.`,
                publishedAt: Date.now(),
                readTime: "2 min read",
                isCorePage: true
            },
            {
                id: 'privacy',
                slug: 'privacy',
                title: 'Privacy Policy',
                category: 'CORE',
                summary: "Last updated: March 3, 2026",
                content: `### 1. Our Core Principle: Zero Knowledge\nAt BURNBIN, we operate on a strict "Zero Knowledge" architecture. This means we do not know, cannot see, and cannot access the contents of the messages or files you share. Everything is encrypted directly in your browser using standard cryptography before it ever reaches our servers.\n\n### 2. What Information We Collect\nBecause we focus on extreme privacy, we collect almost nothing.\n- **Encrypted Payload:** We temporarily store the encrypted ciphertext of your message/file.\n- **Expiration Timers:** We store the requested time-to-live to know when to delete the data.\n\nWe do **not** log IP addresses, browser user agents, or any personally identifiable metadata associated with anonymous shares.\n\n### 3. Data Retention & Destruction\nOur system is explicitly designed to forget. Once the self-destruct timer expires, your encrypted payload is completely eradicated from our fast-memory datastores. We do not maintain backups, historical logs, or archives of expired shares. Once it burns, it is gone forever.\n\n### 4. Third-Party Sharing\nWe do not sell, rent, or voluntarily share any information with third parties. Since we cannot decrypt the files or messages stored on our servers, we could not provide plaintext data to anyone even if we were legally compelled to do so.`,
                publishedAt: Date.now(),
                readTime: "3 min read",
                isCorePage: true
            },
            {
                id: 'terms',
                slug: 'terms',
                title: 'Terms of Service',
                category: 'CORE',
                summary: "Last updated: March 3, 2026",
                content: `### 1. Acceptance of Terms\nBy accessing or using BURNBIN ("Service"), you agree to be bound by these Terms of Service. If you disagree with any part of the terms, you may not access the Service.\n\n### 2. Description of Service\nBURNBIN provides a platform for end-to-end encrypted messaging and file sharing. We facilitate the secure transfer of temporary payloads that are designed to be automatically and permanently deleted after a set duration.\n\n### 3. Acceptable Use\nYou agree not to use BURNBIN to distribute illegal materials, malware, or engage in activities that violate the laws of your jurisdiction. While we cannot read the contents of your shares, we reserve the right to block access or terminate service if we determine that the platform is being abused.\n\n### 4. Disclaimers and Limitations of Liability\nThe Service is provided on an "AS IS" and "AS AVAILABLE" basis. BURNBIN makes no warranties, expressed or implied, regarding the reliability or availability of the Service. Under no circumstances shall BURNBIN be liable for any direct, indirect, incidental, or consequential damages resulting from the use or inability to use the Service, including the loss or premature deletion of shared data.\n\n### 5. Changes to Terms\nWe reserve the right to modify or replace these Terms at any time. We will try to provide noticeable changes on the site prior to new terms taking effect.`,
                publishedAt: Date.now(),
                readTime: "3 min read",
                isCorePage: true
            }
        ];

        initialPosts.forEach(post => blogStore.set(post.id, post));
    }
}
