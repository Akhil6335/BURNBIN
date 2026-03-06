/**
 * encryption.ts
 * Uses the native WebCrypto API to encrypt and decrypt strings or files.
 * Provides a strong AES-GCM 256-bit encryption layer.
 */

// Generate a random key for encryption (base64url encoded for short URLs)
// 16 random bytes → hashed to 256-bit inside importKey via SHA-256
export const generateKey = (): string => {
    const array = new Uint8Array(16);
    crypto.getRandomValues(array);
    let binary = '';
    array.forEach(byte => binary += String.fromCharCode(byte));
    return btoa(binary).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
};

// Convert string key into CryptoKey
const importKey = async (keyString: string): Promise<CryptoKey> => {
    const enc = new TextEncoder();

    // Hash the key using SHA-256 to ensure it's always exactly 256 bits
    const keyMaterial = await crypto.subtle.digest(
        "SHA-256",
        enc.encode(keyString)
    );

    return await crypto.subtle.importKey(
        "raw",
        keyMaterial,
        { name: "AES-GCM" },
        false,
        ["encrypt", "decrypt"]
    );
};

// Encrypt text using a string key
export const encryptText = async (text: string, keyString: string): Promise<{ ciphertext: string, iv: string }> => {
    const key = await importKey(keyString);
    const enc = new TextEncoder();
    const iv = crypto.getRandomValues(new Uint8Array(12));

    const encrypted = await crypto.subtle.encrypt(
        {
            name: "AES-GCM",
            iv: iv
        },
        key,
        enc.encode(text)
    );

    // Convert buffer to hex string
    const ciphertextStr = Array.from(new Uint8Array(encrypted))
        .map(b => b.toString(16).padStart(2, '0'))
        .join('');

    const ivStr = Array.from(iv)
        .map(b => b.toString(16).padStart(2, '0'))
        .join('');

    return { ciphertext: ciphertextStr, iv: ivStr };
};

// Decrypt text using a string key and IV
export const decryptText = async (ciphertextStr: string, keyString: string, ivStr: string): Promise<string> => {
    const key = await importKey(keyString);

    // Convert hex strings back to buffers
    const ciphertextBuffer = new Uint8Array(
        ciphertextStr.match(/.{1,2}/g)!.map(byte => parseInt(byte, 16))
    );

    const ivBuffer = new Uint8Array(
        ivStr.match(/.{1,2}/g)!.map(byte => parseInt(byte, 16))
    );

    const decrypted = await crypto.subtle.decrypt(
        {
            name: "AES-GCM",
            iv: ivBuffer
        },
        key,
        ciphertextBuffer
    );

    const dec = new TextDecoder();
    return dec.decode(decrypted);
};
