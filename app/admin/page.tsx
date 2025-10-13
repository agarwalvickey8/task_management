'use client'; 

import { 
    Box, 
    Heading, 
    Center, 
    VStack, 
    Button, 
    SimpleGrid,
    IconButton,
    useDisclosure,
    Modal, 
    ModalOverlay, 
    ModalContent, 
    ModalHeader, 
    ModalCloseButton, 
    ModalBody, 
    Icon,
    Spinner,
    useToast
} from '@chakra-ui/react';
import { BsClipboard2Check, BsPersonAdd } from 'react-icons/bs'; 
import { IoMdLogOut } from 'react-icons/io';
import { useRouter } from "next/navigation";
import CreateTaskForm from '@/components/admin/CreateTaskForm';
import CreateUserForm from '@/components/admin/CreateUserForm';
import TaskList from '@/components/TaskList';
import { useQuery } from '@tanstack/react-query';

interface FormModalProps {
    isOpen: boolean;
    onClose: () => void;
    title: string;
    children: React.ReactNode;
}

const FormModal: React.FC<FormModalProps> = ({ isOpen, onClose, title, children }) => {
    return (
        <Modal 
            isOpen={isOpen} 
            onClose={onClose} 
            isCentered 
            motionPreset='slideInBottom'
            size="2xl" 
        >
            <ModalOverlay 
                bg='blackAlpha.300' 
                backdropFilter='blur(10px)' 
            />
            <ModalContent>
                <ModalHeader>{title}</ModalHeader>
                <ModalCloseButton />
                <ModalBody pb={6}>
                    {children}
                </ModalBody>
            </ModalContent>
        </Modal>
    );
};

export default function AdminDashboard() {
    const { isOpen: isTaskOpen, onOpen: onTaskOpen, onClose: onTaskClose } = useDisclosure();
    const { isOpen: isUserOpen, onOpen: onUserOpen, onClose: onUserClose } = useDisclosure();
    const router = useRouter();
    const toast = useToast();
    const { 
        data: userData, 
        isLoading: isAuthLoading  } = useQuery({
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
            const data = await res.json();
            if (!data.isAdmin) {
                toast({
                    title: 'Unauthorized Access',
                    description: 'You must be an administrator to view this page.',
                    status: 'warning',
                    duration: 5000,
                    isClosable: true,
                });
                router.push(data.userId ? '/employee' : '/');
                throw new Error('User is not an Admin');
            }
            return data;
        },
        staleTime: 5 * 60 * 1000,
        retry: false,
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
                <Heading size="md" ml={4}>Verifying Admin session...</Heading>
            </Center>
        );
    }
    
    if (!userData?.isAdmin) {
        return null;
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
                    leftIcon={<Icon as={IoMdLogOut} w={5} h={5} />}
                    size="sm"
                >
                    Logout
                </Button>
            </Box>
            
            <Center><Heading mb={8}>Admin Panel</Heading></Center>
            
            <VStack spacing={8} align="stretch" mb="150px"> 
                <TaskList isAdmin={true} /> 
            </VStack>
            
            <Box
                position="fixed"
                bottom="20px"
                right="20px"
                zIndex="popover"
                display="flex"
                flexDirection="column"
                alignItems="flex-end"
                gap={4}
            >
                <VStack spacing={1}>
                    <IconButton 
                        onClick={onUserOpen}
                        aria-label="Create New User"
                        icon={<BsPersonAdd size={28} />}
                        size="lg"
                        isRound={true} 
                        colorScheme="blue"
                        p={6}
                        boxShadow="dark-lg"
                    />
                    <Button variant="link" size="sm" onClick={onUserOpen}>New User</Button>
                </VStack>
                
                <VStack spacing={1}>
                    <IconButton 
                        onClick={onTaskOpen}
                        aria-label="Create New Task"
                        icon={<BsClipboard2Check size={28} />} 
                        size="lg"
                        isRound={true} 
                        colorScheme="teal"
                        p={6} 
                        boxShadow="dark-lg"
                    />
                    <Button variant="link" size="sm" onClick={onTaskOpen}>New Task</Button>
                </VStack>
            </Box>
            
            <FormModal isOpen={isTaskOpen} onClose={onTaskClose} title="Create New Task">
                <CreateTaskForm onClose={onTaskClose} />
            </FormModal>

            <FormModal isOpen={isUserOpen} onClose={onUserClose} title="Create New User">
                <CreateUserForm onClose={onUserClose} />
            </FormModal>
        </Box>
    );
}