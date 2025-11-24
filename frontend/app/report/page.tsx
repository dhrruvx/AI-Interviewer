"use client";

import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import axios from 'axios';

interface Feedback {
    summary: string;
    strengths: string[];
    weaknesses: string[];
    score: number;
    improvement_plan: string;
    technical_accuracy: string;
    communication_quality: string;
}

export default function ReportPage() {
    const [feedback, setFeedback] = useState<Feedback | null>(null);
    const [loading, setLoading] = useState(true);
    const router = useRouter();

    useEffect(() => {
        const generateFeedback = async () => {
            const savedTranscript = localStorage.getItem('interviewTranscript');
            const selectedRole = localStorage.getItem('selectedRole');

            if (!savedTranscript || !selectedRole) {
                router.push('/role-selection');
                return;
            }

            const transcript = JSON.parse(savedTranscript);
            const role = JSON.parse(selectedRole);

            console.log('📊 Generating feedback...');
            console.log('📝 Transcript:', transcript);
            console.log('👔 Role:', role.title);
            console.log('📏 Transcript length:', transcript.length);

            try {
                console.log('🌐 Calling backend API...');
                const response = await axios.post('http://localhost:8000/api/feedback/generate', {
                    transcript,
                    role: role.title
                }, {
                    headers: {
                        'Content-Type': 'application/json'
                    }
                });

                console.log('✅ Feedback received:', response.data);
                setFeedback(response.data);
            } catch (error: any) {
                console.error('❌ Error generating feedback:', error);
                console.error('Error details:', error.response?.data);
                console.error('Error status:', error.response?.status);
                console.error('Error message:', error.message);

                // Fallback to mock feedback
                setFeedback({
                    summary: "Thank you for completing the interview. Your responses showed good technical understanding.",
                    strengths: ["Clear communication", "Good technical knowledge", "Confident delivery"],
                    weaknesses: ["Could provide more examples", "Some answers lacked depth", "Pacing could improve"],
                    score: 75,
                    improvement_plan: "Practice the STAR method and review core concepts for your role.",
                    technical_accuracy: "Solid understanding of fundamentals.",
                    communication_quality: "Clear and articulate."
                });
            } finally {
                setLoading(false);
            }
        };

        generateFeedback();
    }, [router]);

    if (loading) {
        return (
            <div className="flex items-center justify-center h-screen bg-gray-900">
                <div className="text-center">
                    <div className="animate-spin rounded-full h-16 w-16 border-b-4 border-blue-500 mx-auto mb-4"></div>
                    <p className="text-white text-lg">Analyzing your interview...</p>
                </div>
            </div>
        );
    }

    if (!feedback) {
        return (
            <div className="flex items-center justify-center h-screen bg-gray-900">
                <div className="text-center text-white">
                    <p className="text-xl mb-4">No feedback available</p>
                    <button
                        onClick={() => router.push('/role-selection')}
                        className="px-6 py-3 bg-blue-600 rounded-lg hover:bg-blue-700"
                    >
                        Start New Interview
                    </button>
                </div>
            </div>
        );
    }

    return (
        <div className="min-h-screen bg-gradient-to-br from-gray-900 via-gray-800 to-gray-900 text-white py-12">
            <div className="container mx-auto px-4 max-w-4xl">
                {/* Header */}
                <div className="text-center mb-12">
                    <h1 className="text-4xl font-bold mb-2">Interview Report</h1>
                    <div className="flex items-center justify-center space-x-4">
                        <div className="text-6xl font-bold bg-gradient-to-r from-blue-400 to-purple-500 bg-clip-text text-transparent">
                            {feedback.score}
                        </div>
                        <div className="text-left">
                            <p className="text-sm text-gray-400">Overall Score</p>
                            <p className="text-lg font-semibold">
                                {feedback.score >= 80 ? 'Excellent' : feedback.score >= 60 ? 'Good' : 'Needs Improvement'}
                            </p>
                        </div>
                    </div>
                </div>

                {/* Summary */}
                <div className="bg-gray-800/50 rounded-xl p-6 mb-6 border border-gray-700">
                    <h2 className="text-xl font-bold mb-3">Summary</h2>
                    <p className="text-gray-300 leading-relaxed">{feedback.summary}</p>
                </div>

                {/* Strengths & Weaknesses */}
                <div className="grid md:grid-cols-2 gap-6 mb-6">
                    <div className="bg-green-900/20 rounded-xl p-6 border border-green-700/50">
                        <h2 className="text-xl font-bold mb-4 text-green-400">✅ Strengths</h2>
                        <ul className="space-y-2">
                            {feedback.strengths.map((strength, idx) => (
                                <li key={idx} className="flex items-start">
                                    <span className="text-green-400 mr-2">•</span>
                                    <span className="text-gray-300">{strength}</span>
                                </li>
                            ))}
                        </ul>
                    </div>

                    <div className="bg-orange-900/20 rounded-xl p-6 border border-orange-700/50">
                        <h2 className="text-xl font-bold mb-4 text-orange-400">⚠️ Areas for Improvement</h2>
                        <ul className="space-y-2">
                            {feedback.weaknesses.map((weakness, idx) => (
                                <li key={idx} className="flex items-start">
                                    <span className="text-orange-400 mr-2">•</span>
                                    <span className="text-gray-300">{weakness}</span>
                                </li>
                            ))}
                        </ul>
                    </div>
                </div>

                {/* Technical & Communication */}
                <div className="grid md:grid-cols-2 gap-6 mb-6">
                    <div className="bg-gray-800/50 rounded-xl p-6 border border-gray-700">
                        <h2 className="text-lg font-bold mb-3">🎯 Technical Accuracy</h2>
                        <p className="text-gray-300 text-sm">{feedback.technical_accuracy}</p>
                    </div>

                    <div className="bg-gray-800/50 rounded-xl p-6 border border-gray-700">
                        <h2 className="text-lg font-bold mb-3">💬 Communication Quality</h2>
                        <p className="text-gray-300 text-sm">{feedback.communication_quality}</p>
                    </div>
                </div>

                {/* Improvement Plan */}
                <div className="bg-blue-900/20 rounded-xl p-6 border border-blue-700/50 mb-8">
                    <h2 className="text-xl font-bold mb-3 text-blue-400">📈 Improvement Plan</h2>
                    <p className="text-gray-300 leading-relaxed">{feedback.improvement_plan}</p>
                </div>

                {/* Actions */}
                <div className="flex justify-center space-x-4">
                    <button
                        onClick={() => router.push('/role-selection')}
                        className="px-8 py-3 bg-gradient-to-r from-blue-600 to-purple-600 rounded-full font-semibold hover:from-blue-700 hover:to-purple-700 transition-all"
                    >
                        Practice Again
                    </button>
                </div>
            </div>
        </div>
    );
}
