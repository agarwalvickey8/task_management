import dbConnect from '@/lib/dbConnect';
import Task from '@/models/Task';
import Employee from '@/models/Employee';
import { NextRequest, NextResponse } from 'next/server';
import { getUserIdFromToken } from '@/lib/authHelper'; 

export async function POST(req: NextRequest) {
    await dbConnect();
    const userData = await getUserIdFromToken(req);
    if (!userData || !userData.isAdmin) {
        return NextResponse.json({ message: 'Access Denied: Admin only.' }, { status: 403 });
    }
    try {
        const { title, description, dueDate, priority, assignedTo } = await req.json();
        if (!title || !dueDate || !assignedTo) {
            return NextResponse.json({ message: 'Title, due date, and assigned user are required.' }, { status: 400 });
        }
        const newTask = new Task({
            title,
            description: description || '',
            dueDate: new Date(dueDate),
            priority: priority || 'Medium',
            status: 'To Do',
            assignedTo,
        });
        await newTask.save();
        return NextResponse.json(newTask, { status: 201 });

    } catch (error: any) {
        console.error('Task creation error:', error);
        return NextResponse.json({ message: error.message || 'Server error' }, { status: 500 });
    }
}

export async function GET(req: NextRequest) {
    await dbConnect();
    const userData = await getUserIdFromToken(req);
    if (!userData) {
        return NextResponse.json({ message: 'Authentication required' }, { status: 401 });
    }
    try {
        let query;
        if (userData.isAdmin) {
            query = Task.find({})
                .sort({ dueDate: 1 })
                .populate({
                    path: 'assignedTo',
                    select: 'name'
                });
        } else {
            query = Task.find({ assignedTo: userData.userId }).sort({ dueDate: 1 });
        }
        const tasks = await query.exec();
        const responseTasks = tasks.map(task => {
            const taskObj = task.toObject();
            if (taskObj.assignedTo && typeof taskObj.assignedTo === 'object' && taskObj.assignedTo.name) {
                return {
                    ...taskObj,
                    assignedToName: taskObj.assignedTo.name,
                    assignedTo: taskObj.assignedTo._id.toString(), 
                };
            }
            return taskObj;
        });
        return NextResponse.json(responseTasks, { status: 200 });
    } catch (error: any) {
        console.error('Fetch tasks error:', error);
        return NextResponse.json({ message: error.message || 'Server error' }, { status: 500 });
    }
}
