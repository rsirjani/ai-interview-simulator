import { Router } from 'express';
import { InterviewController } from '../controllers/interviewController';

export const interviewRouter = Router();
const controller = new InterviewController();

// Start a new interview session
interviewRouter.post('/start', controller.startInterview);

// Get next question
interviewRouter.post('/question', controller.getNextQuestion);

// Submit answer and get feedback
interviewRouter.post('/answer', controller.submitAnswer);

// Get interview results
interviewRouter.get('/results/:sessionId', controller.getResults);