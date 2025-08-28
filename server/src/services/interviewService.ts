interface Session {
    id: string;
    interviewType: string;
    difficulty: string;
    role: string;
    jobPosting: string;
    questions: string[];
    answers: any[];
    conversationHistory: Array<{question: string, answer: string, evaluation?: any}>;
    startTime: Date;
    overallScore: number;
}

type QuestionBank = {
    [key: string]: {
        [key: string]: string[];
    };
};

export class InterviewService {
    private sessions: Map<string, Session> = new Map();

    createSession(config: any): Session {
        const session: Session = {
            id: this.generateSessionId(),
            interviewType: config.interviewType,
            difficulty: config.difficulty,
            role: config.role,
            jobPosting: config.jobPosting || '',
            questions: [],
            answers: [],
            conversationHistory: [],
            startTime: new Date(),
            overallScore: 0
        };

        this.sessions.set(session.id, session);
        return session;
    }

    private generateSessionId(): string {
        return Date.now().toString(36) + Math.random().toString(36).substr(2);
    }

    getSession(sessionId: string): Session | undefined {
        return this.sessions.get(sessionId);
    }

    updateSession(sessionId: string, updates: Partial<Session>) {
        const session = this.sessions.get(sessionId);
        if (session) {
            Object.assign(session, updates);
        }
    }

    addToHistory(sessionId: string, question: string, answer: string, evaluation?: any) {
        const session = this.sessions.get(sessionId);
        if (session) {
            session.conversationHistory.push({ question, answer, evaluation });
            session.questions.push(question);
            if (answer) {
                session.answers.push({ question, answer, evaluation, timestamp: new Date() });
            }
        }
    }

    getQuestionCount(sessionId: string): number {
        const session = this.sessions.get(sessionId);
        return session ? session.questions.length : 0;
    }

    storeAnswer(sessionId: string, question: string, answer: string, evaluation: any) {
        const session = this.sessions.get(sessionId);
        if (!session) throw new Error('Session not found');

        session.answers.push({
            question,
            answer,
            evaluation,
            timestamp: new Date()
        });

        // Update overall score
        if (evaluation.score) {
            const totalScore = session.answers.reduce((sum, ans) => sum + (ans.evaluation?.score || 0), 0);
            session.overallScore = Math.round(totalScore / session.answers.length);
        }
    }

    getSessionResults(sessionId: string) {
        const session = this.sessions.get(sessionId);
        if (!session) throw new Error('Session not found');

        return {
            sessionId,
            interviewType: session.interviewType,
            difficulty: session.difficulty,
            role: session.role,
            jobPosting: session.jobPosting,  // Add this line
            totalQuestions: session.questions.length,
            answers: session.answers,
            conversationHistory: session.conversationHistory,
            overallScore: session.overallScore,
            duration: Date.now() - session.startTime.getTime()
        };
    }
}