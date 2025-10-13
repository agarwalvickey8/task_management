import mongoose, { Schema, Document, models, Model } from 'mongoose';

export interface IEmployee extends Document {
    name: string;
    username: string;
    password?: string;
    isAdmin: boolean;
}

const EmployeeSchema: Schema = new Schema({
        name: {
        type: String,
        required: [true, 'Please provide a name.'],
    },
    username: {
        type: String,
        required: [true, 'Please provide a username.'],
        unique: true,
    },
    password: {
        type: String,
        required: [true, 'Please provide a password.'],
        select: false,
    },
    isAdmin: {
        type: Boolean,
        default: false,
    },
}, { collection: 'employees' });

const Employee: Model<IEmployee> = models.Employee || mongoose.model<IEmployee>('Employee', EmployeeSchema);

export default Employee;