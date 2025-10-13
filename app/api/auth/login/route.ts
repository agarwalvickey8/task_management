import dbConnect from '@/lib/dbConnect';
import Employee from '@/models/Employee';
import { NextRequest, NextResponse } from 'next/server';
import bcrypt from 'bcryptjs';
import * as jose from 'jose';
import { serialize } from 'cookie'; 

const JWT_SECRET = new TextEncoder().encode(process.env.JWT_SECRET); 
const COOKIE_NAME = 'token';

export async function POST(req: NextRequest) {
    await dbConnect();
    try {
        const { username, password } = await req.json();

        if (!username || !password) {
            return NextResponse.json({ message: 'Username and password are required' }, { status: 400 });
        }
        const employee = await Employee.findOne({ username }).select('+password').lean();

        if (!employee) {
            return NextResponse.json({ message: 'Invalid username or password' }, { status: 401 });
        }
        const isPasswordMatch = await bcrypt.compare(password, employee.password);

        if (!isPasswordMatch) {
            return NextResponse.json({ message: 'Invalid username or password' }, { status: 401 });
        }
        const token = await new jose.SignJWT({
            userId: employee._id.toString(),
            isAdmin: employee.isAdmin
        })
        .setProtectedHeader({ alg: 'HS256' })
        .setIssuedAt()
        .setExpirationTime('1d')
        .sign(JWT_SECRET);
        const maxAge = 60 * 60 * 24;
        const cookie = serialize(COOKIE_NAME, token, {
            httpOnly: true, 
            secure: process.env.NODE_ENV === 'production', 
            path: '/', 
            maxAge: maxAge, 
            sameSite: 'strict' as const,
        });
        const response = NextResponse.json({
            message: 'Login successful!',
            success: true,
            user: {
                _id: employee._id.toString(),
                username: employee.username,
                isAdmin: employee.isAdmin
            }
        }, { status: 200 });
        response.headers.set('Set-Cookie', cookie);
        return response;

    } catch (error: any) {
        console.error('Login error:', error);
        return NextResponse.json({ message: 'Server error during login: ' + error.message }, { status: 500 });
    }
}