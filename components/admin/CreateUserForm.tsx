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
    useToast 
} from "@chakra-ui/react";
import { useMutation, useQueryClient } from '@tanstack/react-query';

type UserFormInputs = {
    name: string;
    username: string;
    password: string;
    role: 'Admin' | 'Agent';
};

interface CreateUserFormProps {
    onClose: () => void;
}

const CreateUserForm: React.FC<CreateUserFormProps> = ({ onClose }) => {
    const { register, handleSubmit, reset } = useForm<UserFormInputs>();
    const toast = useToast();
    const queryClient = useQueryClient();
    const createUserMutation = useMutation({
        mutationFn: async (data: UserFormInputs) => {
            const isAdmin = data.role === 'Admin';
            const res = await fetch('/api/users', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({
                    name: data.name,
                    username: data.username,
                    password: data.password,
                    isAdmin: isAdmin,
                }),
            });
            const result = await res.json();
            if (!res.ok) throw new Error(result.message || 'Failed to create user.');
            return result;
        },
        onSuccess: (data, variables) => {
            queryClient.invalidateQueries({ queryKey: ['users'] }); 

            toast({
                title: 'User Created.',
                description: `${variables.name} created successfully as an ${variables.role}.`,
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

    const onSubmit: SubmitHandler<UserFormInputs> = (data) => {
        createUserMutation.mutate(data);
    };

    return (
        <Box p={4} borderWidth={1} borderRadius="lg" bg="white">
            <Heading size="md" mb={4}>Create New User</Heading>
            <form onSubmit={handleSubmit(onSubmit)}>
                <Stack spacing={3}>
                    <FormControl isRequired>
                        <FormLabel>Full Name</FormLabel>
                        <Input placeholder="Enter full name" {...register("name")} isDisabled={createUserMutation.isPending} />
                    </FormControl>
                    <FormControl isRequired>
                        <FormLabel>Username</FormLabel>
                        <Input placeholder="Enter username" {...register("username")} isDisabled={createUserMutation.isPending} />
                    </FormControl>
                    <FormControl isRequired>
                        <FormLabel>Password</FormLabel>
                        <Input type="password" placeholder="Enter password" {...register("password")} isDisabled={createUserMutation.isPending} />
                    </FormControl>
                    <FormControl isRequired>
                        <FormLabel>Role</FormLabel>
                        <Select defaultValue="Agent" {...register("role")} isDisabled={createUserMutation.isPending}>
                            <option value="Admin">Admin</option>
                            <option value="Agent">Agent (Employee)</option>
                        </Select>
                    </FormControl>
                    <Button 
                        type="submit" 
                        colorScheme="blue" 
                        isLoading={createUserMutation.isPending}
                        isDisabled={createUserMutation.isPending}
                    >
                        Create User
                    </Button>
                </Stack>
            </form>
        </Box>
    );
};

export default CreateUserForm;