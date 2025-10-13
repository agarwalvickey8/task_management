import dbConnect from '@/lib/dbConnect';
import Employee from '@/models/Employee';
import { NextRequest, NextResponse } from 'next/server';
import bcrypt from 'bcryptjs';

export async function POST(req: NextRequest) {
    await dbConnect();
    try {
        const { username, password, isAdmin } = await req.json();
        const existingEmployee = await Employee.findOne({ username });
        if (existingEmployee) {
            return NextResponse.json({ message: 'Username already exists' }, { status: 400 });
        }
        const salt = await bcrypt.genSalt(10);
        const hashedPassword = await bcrypt.hash(password, salt);
        const newEmployee = new Employee({
            username,
            password: hashedPassword,
            isAdmin: isAdmin || false,
        });
        await newEmployee.save();
        return NextResponse.json({ message: 'User created successfully' }, { status: 201 });
    } catch (error: any) {
        return NextResponse.json({ message: error.message }, { status: 500 });
    }
}