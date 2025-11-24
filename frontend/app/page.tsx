import Link from 'next/link';
import { ArrowRight, Video, ShieldAlert } from 'lucide-react';

export default function Home() {
  return (
    <div className="min-h-screen bg-gradient-to-b from-gray-900 to-gray-800 text-white">
      {/* Hero Section */}
      <div className="container mx-auto px-6 py-20 text-center">
        <h1 className="text-5xl md:text-7xl font-bold mb-8 bg-clip-text text-transparent bg-gradient-to-r from-blue-400 to-purple-600">
          Master Your Next Interview
        </h1>
        <p className="text-xl md:text-2xl text-gray-300 mb-12 max-w-3xl mx-auto">
          Practice with an AI-powered interviewer for your target role, get real-time feedback, and ace your technical interviews.
        </p>

        <Link
          href="/role-selection"
          className="inline-block px-8 py-4 bg-gradient-to-r from-blue-600 to-purple-600 text-white font-bold rounded-full hover:from-blue-700 hover:to-purple-700 transition-all shadow-lg hover:shadow-2xl hover:scale-105"
        >
          Start Practice Session
        </Link>
      </div>

      {/* Features Grid */}
      <div className="container mx-auto px-6 py-16">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-8 max-w-4xl mx-auto">
          <div className="p-8 bg-gray-800/50 backdrop-blur-sm rounded-2xl border border-gray-700 hover:border-purple-500/50 transition-colors">
            <div className="w-12 h-12 bg-purple-500/20 rounded-lg flex items-center justify-center mb-6">
              <Video className="w-6 h-6 text-purple-400" />
            </div>
            <h3 className="text-xl font-bold mb-4">Real-time Video</h3>
            <p className="text-gray-400">
              Experience a realistic interview environment with low-latency video and audio powered by LiveKit.
            </p>
          </div>

          <div className="p-8 bg-gray-800/50 backdrop-blur-sm rounded-2xl border border-gray-700 hover:border-red-500/50 transition-colors">
            <div className="w-12 h-12 bg-red-500/20 rounded-lg flex items-center justify-center mb-6">
              <ShieldAlert className="w-6 h-6 text-red-400" />
            </div>
            <h3 className="text-xl font-bold mb-4">Behavioral Analysis</h3>
            <p className="text-gray-400">
              Get feedback on your body language and focus with our advanced cheat and behavior detection system.
            </p>
          </div>
        </div>
      </div>

      {/* Footer */}
      <footer className="container mx-auto px-6 py-8 text-center text-gray-500 border-t border-gray-800 mt-20">
        <p>© 2024 AI Interview Partner. Built for the future of hiring.</p>
      </footer>
    </div>
  );
}
