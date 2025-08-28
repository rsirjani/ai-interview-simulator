import { Request, Response } from 'express';
import { InterviewService } from '../services/interviewService';
import { AIService } from '../services/aiService';

export class InterviewController {
    private interviewService: InterviewService;
    private aiService: AIService;

    constructor() {
        this.interviewService = new InterviewService();
        this.aiService = new AIService();
    }

    startInterview = async (req: Request, res: Response) => {
        try {
            const { interviewType, difficulty, role, jobPosting } = req.body;

            console.log('Starting interview for role:', role);

            const session = this.interviewService.createSession({
                interviewType,
                difficulty,
                role,
                jobPosting
            });

            // Generate first question based on job posting
            const firstQuestion = await this.aiService.generateInitialQuestion(
                jobPosting,
                role,
                interviewType
            );

            // Add to history
            this.interviewService.addToHistory(session.id, firstQuestion, '');

            res.json({
                sessionId: session.id,
                question: firstQuestion,
                message: 'Interview started successfully'
            });
        } catch (error) {
            console.error('Error starting interview:', error);
            res.status(500).json({ error: 'Failed to start interview' });
        }
    };

    submitAnswer = async (req: Request, res: Response) => {
        try {
            const { sessionId, question, answer, conversationHistory } = req.body;

            const session = this.interviewService.getSession(sessionId);
            if (!session) {
                return res.status(404).json({ error: 'Session not found' });
            }

            const questionNumber = this.interviewService.getQuestionCount(sessionId);

            // Get AI evaluation with follow-up question
            const evaluation = await this.aiService.evaluateAnswerAndGenerateFollowUp(
                answer,
                question,
                session.jobPosting,
                session.role,
                conversationHistory || [],
                session.interviewType,
                questionNumber
            );

            // Store the answer and evaluation
            this.interviewService.storeAnswer(sessionId, question, answer, evaluation);
            this.interviewService.addToHistory(sessionId, question, answer, evaluation);

            res.json({
                evaluation: {
                    score: evaluation.score,
                    strengths: evaluation.strengths,
                    improvements: evaluation.improvements,
                    suggestions: evaluation.suggestions,
                    reasoning: evaluation.reasoning
                },
                nextQuestion: evaluation.followUpQuestion,
                overallScore: session.overallScore,
                questionNumber
            });
        } catch (error) {
            console.error('Error submitting answer:', error);
            res.status(500).json({ error: 'Failed to submit answer' });
        }
    };

    getNextQuestion = async (req: Request, res: Response) => {
        try {
            const { sessionId, conversationHistory } = req.body;

            const session = this.interviewService.getSession(sessionId);
            if (!session) {
                return res.status(404).json({ error: 'Session not found' });
            }

            const questionNumber = this.interviewService.getQuestionCount(sessionId);

            // Check if we should end the interview
            if (questionNumber >= 8) {
                const finalEvaluation = await this.aiService.generateFinalEvaluation(
                    session,
                    session.jobPosting,
                    session.role
                );

                return res.json({
                    question: "Thank you for completing the interview! We'll review your responses and get back to you soon.",
                    isComplete: true,
                    finalEvaluation,
                    questionNumber
                });
            }

            // Get the last evaluation's follow-up question
            const lastEntry = session.conversationHistory[session.conversationHistory.length - 1];
            const nextQuestion = lastEntry?.evaluation?.followUpQuestion ||
                "Can you tell me more about your relevant experience?";

            // Add to history
            this.interviewService.addToHistory(sessionId, nextQuestion, '');

            res.json({
                question: nextQuestion,
                questionNumber: questionNumber + 1,
                isComplete: false
            });
        } catch (error) {
            console.error('Error getting next question:', error);
            res.status(500).json({ error: 'Failed to get next question' });
        }
    };

    getResults = async (req: Request, res: Response) => {
        try {
            const { sessionId } = req.params;
            const results = this.interviewService.getSessionResults(sessionId);

            // Generate final comprehensive evaluation
            const finalEvaluation = await this.aiService.generateFinalEvaluation(
                results,
                results.jobPosting,
                results.role
            );

            res.json({
                ...results,
                finalEvaluation
            });
        } catch (error) {
            console.error('Error getting results:', error);
            res.status(500).json({ error: 'Failed to get results' });
        }
    };
}