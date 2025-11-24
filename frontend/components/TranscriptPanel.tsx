"use client";

import { useEffect, useRef } from 'react';

interface TranscriptItem {
    speaker: 'agent' | 'user';
    text: string;
    timestamp: number;
}

interface TranscriptPanelProps {
    transcript: TranscriptItem[];
}

export default function TranscriptPanel({ transcript }: TranscriptPanelProps) {
    const scrollRef = useRef<HTMLDivElement>(null);

    useEffect(() => {
        if (scrollRef.current) {
            scrollRef.current.scrollTop = scrollRef.current.scrollHeight;
        }
    }, [transcript]);

    return (
        <div className="bg-white rounded-lg shadow-lg h-full flex flex-col">
            <div className="p-4 border-b border-gray-200">
                <h3 className="font-semibold text-gray-800">Live Transcript</h3>
            </div>
            <div className="flex-1 overflow-y-auto p-4 space-y-4" ref={scrollRef}>
                {transcript.length === 0 ? (
                    <p className="text-gray-400 text-center italic mt-10">Conversation will appear here...</p>
                ) : (
                    transcript.map((item, index) => (
                        <div
                            key={index}
                            className={`flex ${item.speaker === 'user' ? 'justify-end' : 'justify-start'}`}
                        >
                            <div
                                className={`max-w-[80%] p-3 rounded-lg ${item.speaker === 'user'
                                        ? 'bg-blue-600 text-white rounded-br-none'
                                        : 'bg-gray-100 text-gray-800 rounded-bl-none'
                                    }`}
                            >
                                <p className="text-sm">{item.text}</p>
                            </div>
                        </div>
                    ))
                )}
            </div>
        </div>
    );
}
