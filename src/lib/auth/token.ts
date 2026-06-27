import { randomBytes , createHash} from "crypto";

export function generateToken(): string{
    return randomBytes(20).toString("hex");
}

export function hashToken(rawToken: string): string{
    return createHash("sha256").update(rawToken).digest("hex");
}

export function generateExpiringToken(expiresInMinutes: number){
    const rawToken= generateToken();

    return {
        rawToken,
        tokenHash: hashToken(rawToken),
        expiresAt: new Date(Date.now() + expiresInMinutes * 60 *1000),
    };
}

export function generateSessionId():string{
    return randomBytes(32).toString("base64url");
}