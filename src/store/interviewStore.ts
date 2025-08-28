import { create } from 'zustand';
import type { InterviewType, DifficultyLevel } from '../types/interview';
import { interviewAPI } from '../Services/api';

interface InterviewStore {
    interviewType: InterviewType;
    difficulty: DifficultyLevel;
    currentQuestion: string;
    questionsAnswered: number;
    timeElapsed: number;
    currentScore: number;
    isActive: boolean;
    sessionId: string | null;
    isLoading: boolean;
    error: string | null;
    jobPosting: string;
    role: string;
    conversationHistory: Array<{question: string, answer: string}>;

    setInterviewType: (type: InterviewType) => void;
    setDifficulty: (level: DifficultyLevel) => void;
    setJobPosting: (posting: string) => void;
    setRole: (role: string) => void;
    startInterview: () => Promise<void>;
    submitAnswer: (answer: string) => Promise<any>;
    getNextQuestion: () => Promise<void>;
    resetInterview: () => void;
}

export const useInterviewStore = create<InterviewStore>((set, get) => ({
    interviewType: 'Behavioral',
    difficulty: 'Medium',
    currentQuestion: "Tell me about yourself and your background.",
    questionsAnswered: 0,
    timeElapsed: 0,
    currentScore: 0,
    isActive: false,
    sessionId: null,
    isLoading: false,
    error: null,
    jobPosting: '',
    role: '',
    conversationHistory: [],

    setInterviewType: (type) => set({ interviewType: type }),
    setDifficulty: (level) => set({ difficulty: level }),
    setJobPosting: (posting) => set({ jobPosting: posting }),
    setRole: (role) => set({ role: role }),

    startInterview: async () => {
        set({ isLoading: true, error: null });
        try {
            const { interviewType, difficulty, jobPosting, role } = get();
            const response = await interviewAPI.startInterview(
                interviewType,
                difficulty,
                role,
                jobPosting
            );

            set({
                isActive: true,
                sessionId: response.sessionId,
                currentQuestion: response.question,
                questionsAnswered: 0,
                timeElapsed: 0,
                currentScore: 0,
                conversationHistory: [],
                isLoading: false
            });
        } catch (error) {
            set({
                error: 'Failed to start interview. Please try again.',
                isLoading: false
            });
        }
    },

    submitAnswer: async (answer: string) => {
        set({ isLoading: true, error: null });
        try {
            const { sessionId, currentQuestion, conversationHistory } = get();
            if (!sessionId) throw new Error('No active session');

            // Add to conversation history
            const updatedHistory = [...conversationHistory, { question: currentQuestion, answer }];
            set({ conversationHistory: updatedHistory });

            const response = await interviewAPI.submitAnswer(
                sessionId,
                currentQuestion,
                answer,
                updatedHistory
            );

            // Update the current question with the follow-up question if provided
            if (response.nextQuestion) {
                set({
                    currentQuestion: response.nextQuestion,
                    questionsAnswered: response.questionNumber || get().questionsAnswered + 1
                });
            }

            // Update score
            set((state) => ({
                currentScore: response.overallScore || Math.round((state.currentScore + (response.evaluation?.score || 0)) / 2),
                isLoading: false
            }));

            return response;
        } catch (error) {
            set({
                error: 'Failed to submit answer. Please try again.',
                isLoading: false
            });
            return null;
        }
    },

    getNextQuestion: async () => {
        set({ isLoading: true, error: null });
        try {
            const { sessionId, conversationHistory } = get();
            if (!sessionId) throw new Error('No active session');

            const response = await interviewAPI.getNextQuestion(sessionId, conversationHistory);

            set((state) => ({
                currentQuestion: response.question,
                questionsAnswered: state.questionsAnswered + 1,
                isLoading: false
            }));
        } catch (error) {
            set({
                error: 'Failed to get next question. Please try again.',
                isLoading: false
            });
        }
    },

    resetInterview: () => set({
        isActive: false,
        sessionId: null,
        questionsAnswered: 0,
        timeElapsed: 0,
        currentScore: 0,
        currentQuestion: "Tell me about yourself and your background.",
        error: null,
        conversationHistory: [],
        jobPosting: '',
        role: ''
    })
}));