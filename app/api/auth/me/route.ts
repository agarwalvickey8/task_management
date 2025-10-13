import { NextRequest, NextResponse } from 'next/server';
import { getUserIdFromToken } from '@/lib/authHelper'; 

export async function GET(req: NextRequest) {
    const userData = await getUserIdFromToken(req); 
    if (!userData) {
        return NextResponse.json({ message: 'Not authenticated' }, { status: 401 });
    }
    return NextResponse.json(userData, { status: 200 }); 
}