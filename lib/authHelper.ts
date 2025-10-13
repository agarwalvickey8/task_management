import { NextRequest } from 'next/server';
import * as jose from 'jose'; 

interface JWTPayload {
    userId: string;
    isAdmin: boolean;
    iat: number;
    exp: number;
}

const JWT_SECRET = new TextEncoder().encode(process.env.JWT_SECRET); 

export const getUserIdFromToken = async (req: NextRequest): Promise<{ userId: string, isAdmin: boolean } | null> => {
    const token = req.cookies.get('token')?.value; 
    if (!token) {
        return null;
    }
    try {
        const { payload } = await jose.jwtVerify(token, JWT_SECRET);
        const typedPayload = payload as unknown as JWTPayload;
        return {
            userId: typedPayload.userId,
            isAdmin: typedPayload.isAdmin,
        };
    } catch (error) {
        console.error("JWT Verification failed:", error); 
        return null;
    }
};