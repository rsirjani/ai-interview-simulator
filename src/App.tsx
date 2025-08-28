import { useState, Suspense } from 'react';
import { Canvas } from '@react-three/fiber';
import { OrbitControls, Environment, ContactShadows } from '@react-three/drei';
import { motion} from 'framer-motion';
import {
    Briefcase,
    Mic,
    MicOff,
    Play,
    RotateCcw,

} from 'lucide-react';
import InterviewScene from './components/InterviewScene';
import { useInterviewStore } from './store/interviewStore';
import type { InterviewType, DifficultyLevel } from './types/interview';
import './index.css'

function App() {
    const [isStarted, setIsStarted] = useState(false);
    const [isMuted, setIsMuted] = useState(false);
    const [answer, setAnswer] = useState('');
    const [feedback, setFeedback] = useState('');

    const {
        currentQuestion,
        startInterview,
        resetInterview,
        submitAnswer,
        getNextQuestion,
        isLoading
    } = useInterviewStore();

    const handleStart = () => {
        setIsStarted(true);
        startInterview();
    };

    const handleSubmitAnswer = async () => {
        if (!answer.trim()) return;

        const evaluation = await submitAnswer(answer);
        if (evaluation) {
            // Better feedback formatting
            const feedbackText = `
            Score: ${evaluation.evaluation?.score || evaluation.score}/10
            
            Strengths:
            ${(evaluation.evaluation?.strengths || evaluation.strengths || []).map((s: any) => `• ${s}`).join('\n')}
            
            Areas for Improvement:
            ${(evaluation.evaluation?.improvements || evaluation.improvements || []).map((i: any) => `• ${i}`).join('\n')}
            
            Suggestions:
            ${(evaluation.evaluation?.suggestions || evaluation.suggestions || []).map((s: any) => `• ${s}`).join('\n')}
            
            ${evaluation.evaluation?.reasoning ? `\nEvaluator's Notes: ${evaluation.evaluation.reasoning}` : ''}
                    `.trim();

            setFeedback(feedbackText);

            // If there's a next question in the evaluation, update it
            if (evaluation.nextQuestion) {
                useInterviewStore.getState().currentQuestion = evaluation.nextQuestion;
            }
        }
    };

    const handleNextQuestion = async () => {
        // Clear previous answer and feedback
        setAnswer('');
        setFeedback('');

        // The next question should already be set from the evaluation
        // If not, fetch a new one
        const lastEvaluation = feedback;
        if (!lastEvaluation || !lastEvaluation.includes('Score:')) {
            await getNextQuestion();
        }
    };

    const handleBackToMenu = () => {
        setIsStarted(false);
        resetInterview();
        setAnswer('');
        setFeedback('');
    };

    if (!isStarted) {
        return <WelcomeScreen onStart={handleStart} />;
    }

    return (
        <div className="w-full h-screen bg-gradient-to-br from-slate-900 to-slate-800 relative overflow-hidden">
            {/* 3D Scene Container */}
            <div className="absolute inset-0">
                <Canvas shadows camera={{ position: [0, 2, 5], fov: 50 }}>
                    <Suspense fallback={null}>
                        <InterviewScene isSpeaking={!isMuted} />
                        <OrbitControls
                            enablePan={false}
                            enableZoom={false}
                            maxPolarAngle={Math.PI / 2}
                            minPolarAngle={Math.PI / 3}
                        />
                        <Environment preset="apartment" />
                        <ContactShadows
                            position={[0, -2, 0]}
                            opacity={0.5}
                            scale={10}
                            blur={2}
                        />
                    </Suspense>
                </Canvas>
            </div>

            {/* UI Overlay */}
            <div className="relative z-10 h-full flex flex-col">
                {/* Top Bar */}
                <div className="bg-black/20 backdrop-blur-sm border-b border-white/10">
                    <div className="flex items-center justify-between px-6 py-4">
                        <div className="flex items-center gap-4">
                            <Briefcase className="w-6 h-6 text-white" />
                            <h1 className="text-xl font-semibold text-white">AI Interview Simulator</h1>
                        </div>

                        <div className="flex items-center gap-3">
                            <button
                                onClick={() => setIsMuted(!isMuted)}
                                className="p-2 rounded-lg bg-white/10 hover:bg-white/20 transition-colors"
                            >
                                {isMuted ?
                                    <MicOff className="w-5 h-5 text-white" /> :
                                    <Mic className="w-5 h-5 text-white" />
                                }
                            </button>

                            <button
                                onClick={handleBackToMenu}
                                className="px-4 py-2 rounded-lg bg-blue-500 hover:bg-blue-600 text-white transition-colors flex items-center gap-2"
                            >
                                <RotateCcw className="w-4 h-4" />
                                Back to Menu
                            </button>
                        </div>
                    </div>
                </div>

                {/* Main Content */}
                <div className="flex-1 flex items-center justify-center p-8">
                    <div className="bg-black/20 backdrop-blur-sm rounded-xl p-8 max-w-2xl w-full">
                        <h2 className="text-2xl text-white mb-4">Current Question:</h2>
                        <p className="text-xl text-white/90 mb-6">{currentQuestion}</p>

                        {/* Answer Input Area */}
                        <div className="space-y-4">
                            <textarea
                                placeholder="Type your answer here..."
                                className="w-full h-32 px-4 py-3 bg-white/10 border border-white/20 rounded-lg text-white placeholder-white/40 focus:outline-none focus:border-white/40 resize-none"
                                value={answer}
                                onChange={(e) => setAnswer(e.target.value)}
                            />

                            <div className="flex gap-3">
                                <button
                                    onClick={handleSubmitAnswer}
                                    disabled={!answer.trim() || isLoading}
                                    className="flex-1 py-3 bg-green-500 hover:bg-green-600 disabled:bg-gray-600 text-white rounded-lg transition-colors font-medium"
                                >
                                    {isLoading ? 'Processing...' : 'Submit Answer'}
                                </button>

                                <button
                                    onClick={handleNextQuestion}
                                    className="flex-1 py-3 bg-blue-500 hover:bg-blue-600 text-white rounded-lg transition-colors font-medium"
                                >
                                    Next Question
                                </button>
                            </div>
                        </div>

                        {/* Feedback Display */}
                        {feedback && (
                            <div className="mt-6 p-4 bg-white/10 rounded-lg">
                                <h3 className="text-lg font-semibold text-white mb-2">Feedback:</h3>
                                <pre className="text-white/80 whitespace-pre-wrap font-sans">{feedback}</pre>
                            </div>
                        )}
                    </div>
                </div>
            </div>
        </div>
    );
}

function WelcomeScreen({ onStart }: { onStart: () => void }) {
    const { interviewType, difficulty, setInterviewType, setDifficulty } = useInterviewStore();
    const [jobPosting, setJobPosting] = useState('');
    const [role, setRole] = useState('');

    const handleStartInterview = () => {
        // Store job posting in the store before starting
        useInterviewStore.getState().setJobPosting(jobPosting);
        useInterviewStore.getState().setRole(role);
        onStart();
    };

    return (
        <div className="fixed inset-0 bg-gradient-to-br from-blue-900 via-slate-900 to-purple-900">
            <div className="w-full h-full flex items-center justify-center p-8">
                <motion.div
                    initial={{ opacity: 0, scale: 0.9 }}
                    animate={{ opacity: 1, scale: 1 }}
                    transition={{ duration: 0.5 }}
                    className="max-w-4xl w-full"
                >
                    <div className="bg-white/10 backdrop-blur-xl rounded-3xl p-10 border border-white/20 shadow-2xl max-h-[90vh] overflow-y-auto">
                        <div className="text-center mb-10">
                            <motion.div
                                initial={{ scale: 0 }}
                                animate={{ scale: 1 }}
                                transition={{ type: "spring", delay: 0.2 }}
                                className="inline-flex p-5 bg-gradient-to-br from-blue-500/20 to-purple-500/20 rounded-full mb-6"
                            >
                                <Briefcase className="w-16 h-16 text-white" />
                            </motion.div>
                            <h1 className="text-5xl font-bold text-white mb-3 bg-gradient-to-r from-blue-400 to-purple-400 bg-clip-text text-transparent">
                                AI Interview Simulator
                            </h1>
                            <p className="text-white/70 text-xl">Practice with AI trained on your specific job posting</p>
                        </div>

                        <div className="space-y-6">
                            {/* Job Role Input */}
                            <div>
                                <label className="block text-white/90 mb-3 font-semibold text-lg">Job Title/Role</label>
                                <input
                                    type="text"
                                    placeholder="e.g., Senior Frontend Developer, Product Manager..."
                                    value={role}
                                    onChange={(e) => setRole(e.target.value)}
                                    className="w-full px-4 py-3 bg-white/10 border border-white/20 rounded-xl text-white placeholder-white/40 focus:outline-none focus:border-white/40"
                                />
                            </div>

                            {/* Job Posting Textarea */}
                            <div>
                                <label className="block text-white/90 mb-3 font-semibold text-lg">
                                    Job Posting (Paste the full job description)
                                </label>
                                <textarea
                                    placeholder="Paste the job posting here. Include responsibilities, requirements, qualifications..."
                                    value={jobPosting}
                                    onChange={(e) => setJobPosting(e.target.value)}
                                    className="w-full h-48 px-4 py-3 bg-white/10 border border-white/20 rounded-xl text-white placeholder-white/40 focus:outline-none focus:border-white/40 resize-none"
                                />
                            </div>

                            <div>
                                <label className="block text-white/90 mb-3 font-semibold text-lg">Interview Type</label>
                                <div className="grid grid-cols-3 gap-3">
                                    {(['Behavioral', 'Technical', 'Mixed'] as InterviewType[]).map((type) => (
                                        <motion.button
                                            key={type}
                                            whileHover={{ scale: 1.05 }}
                                            whileTap={{ scale: 0.95 }}
                                            onClick={() => setInterviewType(type)}
                                            className={`p-4 rounded-xl border-2 transition-all font-medium ${
                                                interviewType === type
                                                    ? 'bg-gradient-to-r from-blue-500 to-blue-600 border-blue-400 text-white shadow-lg shadow-blue-500/30'
                                                    : 'bg-white/5 border-white/20 text-white/70 hover:bg-white/10 hover:border-white/30'
                                            }`}
                                        >
                                            {type}
                                        </motion.button>
                                    ))}
                                </div>
                            </div>

                            <div>
                                <label className="block text-white/90 mb-3 font-semibold text-lg">Difficulty Level</label>
                                <div className="grid grid-cols-3 gap-3">
                                    {(['Easy', 'Medium', 'Hard'] as DifficultyLevel[]).map((level) => (
                                        <motion.button
                                            key={level}
                                            whileHover={{ scale: 1.05 }}
                                            whileTap={{ scale: 0.95 }}
                                            onClick={() => setDifficulty(level)}
                                            className={`p-4 rounded-xl border-2 transition-all font-medium ${
                                                difficulty === level
                                                    ? 'bg-gradient-to-r from-purple-500 to-purple-600 border-purple-400 text-white shadow-lg shadow-purple-500/30'
                                                    : 'bg-white/5 border-white/20 text-white/70 hover:bg-white/10 hover:border-white/30'
                                            }`}
                                        >
                                            {level}
                                        </motion.button>
                                    ))}
                                </div>
                            </div>

                            <motion.button
                                whileHover={{ scale: 1.02 }}
                                whileTap={{ scale: 0.98 }}
                                onClick={handleStartInterview}
                                disabled={!role.trim() || !jobPosting.trim()}
                                className={`w-full py-5 text-white font-bold text-lg rounded-xl shadow-xl transition-all flex items-center justify-center gap-3 relative overflow-hidden group ${
                                    !role.trim() || !jobPosting.trim()
                                        ? 'bg-gray-600 cursor-not-allowed'
                                        : 'bg-gradient-to-r from-blue-500 via-purple-500 to-pink-500 hover:shadow-2xl'
                                }`}
                            >
                                <div className="absolute inset-0 bg-gradient-to-r from-blue-600 via-purple-600 to-pink-600 opacity-0 group-hover:opacity-100 transition-opacity" />
                                <Play className="w-6 h-6 relative z-10" />
                                <span className="relative z-10">Start Interview</span>
                            </motion.button>
                        </div>
                    </div>
                </motion.div>
            </div>

            {/* Animated background elements */}
            <div className="absolute inset-0 overflow-hidden pointer-events-none">
                <div className="absolute -top-40 -right-40 w-80 h-80 bg-purple-500 rounded-full mix-blend-multiply filter blur-3xl opacity-20 animate-blob" />
                <div className="absolute -bottom-40 -left-40 w-80 h-80 bg-blue-500 rounded-full mix-blend-multiply filter blur-3xl opacity-20 animate-blob animation-delay-2000" />
                <div className="absolute top-1/2 left-1/2 transform -translate-x-1/2 -translate-y-1/2 w-80 h-80 bg-pink-500 rounded-full mix-blend-multiply filter blur-3xl opacity-20 animate-blob animation-delay-4000" />
            </div>
        </div>
    );
}

export default App;