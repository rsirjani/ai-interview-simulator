import { Clock, Award, Target } from 'lucide-react';
import { useInterviewStore } from '../store/interviewStore';

function InterviewControls() {
    const {
        timeElapsed,
        questionsAnswered,
        currentScore,
    } = useInterviewStore();

    const formatTime = (seconds: number) => {
        const mins = Math.floor(seconds / 60);
        const secs = seconds % 60;
        return `${mins.toString().padStart(2, '0')}:${secs.toString().padStart(2, '0')}`;
    };

    return (
        <div className="space-y-6">
            <div>
                <h2 className="text-xl font-semibold text-white mb-4">Interview Progress</h2>

                <div className="grid grid-cols-2 gap-4">
                    <div className="bg-white/5 rounded-lg p-4">
                        <div className="flex items-center gap-2 mb-2">
                            <Clock className="w-4 h-4 text-blue-400" />
                            <span className="text-sm text-white/60">Time Elapsed</span>
                        </div>
                        <p className="text-2xl font-bold text-white">{formatTime(timeElapsed)}</p>
                    </div>

                    <div className="bg-white/5 rounded-lg p-4">
                        <div className="flex items-center gap-2 mb-2">
                            <Target className="w-4 h-4 text-green-400" />
                            <span className="text-sm text-white/60">Questions</span>
                        </div>
                        <p className="text-2xl font-bold text-white">{questionsAnswered}</p>
                    </div>
                </div>
            </div>

            <div className="bg-white/5 rounded-lg p-4">
                <div className="flex items-center gap-2 mb-2">
                    <Award className="w-4 h-4 text-yellow-400" />
                    <span className="text-sm text-white/60">Performance Score</span>
                </div>
                <div className="w-full bg-white/10 rounded-full h-2 mb-2">
                    <div
                        className="bg-gradient-to-r from-blue-400 to-green-400 h-2 rounded-full transition-all"
                        style={{ width: `${currentScore}%` }}
                    />
                </div>
                <p className="text-sm text-white/60">{currentScore}% confidence</p>
            </div>
        </div>
    );
}

export default InterviewControls;