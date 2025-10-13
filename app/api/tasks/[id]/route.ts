import dbConnect from '@/lib/dbConnect';
import Task from '@/models/Task';
import { NextRequest, NextResponse } from 'next/server';
import { getUserIdFromToken } from '@/lib/authHelper'; 

export async function PATCH(
  req: NextRequest,
  { params }: { params: { id: string } }
) {
    await dbConnect();
    const userData = await getUserIdFromToken(req);
    if (!userData) {
        return NextResponse.json({ message: 'Authentication required' }, { status: 401 });
    }
    try {
        const { status } = await req.json();
        const { id: taskId } = await params;
        const validStatuses = ['To Do', 'In Progress', 'Done'];
        if (!status || !validStatuses.includes(status)) {
            return NextResponse.json(
                { message: 'Invalid status provided.' },
                { status: 400 }
            );
        }
        const existingTask = await Task.findById(taskId);

        if (!existingTask) {
            return NextResponse.json({ message: 'Task not found.' }, { status: 404 });
        }
        const isAssignedUser = existingTask.assignedTo.toString() === userData.userId;
        if (!userData.isAdmin && !isAssignedUser) {
            return NextResponse.json(
                { message: 'Access Denied: You are not authorized to update this task.' },
                { status: 403 }
            );
        }
        const updatedTask = await Task.findByIdAndUpdate(
            taskId,
            { status },
            { new: true, runValidators: true }
        );
        return NextResponse.json(updatedTask, { status: 200 });
    } catch (error: any) {
        console.error('Task update error:', error);
        return NextResponse.json(
            { message: error.message || 'Server error' },
            { status: 500 }
        );
    }
}