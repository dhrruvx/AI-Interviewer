"use client";

import { useEffect } from 'react';
import { useVapi, VapiMessage } from '@/hooks/useVapi';
import VapiButton from './VapiButton';
import TranscriptPanel from '../TranscriptPanel';

interface VoiceInterviewerProps {
    assistantId?: string;
    roleTitle?: string;
    onTranscriptUpdate?: (messages: VapiMessage[]) => void;
    onConversationEnd?: (messages: VapiMessage[]) => void;
}

export default function VoiceInterviewer({
    assistantId,
    roleTitle,
    onTranscriptUpdate,
    onConversationEnd
}: VoiceInterviewerProps) {
    const { startCall, stopCall, isSessionActive, isSpeaking, messages, error } = useVapi();

    useEffect(() => {
        if (onTranscriptUpdate) {
            onTranscriptUpdate(messages);
        }
    }, [messages, onTranscriptUpdate]);

    const handleStart = () => {
        startCall(assistantId, roleTitle);
    };

    const handleStop = () => {
        console.log('🛑 Stopping call...');
        console.log('📊 Messages captured:', messages.length);
        console.log('📝 Messages:', messages);
        stopCall();
        if (onConversationEnd) {
            console.log('✅ Calling onConversationEnd with', messages.length, 'messages');
            onConversationEnd(messages);
        } else {
            console.warn('⚠️ No onConversationEnd callback provided');
        }
    };

    // Convert Vapi messages to transcript format
    const transcript = messages.map(msg => ({
        speaker: msg.role === 'assistant' ? 'agent' as const : 'user' as const,
        text: msg.content,
        timestamp: msg.timestamp
    }));

    return (
        <div className="flex flex-col h-full">
            {/* Error Display */}
            {error && (
                <div className="bg-red-50 border border-red-200 text-red-700 px-4 py-3 rounded-lg mb-4">
                    <p className="font-semibold">Voice Agent Error</p>
                    <p className="text-sm">{error}</p>
                </div>
            )}

            {/* Voice Control */}
            <div className="flex items-center justify-center py-8">
                <VapiButton
                    isActive={isSessionActive}
                    isSpeaking={isSpeaking}
                    onStart={handleStart}
                    onStop={handleStop}
                    disabled={!!error}
                />
            </div>

            {/* Transcript Display */}
            <div className="flex-1 overflow-hidden">
                <TranscriptPanel transcript={transcript} />
            </div>

            {/* Status Info */}
            <div className="p-4 bg-gray-50 border-t border-gray-200">
                <div className="flex items-center justify-between text-sm">
                    <span className="text-gray-600">
                        {isSessionActive ? '🟢 Live' : '⚫ Offline'}
                    </span>
                    <span className="text-gray-600">
                        {messages.length} messages
                    </span>
                </div>
            </div>
        </div>
    );
}
