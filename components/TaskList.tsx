'use client';
import { 
    Box, 
    Heading, 
    Table, 
    Thead, 
    Tbody, 
    Tr, 
    Th, 
    Td, 
    Tag,
    Select,
    useToast,
    TagLabel,
    Center,
    Text,
    Tooltip
} from '@chakra-ui/react';
import { CheckIcon, WarningIcon } from '@chakra-ui/icons';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';

interface Task {
    _id: string;
    title: string;
    description: string;
    dueDate: string;
    priority: 'Low' | 'Medium' | 'High';
    status: 'To Do' | 'In Progress' | 'Done';
    assignedTo: string;
    assignedToName: string;
}

interface TaskListProps {
    isAdmin: boolean;
}

const getStatusColor = (status: Task['status']) => {
    switch (status) {
        case 'Done': return 'green';
        case 'In Progress': return 'blue';
        case 'To Do': return 'red';
        default: return 'gray';
    }
};

const TaskList: React.FC<TaskListProps> = ({ isAdmin }) => { 
    const toast = useToast();
    const queryClient = useQueryClient();

    const { 
        data: tasks = [],
        isLoading, 
        isError, 
        error 
    } = useQuery<Task[]>({
        queryKey: ['tasks', isAdmin ? 'admin' : 'employee'], 
        queryFn: async () => {
            const url = '/api/tasks';
            const res = await fetch(url);
            const data = await res.json();
            if (!res.ok) {
                throw new Error(data.message || 'Failed to fetch tasks');
            }
            return data; 
        },
        staleTime: 60000,
    });

    const updateStatusMutation = useMutation({
        mutationFn: async ({ taskId, newStatus }: { taskId: string, newStatus: Task['status'] }) => {
            const res = await fetch(`/api/tasks/${taskId}`, {
                method: 'PATCH',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ status: newStatus }),
            });
            if (!res.ok) {
                const errorResult = await res.json();
                throw new Error(errorResult.message || 'Failed to update status');
            }
            return res.json();
        },
        onSuccess: () => {
            queryClient.invalidateQueries({ queryKey: ['tasks'] }); 
            toast({
                title: 'Status Updated.',
                status: 'info',
                duration: 3000,
                isClosable: true,
            });
        },
        onError: (err: Error) => {
            toast({
                title: 'Update Failed.',
                description: err.message,
                status: 'error',
                duration: 5000,
                isClosable: true,
            });
        },
    });

    const handleStatusUpdate = (taskId: string, newStatus: Task['status']) => {
        updateStatusMutation.mutate({ taskId, newStatus });
    };

    if (isLoading) {
        return <Box p={4}>Loading tasks...</Box>;
    }
    
    if (isError) {
        return (
            <Box p={4} borderWidth={1} borderRadius="lg" bg="red.50" color="red.700">
                <WarningIcon mr={2} /> Error fetching tasks: {error.message}
            </Box>
        );
    }
    const adminHeaders = ["Agent", "Title", "Description", "Due Date", "Priority", "Status"];
    const employeeHeaders = ["Title", "Description", "Priority", "Due Date", "Status", "Action"];
    
    return (
        <Box p={4} borderWidth={1} borderRadius="lg" bg="white" overflowX="auto">
            <Heading size="md" mb={4}>
                {isAdmin ? "All System Tasks" : "Your Assigned Tasks"}
            </Heading>
            
            {tasks.length === 0 ? (
                <Center py={10} color="gray.500">No tasks found.</Center>
            ) : (
                <Table variant="simple" size="sm" minWidth="100%"> 
                    <Thead>
                        <Tr>
                            {isAdmin ? 
                                adminHeaders.map(header => <Th key={header}>{header}</Th>) :
                                employeeHeaders.map(header => <Th key={header}>{header}</Th>)
                            }
                        </Tr>
                    </Thead>
                    <Tbody>
                        {tasks.map((task) => (
                            <Tr key={task._id}>
                                {isAdmin && (
                                    <>
                                        <Td fontWeight="semibold">{task.assignedToName || task.assignedTo}</Td>
                                        <Td fontWeight="medium">{task.title}</Td>
                                        <Td maxW="250px"> 
                                            <Tooltip label={task.description} placement="top" hasArrow>
                                                <Text 
                                                    maxHeight="60px" 
                                                    overflowY="hidden" 
                                                    textOverflow="ellipsis"
                                                    whiteSpace="pre-wrap"
                                                    cursor="pointer"
                                                    _hover={{ color: 'teal.500' }}
                                                >
                                                    {task.description}
                                                </Text>
                                            </Tooltip>
                                        </Td>
                                        <Td>{new Date(task.dueDate).toLocaleDateString()}</Td>
                                        <Td>{task.priority}</Td>
                                        <Td>
                                            <Tag size="sm" colorScheme={getStatusColor(task.status)}>
                                                {task.status}
                                            </Tag>
                                        </Td>
                                    </>
                                )}
                                
                                {!isAdmin && (
                                    <>
                                        <Td fontWeight="medium">{task.title}</Td>
                                        <Td maxW="250px"> 
                                            <Tooltip label={task.description} placement="top" hasArrow>
                                                <Text 
                                                    maxHeight="60px" 
                                                    overflowY="hidden" 
                                                    textOverflow="ellipsis"
                                                    whiteSpace="pre-wrap"
                                                    cursor="pointer"
                                                    _hover={{ color: 'teal.500' }}
                                                >
                                                    {task.description}
                                                </Text>
                                            </Tooltip>
                                        </Td>
                                        <Td>{task.priority}</Td> 
                                        <Td>{new Date(task.dueDate).toLocaleDateString()}</Td> 
                                        <Td>
                                            <Tag size="sm" colorScheme={getStatusColor(task.status)}>
                                                {task.status}
                                            </Tag>
                                        </Td>
                                        <Td>
                                            {task.status !== 'Done' ? (
                                                <Select 
                                                    size="sm"
                                                    value={task.status}
                                                    isDisabled={updateStatusMutation.isPending} 
                                                    onChange={(e) => handleStatusUpdate(task._id, e.target.value as Task['status'])}
                                                >
                                                    <option value="To Do">To Do</option>
                                                    <option value="In Progress">In Progress</option>
                                                    <option value="Done">Done</option>
                                                </Select>
                                            ) : (
                                                <Tag size="md" colorScheme="green" variant="subtle">
                                                    <CheckIcon mr={1} /> 
                                                    <TagLabel>Completed</TagLabel>
                                                </Tag>
                                            )}
                                        </Td>
                                    </>
                                )}
                            </Tr>
                        ))}
                    </Tbody>
                </Table>
            )}
        </Box>
    );
};
export default TaskList;