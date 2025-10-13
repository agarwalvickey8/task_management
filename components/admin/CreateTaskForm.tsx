'use client';
import { useForm, SubmitHandler } from 'react-hook-form';
import { 
    Box, 
    Button, 
    FormControl, 
    FormLabel, 
    Input, 
    Select, 
    Stack, 
    Heading, 
    Textarea, 
    useToast 
} from "@chakra-ui/react";
import { useMutation, useQueryClient, useQuery } from '@tanstack/react-query';

interface User {
    _id: string;
    username: string;
}

type TaskFormInputs = {
    title: string;
    description: string;
    dueDate: string;
    priority: 'Low' | 'Medium' | 'High';
    assignedTo: string;
};

interface CreateTaskFormProps {
    onClose: () => void;
}

const getTodayDateString = () => {
    const today = new Date();
    const year = today.getFullYear();
    const month = String(today.getMonth() + 1).padStart(2, '0'); 
    const day = String(today.getDate()).padStart(2, '0'); 
    return `${year}-${month}-${day}`;
};

const CreateTaskForm: React.FC<CreateTaskFormProps> = ({ onClose }) => {
    const { register, handleSubmit, reset } = useForm<TaskFormInputs>();
    const toast = useToast();
    const queryClient = useQueryClient();
    const { data: users, isLoading: usersLoading } = useQuery<User[]>({ 
        queryKey: ['users'],
        queryFn: async () => {
            const res = await fetch('/api/users');
            if (!res.ok) {
                throw new Error('Failed to fetch users');
            }
            return res.json();
        },
        staleTime: Infinity,
    });
    const createTaskMutation = useMutation({
        mutationFn: async (data: TaskFormInputs) => {
            const res = await fetch('/api/tasks', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify(data),
            });
            const result = await res.json();
            if (!res.ok) throw new Error(result.message || 'Failed to create task.');
            return result;
        },
        onSuccess: (data, variables) => {
            queryClient.invalidateQueries({ queryKey: ['tasks'] }); 
            toast({
                title: 'Task Created.',
                description: `Task "${variables.title}" has been successfully assigned.`,
                status: 'success',
                duration: 3000,
                isClosable: true,
            });
            reset();
            onClose();
        },
        onError: (error: Error) => {
            toast({
                title: 'Creation Failed.',
                description: error.message,
                status: 'error',
                duration: 5000,
                isClosable: true,
            });
        },
    });

    const onSubmit: SubmitHandler<TaskFormInputs> = (data) => {
        createTaskMutation.mutate(data);
    };

    const isSubmitting = createTaskMutation.isPending || usersLoading;
    const todayString = getTodayDateString(); 
    return (
        <Box p={4} borderWidth={1} borderRadius="lg" bg="white">
            <Heading size="md" mb={4}>Create New Task</Heading>
            <form onSubmit={handleSubmit(onSubmit)}>
                <Stack spacing={3}>
                    <FormControl isRequired>
                        <FormLabel>Title</FormLabel>
                        <Input placeholder="Task title" {...register("title")} isDisabled={isSubmitting} />
                    </FormControl>
                    <FormControl>
                        <FormLabel>Description</FormLabel>
                        <Textarea placeholder="Task details" {...register("description")} isDisabled={isSubmitting} />
                    </FormControl>
                    <FormControl isRequired>
                        <FormLabel>Due Date</FormLabel>
                        <Input type="date" min={todayString} {...register("dueDate")} isDisabled={isSubmitting} />
                    </FormControl>
                    <FormControl>
                        <FormLabel>Priority</FormLabel>
                        <Select defaultValue="Medium" {...register("priority")} isDisabled={isSubmitting}>
                            <option value="High">High</option>
                            <option value="Medium">Medium</option>
                            <option value="Low">Low</option>
                        </Select>
                    </FormControl>
                    <FormControl isRequired>
                        <FormLabel>Assign To</FormLabel>
                        <Select 
                            placeholder={usersLoading ? "Loading users..." : "Select user"} 
                            {...register("assignedTo")} 
                            isDisabled={isSubmitting}
                        >
                            {users?.map((user) => (
                                <option key={user._id} value={user._id}>
                                    {user.username}
                                </option>
                            ))}
                        </Select>
                    </FormControl>
                    <Button 
                        type="submit" 
                        colorScheme="teal" 
                        isLoading={isSubmitting}
                        isDisabled={isSubmitting}
                    >
                        Create Task
                    </Button>
                </Stack>
            </form>
        </Box>
    );
};

export default CreateTaskForm;