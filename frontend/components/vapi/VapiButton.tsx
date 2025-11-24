"use client";

import { Mic, MicOff, Phone, PhoneOff } from 'lucide-react';

interface VapiButtonProps {
    isActive: boolean;
    isSpeaking: boolean;
    onStart: () => void;
    onStop: () => void;
    disabled?: boolean;
}

export default function VapiButton({ isActive, isSpeaking, onStart, onStop, disabled }: VapiButtonProps) {
    return (
        <div className="flex flex-col items-center space-y-4">
            {!isActive ? (
                <button
                    onClick={onStart}
                    disabled={disabled}
                    className={`relative group ${disabled ? 'opacity-50 cursor-not-allowed' : ''}`}
                >
                    <div className="absolute inset-0 bg-gradient-to-r from-blue-500 to-purple-600 rounded-full blur-xl opacity-75 group-hover:opacity-100 transition-opacity"></div>
                    <div className="relative flex items-center justify-center w-20 h-20 bg-gradient-to-r from-blue-600 to-purple-600 rounded-full shadow-2xl hover:scale-110 transition-transform">
                        <Phone className="w-10 h-10 text-white" />
                    </div>
                </button>
            ) : (
                <button
                    onClick={onStop}
                    className="relative group"
                >
                    <div className={`absolute inset-0 rounded-full blur-xl transition-opacity ${isSpeaking ? 'bg-green-500 opacity-100 animate-pulse' : 'bg-red-500 opacity-75'
                        }`}></div>
                    <div className={`relative flex items-center justify-center w-20 h-20 rounded-full shadow-2xl hover:scale-110 transition-all ${isSpeaking
                            ? 'bg-gradient-to-r from-green-500 to-emerald-600 animate-pulse'
                            : 'bg-gradient-to-r from-red-500 to-rose-600'
                        }`}>
                        {isSpeaking ? (
                            <Mic className="w-10 h-10 text-white animate-pulse" />
                        ) : (
                            <PhoneOff className="w-10 h-10 text-white" />
                        )}
                    </div>
                </button>
            )}

            <div className="text-center">
                <p className="text-sm font-medium text-gray-700">
                    {!isActive ? 'Start Interview' : isSpeaking ? 'Listening...' : 'Connected'}
                </p>
                {isActive && (
                    <p className="text-xs text-gray-500 mt-1">
                        Click to end call
                    </p>
                )}
            </div>
        </div>
    );
}
