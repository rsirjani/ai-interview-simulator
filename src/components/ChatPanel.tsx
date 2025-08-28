import { useState } from 'react';
import { Send, Mic, MicOff } from 'lucide-react';
import { motion } from 'framer-motion';

function ChatPanel() {
    const [message, setMessage] = useState('');
    const [isRecording, setIsRecording] = useState(false);
    const [transcript, setTranscript] = useState<Array<{role: string, content: string}>>([
        { role: 'interviewer', content: 'Tell me about yourself and your background.' }
    ]);

    const handleSend = () => {
        if (message.trim()) {
            setTranscript([...transcript, { role: 'user', content: message }]);
            setMessage('');
            // Here we'll later add AI response
        }
    };

    return (
        <div className="flex-1 flex flex-col p-6">
            <div className="flex-1 overflow-y-auto space-y-4 mb-4">
                {transcript.map((entry, index) => (
                    <motion.div
                        key={index}
                        initial={{ opacity: 0, y: 10 }}
                        animate={{ opacity: 1, y: 0 }}
                        className={`flex ${entry.role === 'user' ? 'justify-end' : 'justify-start'}`}
                    >
                        <div className={`max-w-lg px-4 py-2 rounded-lg ${
                            entry.role === 'user'
                                ? 'bg-blue-500 text-white'
                                : 'bg-white/10 text-white'
                        }`}>
                            <p className="text-sm font-medium mb-1">
                                {entry.role === 'user' ? 'You' : 'Interviewer'}
                            </p>
                            <p>{entry.content}</p>
                        </div>
                    </motion.div>
                ))}
            </div>

            <div className="flex gap-2">
                <input
                    type="text"
                    value={message}
                    onChange={(e) => setMessage(e.target.value)}
                    onKeyPress={(e) => e.key === 'Enter' && handleSend()}
                    placeholder="Type your answer..."
                    className="flex-1 px-4 py-2 bg-white/5 border border-white/20 rounded-lg text-white placeholder-white/40 focus:outline-none focus:border-white/40"
                />

                <button
                    onClick={() => setIsRecording(!isRecording)}
                    className={`p-2 rounded-lg transition-colors ${
                        isRecording
                            ? 'bg-red-500 hover:bg-red-600'
                            : 'bg-white/10 hover:bg-white/20'
                    }`}
                >
                    {isRecording ?
                        <Mic className="w-5 h-5 text-white" /> :
                        <MicOff className="w-5 h-5 text-white" />
                    }
                </button>

                <button
                    onClick={handleSend}
                    className="p-2 bg-blue-500 hover:bg-blue-600 rounded-lg transition-colors"
                >
                    <Send className="w-5 h-5 text-white" />
                </button>
            </div>
        </div>
    );
}

export default ChatPanel;