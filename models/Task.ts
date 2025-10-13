import mongoose, { Schema, Document, models } from 'mongoose';

export interface ITask extends Document {
    title: string;
    description: string;
    dueDate: Date;
    priority: 'Low' | 'Medium' | 'High';
    status: 'To Do' | 'In Progress' | 'Done';
    assignedTo?: Schema.Types.ObjectId;
}

const TaskSchema: Schema = new Schema({
    title: {
        type: String,
        required: [true, 'Please provide a title for the task.'],
    },
    description: {
        type: String,
        required: true,
    },
    dueDate: {
        type: Date,
        required: true,
    },
    priority: {
        type: String,
        enum: ['Low', 'Medium', 'High'],
        default: 'Medium',
    },
    status: {
        type: String,
        enum: ['To Do', 'In Progress', 'Done'],
        default: 'To Do',
    },
    assignedTo: {
        type: Schema.Types.ObjectId,
        ref: 'Employee',
        required: true,
    },
}, { timestamps: true, collection: 'todos' });

const Task = models.Task || mongoose.model<ITask>('Task', TaskSchema);

export default Task;