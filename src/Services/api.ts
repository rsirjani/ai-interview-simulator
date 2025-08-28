const API_URL = 'http://localhost:3001/api';

export interface InterviewSession {
    sessionId: string;
    question: string;
    message: string;
}

export interface AnswerEvaluation {
    score: number;
    feedback: string[];
    suggestions: string[];
    overallScore?: number;
    nextQuestion?: string;
}

class InterviewAPI {
    async startInterview(interviewType: string, difficulty: string, role: string, jobPosting: string) {
        const response = await fetch(`${API_URL}/interview/start`, {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
            },
            body: JSON.stringify({
                interviewType,
                difficulty,
                role,
                jobPosting
            }),
        });

        if (!response.ok) throw new Error('Failed to start interview');
        return response.json();
    }

    async submitAnswer(sessionId: string, question: string, answer: string, conversationHistory: any) {
        const response = await fetch(`${API_URL}/interview/answer`, {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
            },
            body: JSON.stringify({
                sessionId,
                question,
                answer,
                conversationHistory
            }),
        });

        if (!response.ok) throw new Error('Failed to submit answer');
        return response.json();
    }

    async getNextQuestion(sessionId: string, conversationHistory: any) {
        const response = await fetch(`${API_URL}/interview/question`, {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
            },
            body: JSON.stringify({
                sessionId,
                conversationHistory
            }),
        });

        if (!response.ok) throw new Error('Failed to get next question');
        return response.json();
    }

    async getResults(sessionId: string) {
        const response = await fetch(`${API_URL}/interview/results/${sessionId}`);

        if (!response.ok) throw new Error('Failed to get results');
        return response.json();
    }
}

export const interviewAPI = new InterviewAPI();