export type InterviewType = 'Behavioral' | 'Technical' | 'Mixed';
export type DifficultyLevel = 'Easy' | 'Medium' | 'Hard';

export interface InterviewState {
    interviewType: InterviewType;
    difficulty: DifficultyLevel;
    currentQuestion: string;
    questionsAnswered: number;
    timeElapsed: number;
    currentScore: number;
    isActive: boolean;
}

export interface Question {
    id: string;
    text: string;
    category: string;
    difficulty: DifficultyLevel;
    followUps?: string[];
}