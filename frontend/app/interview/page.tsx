"use client";

import { useEffect, useState } from 'react';
import LiveKitClient from '@/components/LiveKitClient';
import VoiceInterviewer from '@/components/vapi/VoiceInterviewer';
import { VapiMessage } from '@/hooks/useVapi';
import { useRouter } from 'next/navigation';

interface RoleData {
    id: string;
    title: string;
    description: string;
}

export default function InterviewPage() {
    const [roleData, setRoleData] = useState<RoleData | null>(null);
    const [sessionId] = useState(() => `session_${Date.now()}`);
    const router = useRouter();

    useEffect(() => {
        const data = localStorage.getItem('selectedRole');
        if (!data) {
            router.push('/role-selection');
            return;
        }
        setRoleData(JSON.parse(data));
    }, [router]);

    const handleConversationEnd = (messages: VapiMessage[]) => {
        console.log('🎬 Conversation ended');
        console.log('📊 Received', messages.length, 'messages');
        console.log('📝 Messages:', messages);

        const transcript = messages.map(msg => ({
            speaker: msg.role === 'assistant' ? 'agent' as const : 'user' as const,
            text: msg.content,
            timestamp: msg.timestamp
        }));

        console.log('💾 Saving transcript to localStorage...');
        console.log('📄 Transcript:', transcript);

        // Save transcript and session info
        localStorage.setItem('interviewTranscript', JSON.stringify(transcript));
        localStorage.setItem('sessionId', sessionId);

        console.log('✅ Transcript saved, navigating to report...');
        router.push('/report');
    };

    if (!roleData) {
        return (
            <div className="flex items-center justify-center h-screen bg-gray-900 text-white">
                <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-500"></div>
            </div>
        );
    }

    return (
        <div className="flex h-screen bg-gray-900 text-white overflow-hidden">
            {/* Main Video Area */}
            <div className="flex-1 relative flex flex-col">
                <div className="flex-1 relative">
                    <LiveKitClient
                        roomName={`interview-${sessionId}`}
                        participantName="Candidate"
                        onDisconnect={() => { }}
                    />
                </div>
            </div>

            {/* Sidebar - Voice Interview */}
            <div className="w-96 flex flex-col border-l border-gray-800 bg-white text-gray-900">
                <div className="p-4 border-b border-gray-200 bg-gradient-to-r from-blue-600 to-purple-600 text-white">
                    <h2 className="font-bold text-lg">{roleData.title} Interview</h2>
                    <p className="text-sm text-white/90">{roleData.description}</p>
                    <div className="mt-2 text-xs text-white/75">
                        Session: {sessionId.slice(-8)}
                    </div>
                </div>

                <div className="flex-1 overflow-hidden">
                    <VoiceInterviewer
                        assistantId={process.env.NEXT_PUBLIC_VAPI_ASSISTANT_ID}
                        roleTitle={roleData.title}
                        onConversationEnd={handleConversationEnd}
                    />
                </div>
            </div>
        </div>
    );
}
