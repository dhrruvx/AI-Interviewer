"use client";

import { useEffect, useRef, useState, useCallback } from 'react';
import Vapi from '@vapi-ai/web';

export interface VapiMessage {
    role: 'user' | 'assistant';
    content: string;
    timestamp: number;
}

export function useVapi() {
    const vapiRef = useRef<Vapi | null>(null);
    const [isSessionActive, setIsSessionActive] = useState(false);
    const [isSpeaking, setIsSpeaking] = useState(false);
    const [messages, setMessages] = useState<VapiMessage[]>([]);
    const [error, setError] = useState<string | null>(null);

    useEffect(() => {
        // Initialize Vapi
        const publicKey = process.env.NEXT_PUBLIC_VAPI_PUBLIC_KEY;

        if (!publicKey) {
            setError('Vapi public key not found. Please set NEXT_PUBLIC_VAPI_PUBLIC_KEY in your .env.local file.');
            return;
        }

        const vapi = new Vapi(publicKey);
        vapiRef.current = vapi;

        // Event listeners
        vapi.on('call-start', () => {
            console.log('📞 Call started');
            setIsSessionActive(true);
            setError(null);
        });

        vapi.on('call-end', () => {
            console.log('📞 Call ended');
            setIsSessionActive(false);
            setIsSpeaking(false);
        });

        vapi.on('speech-start', () => {
            console.log('🎤 User started speaking');
            setIsSpeaking(true);
        });

        vapi.on('speech-end', () => {
            console.log('🎤 User stopped speaking');
            setIsSpeaking(false);
        });

        vapi.on('message', (message: any) => {
            console.log('💬 Message received:', message);

            if (message.type === 'transcript' && message.transcriptType === 'final') {
                console.log('📝 Final transcript captured:', message.transcript);
                const newMessage: VapiMessage = {
                    role: message.role,
                    content: message.transcript,
                    timestamp: Date.now()
                };
                setMessages(prev => {
                    const updated = [...prev, newMessage];
                    console.log('📊 Total messages now:', updated.length);
                    return updated;
                });
            }
        });

        vapi.on('error', (error: any) => {
            console.error('❌ Vapi error:', error);

            let errorMessage = 'An error occurred with the voice agent';

            if (error.errorMsg) {
                errorMessage = error.errorMsg;
            }

            // Handle specific error cases
            if (error.errorMsg?.includes('Meeting has ended')) {
                errorMessage = 'Call ended unexpectedly. This usually means:\n' +
                    '1. Invalid Assistant ID\n' +
                    '2. Insufficient Vapi credits\n' +
                    '3. Assistant configuration issue\n\n' +
                    'Please check your Vapi dashboard and ensure your assistant is properly configured.';
            } else if (error.errorMsg?.includes('unauthorized')) {
                errorMessage = 'Invalid Vapi API key. Please check your NEXT_PUBLIC_VAPI_PUBLIC_KEY in .env.local';
            } else if (error.errorMsg?.includes('not found')) {
                errorMessage = 'Assistant not found. Please check your NEXT_PUBLIC_VAPI_ASSISTANT_ID in .env.local';
            }

            setError(errorMessage);
        });

        return () => {
            if (vapiRef.current) {
                vapiRef.current.stop();
            }
        };
    }, []);

    const startCall = useCallback(async (assistantId?: string, roleTitle?: string) => {
        if (!vapiRef.current) {
            setError('Vapi not initialized');
            return;
        }

        try {
            const assistant = assistantId || process.env.NEXT_PUBLIC_VAPI_ASSISTANT_ID;

            if (!assistant) {
                setError('❌ No assistant ID provided.\n\nPlease:\n1. Create an assistant at vapi.ai\n2. Add NEXT_PUBLIC_VAPI_ASSISTANT_ID to your .env.local file\n3. Restart the dev server');
                return;
            }

            console.log('🚀 Starting Vapi call with assistant:', assistant);
            console.log('📋 Role:', roleTitle || 'Not specified');

            // Start call with role metadata
            await vapiRef.current.start(assistant, {
                metadata: {
                    role: roleTitle || 'Software Engineer'
                },
                variableValues: {
                    role: roleTitle || 'Software Engineer'
                }
            });

            console.log('✅ Call started successfully');
        } catch (err: any) {
            console.error('❌ Failed to start call:', err);
            setError(err.message || 'Failed to start voice call. Please check your Vapi configuration.');
        }
    }, []);

    const stopCall = useCallback(() => {
        if (vapiRef.current) {
            vapiRef.current.stop();
        }
    }, []);

    const sendMessage = useCallback((message: string) => {
        if (vapiRef.current && isSessionActive) {
            vapiRef.current.send({
                type: 'add-message',
                message: {
                    role: 'system',
                    content: message
                }
            });
        }
    }, [isSessionActive]);

    return {
        startCall,
        stopCall,
        sendMessage,
        isSessionActive,
        isSpeaking,
        messages,
        error
    };
}
