'use client';

import {
    Button,
    Input,
    InputGroup,
    InputRightElement,
    FormControl,
    FormLabel,
    Stack,
    Center,
    Alert,
    AlertIcon,
    Box,
    Heading,
} from "@chakra-ui/react";
import React, { useState } from "react";
import { useForm } from "react-hook-form";
import { useRouter } from "next/navigation";

export const PasswordInput = React.forwardRef<HTMLInputElement, any>(
    (props, ref) => {
        const [show, setShow] = useState(false)
        const handleClick = () => setShow(!show)

        return (
            <InputGroup size="md">
                <Input
                    ref={ref}
                    pr="4.5rem"
                    type={show ? "text" : "password"}
                    placeholder="Enter password"
                    {...props}
                />
                <InputRightElement width="4.5rem">
                    <Button h="1.75rem" size="sm" onClick={handleClick}>
                        {show ? "Hide" : "Show"}
                    </Button>
                </InputRightElement>
            </InputGroup>
        )
    }
)
PasswordInput.displayName = "PasswordInput"

interface LoginForm {
    username: string;
    password: string;
}

interface LoginResponse {
    message: string;
    user: {
        _id: string;
        username: string;
        isAdmin: boolean;
    };
}

const Login = () => {
    const router = useRouter();
    const { register, handleSubmit } = useForm<LoginForm>();
    const [isLoading, setIsLoading] = useState(false);
    const [error, setError] = useState<string | null>(null);

    const onSubmit = async (data: LoginForm) => {
        setIsLoading(true);
        setError(null);

        try {
            const res = await fetch('/api/auth/login', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify(data),
            });
            
            const responseData: LoginResponse = await res.json();
            if (!res.ok) {
                const errorMessage = responseData.message || 'Something went wrong during login.';
                setError(errorMessage);
                return; 
            }
            
            console.log("Login successful!", responseData);
            if (responseData.user.isAdmin) {
                router.push("/admin");
            } else {
                router.push("/employee");
            }

        } catch (err: any) {
            console.error("Network or Unexpected Error:", err);
            setError('Login failed. Please check your network connection or server status.');
        } finally {
            setIsLoading(false);
        }
    };

    return (
        <Center height="100vh">
            <Box
                p={8}
                maxWidth="400px"
                borderWidth={1}
                borderRadius={8}
                boxShadow="lg"
            >
                <form onSubmit={handleSubmit(onSubmit)}>
                    <Stack spacing={4}>
                        <Center>
                            <Heading size="lg">Agent Login</Heading>
                        </Center>
                        
                        {error && (
                            <Alert status="error">
                                <AlertIcon />
                                {error}
                            </Alert>
                        )}
                        
                        <FormControl isRequired>
                            <FormLabel>Username</FormLabel>
                            <Input placeholder="username" {...register("username")} />
                        </FormControl>
                        
                        <FormControl isRequired>
                            <FormLabel>Password</FormLabel>
                            <PasswordInput placeholder="password" {...register("password")} />
                        </FormControl>
                        
                        <Button
                            type="submit"
                            colorScheme="teal"
                            width="full"
                            isLoading={isLoading}
                            loadingText="Logging in..."
                        >
                            Login
                        </Button>
                    </Stack>
                </form>
            </Box>
        </Center>
    );
}

export default Login;