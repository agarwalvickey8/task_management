import dbConnect from '@/lib/dbConnect';
import Employee from '@/models/Employee';
import { NextRequest, NextResponse } from 'next/server';
import bcrypt from 'bcryptjs';
import { getUserIdFromToken } from '@/lib/authHelper'; 

export async function POST(req: NextRequest) {
    await dbConnect();
    const userData = await getUserIdFromToken(req);
    if (!userData || !userData.isAdmin) {
        return NextResponse.json({ message: 'Access Denied: Admin only.' }, { status: 403 });
    }
    try {
        const { name, username, password, isAdmin } = await req.json();
        if (!username || !password) {
            return NextResponse.json({ message: 'Username and password are required' }, { status: 400 });
        }
        const existingEmployee = await Employee.findOne({ username });
        if (existingEmployee) {
            return NextResponse.json({ message: 'Username already exists' }, { status: 400 });
        }
        const salt = await bcrypt.genSalt(10);
        const hashedPassword = await bcrypt.hash(password, salt);
        const newEmployee = new Employee({
            name,
            username,
            password: hashedPassword,
            isAdmin: isAdmin || false,
        });
        await newEmployee.save();
        return NextResponse.json({ 
            message: 'User created successfully',
            user: { name: newEmployee.name, isAdmin: newEmployee.isAdmin }
        }, { status: 201 });
    } catch (error: any) {
        console.error('User creation error:', error);
        return NextResponse.json({ message: error.message || 'Server error' }, { status: 500 });
    }
}

export async function GET(req: NextRequest) {
    await dbConnect();
    const userData = await getUserIdFromToken(req);
    if (!userData || !userData.isAdmin) {
        return NextResponse.json({ message: 'Access Denied: Admin only.' }, { status: 403 });
    }
    try {
        const agents = await Employee.find({isAdmin: { $ne: true }}).select('_id username isAdmin'); 
        return NextResponse.json(agents, { status: 200 });

    } catch (error: any) {
        console.error('Fetch users error:', error);
        return NextResponse.json({ message: error.message || 'Server error' }, { status: 500 });
    }
}