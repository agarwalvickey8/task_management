'use client'; 

import { 
    Box, 
    Heading, 
    Center, 
    Button, 
    Icon,
    Spinner,
    useToast
} from '@chakra-ui/react';
import { IoIosLogOut } from 'react-icons/io';
import TaskList from '@/components/TaskList';
import { useRouter } from "next/navigation";
import { useQuery } from "@tanstack/react-query";

export default function EmployeeDashboard() {
    const router = useRouter();
    const toast = useToast();
    const { 
        data: userData, 
        isLoading: isAuthLoading
    } = useQuery({
        queryKey: ['currentUser'],
        queryFn: async () => {
            const res = await fetch('/api/auth/me');
            if (!res.ok) {
                if (res.status === 401) {
                    router.push('/');
                }
                const errorData = await res.json();
                throw new Error(errorData.message || 'Authentication failed.');
            }
            return res.json();
        },
        staleTime: 5 * 60 * 1000,
        onError: (error) => {
             toast({
                title: 'Session Error',
                description: error.message,
                status: 'error',
                duration: 5000,
                isClosable: true,
            });
        }
    });

    const handleLogout = async () => {
        try {
            await fetch('/api/auth/logout', { method: 'POST' });
        } catch (error) {
            console.error('Logout error:', error);
        } finally {
            router.push('/');
        }
    };

    if (isAuthLoading) {
        return (
            <Center h="100vh">
                <Spinner size="xl" color="teal.500" thickness="4px" />
                <Heading size="md" ml={4}>Securing session...</Heading>
            </Center>
        );
    }

    const loggedInUserId = userData?.userId;
    if (!loggedInUserId) {
        return <Center h="100vh">Authentication Required. Redirecting...</Center>;
    }

    return (
        <Box p={8}>
            <Box
                position="fixed"
                top="20px"
                right="20px"
                zIndex="sticky"
            >
                <Button 
                    colorScheme="red" 
                    onClick={handleLogout}
                    leftIcon={<Icon as={IoIosLogOut} w={5} h={5} />}
                    size="sm"
                >
                    Logout
                </Button>
            </Box>
            <Center>
                <Heading mb={8}>Agent Dashboard</Heading>
            </Center>
            <TaskList isAdmin={false} /> 
        </Box>
    );
}