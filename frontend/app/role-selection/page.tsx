"use client";

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { Briefcase, Code, Database, Cog, Users, TrendingUp, ShoppingBag, Megaphone, Target } from 'lucide-react';

const JOB_ROLES = [
    {
        id: 'software-engineer',
        title: 'Software Engineer',
        icon: Code,
        description: 'Full-stack development, algorithms, system design',
        color: 'from-blue-500 to-cyan-500'
    },
    {
        id: 'data-scientist',
        title: 'Data Scientist',
        icon: Database,
        description: 'Machine learning, statistics, data analysis',
        color: 'from-purple-500 to-pink-500'
    },
    {
        id: 'devops-engineer',
        title: 'DevOps Engineer',
        icon: Cog,
        description: 'CI/CD, cloud infrastructure, automation',
        color: 'from-orange-500 to-red-500'
    },
    {
        id: 'product-manager',
        title: 'Product Manager',
        icon: Briefcase,
        description: 'Product strategy, roadmaps, stakeholder management',
        color: 'from-green-500 to-emerald-500'
    },
    {
        id: 'frontend-developer',
        title: 'Frontend Developer',
        icon: TrendingUp,
        description: 'React, UI/UX, responsive design',
        color: 'from-indigo-500 to-blue-500'
    },
    {
        id: 'engineering-manager',
        title: 'Engineering Manager',
        icon: Users,
        description: 'Team leadership, project management, technical strategy',
        color: 'from-yellow-500 to-orange-500'
    },
    {
        id: 'sales-representative',
        title: 'Sales Representative',
        icon: Megaphone,
        description: 'Customer engagement, negotiation, closing deals',
        color: 'from-pink-500 to-rose-500'
    },
    {
        id: 'retail-associate',
        title: 'Retail Associate',
        icon: ShoppingBag,
        description: 'Customer service, product knowledge, store operations',
        color: 'from-teal-500 to-cyan-500'
    },
    {
        id: 'business-development-manager',
        title: 'Business Development Manager',
        icon: Target,
        description: 'Partnership building, market expansion, revenue growth',
        color: 'from-violet-500 to-purple-500'
    }
];

export default function RoleSelectionPage() {
    const [selectedRole, setSelectedRole] = useState<string | null>(null);
    const router = useRouter();

    const handleStartInterview = () => {
        if (!selectedRole) return;

        const role = JOB_ROLES.find(r => r.id === selectedRole);
        if (role) {
            localStorage.setItem('selectedRole', JSON.stringify({
                id: role.id,
                title: role.title,
                description: role.description
            }));
            router.push('/interview');
        }
    };

    return (
        <div className="min-h-screen bg-gradient-to-br from-gray-900 via-gray-800 to-gray-900 text-white">
            <div className="container mx-auto px-4 py-12">
                {/* Header */}
                <div className="text-center mb-12">
                    <h1 className="text-5xl font-bold mb-4 bg-gradient-to-r from-blue-400 to-purple-500 bg-clip-text text-transparent">
                        AI Interview Practice
                    </h1>
                    <p className="text-xl text-gray-300 max-w-2xl mx-auto">
                        Select your target role and practice with our AI interviewer. Get real-time feedback and improve your interview skills.
                    </p>
                </div>

                {/* Role Selection Grid */}
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 mb-12">
                    {JOB_ROLES.map((role) => {
                        const Icon = role.icon;
                        const isSelected = selectedRole === role.id;

                        return (
                            <button
                                key={role.id}
                                onClick={() => setSelectedRole(role.id)}
                                className={`relative group p-6 rounded-2xl transition-all duration-300 ${isSelected
                                    ? 'bg-gradient-to-br ' + role.color + ' shadow-2xl scale-105'
                                    : 'bg-gray-800/50 hover:bg-gray-800 border border-gray-700 hover:border-gray-600'
                                    }`}
                            >
                                <div className="flex flex-col items-start space-y-4">
                                    <div className={`p-3 rounded-xl ${isSelected ? 'bg-white/20' : 'bg-gray-700/50'
                                        }`}>
                                        <Icon className="w-8 h-8" />
                                    </div>

                                    <div className="text-left">
                                        <h3 className="text-xl font-bold mb-2">{role.title}</h3>
                                        <p className={`text-sm ${isSelected ? 'text-white/90' : 'text-gray-400'
                                            }`}>
                                            {role.description}
                                        </p>
                                    </div>
                                </div>

                                {isSelected && (
                                    <div className="absolute top-4 right-4">
                                        <div className="w-6 h-6 bg-white rounded-full flex items-center justify-center">
                                            <svg className="w-4 h-4 text-gray-900" fill="currentColor" viewBox="0 0 20 20">
                                                <path fillRule="evenodd" d="M16.707 5.293a1 1 0 010 1.414l-8 8a1 1 0 01-1.414 0l-4-4a1 1 0 011.414-1.414L8 12.586l7.293-7.293a1 1 0 011.414 0z" clipRule="evenodd" />
                                            </svg>
                                        </div>
                                    </div>
                                )}
                            </button>
                        );
                    })}
                </div>

                {/* Start Interview Button */}
                <div className="flex flex-col items-center space-y-4">
                    <button
                        onClick={handleStartInterview}
                        disabled={!selectedRole}
                        className={`px-12 py-4 rounded-full font-bold text-lg transition-all duration-300 ${selectedRole
                            ? 'bg-gradient-to-r from-blue-600 to-purple-600 hover:from-blue-700 hover:to-purple-700 shadow-2xl hover:scale-105'
                            : 'bg-gray-700 text-gray-500 cursor-not-allowed'
                            }`}
                    >
                        {selectedRole ? 'Start Interview' : 'Select a Role to Continue'}
                    </button>

                    {selectedRole && (
                        <p className="text-sm text-gray-400 animate-fade-in">
                            You'll be interviewed for: <span className="font-semibold text-white">
                                {JOB_ROLES.find(r => r.id === selectedRole)?.title}
                            </span>
                        </p>
                    )}
                </div>

                {/* Info Section */}
                <div className="mt-16 grid grid-cols-1 md:grid-cols-3 gap-6 text-center">
                    <div className="p-6 bg-gray-800/30 rounded-xl border border-gray-700">
                        <div className="text-3xl mb-2">🎤</div>
                        <h4 className="font-semibold mb-2">Voice Interview</h4>
                        <p className="text-sm text-gray-400">Natural conversation with AI interviewer</p>
                    </div>

                    <div className="p-6 bg-gray-800/30 rounded-xl border border-gray-700">
                        <div className="text-3xl mb-2">📹</div>
                        <h4 className="font-semibold mb-2">Video Recording</h4>
                        <p className="text-sm text-gray-400">Practice your on-camera presence</p>
                    </div>

                    <div className="p-6 bg-gray-800/30 rounded-xl border border-gray-700">
                        <div className="text-3xl mb-2">📊</div>
                        <h4 className="font-semibold mb-2">Detailed Feedback</h4>
                        <p className="text-sm text-gray-400">Get AI-powered analysis and tips</p>
                    </div>
                </div>
            </div>
        </div>
    );
}
