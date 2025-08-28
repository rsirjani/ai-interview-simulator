import Anthropic from '@anthropic-ai/sdk';

export class AIService {
    private anthropic: Anthropic;

    constructor() {
        const apiKey = process.env.ANTHROPIC_API_KEY;

        if (!apiKey) {
            console.error('WARNING: ANTHROPIC_API_KEY is not set!');
        }

        this.anthropic = new Anthropic({
            apiKey: apiKey || 'dummy-key',
        });
    }

    async generateInitialQuestion(jobPosting: string, role: string, interviewType: string) {
        try {
            console.log('Generating initial question based on job posting...');

            const message = await this.anthropic.messages.create({
                model: "claude-3-5-sonnet-20241022",
                max_tokens: 500,
                temperature: 0.7,
                messages: [
                    {
                        role: "user",
                        content: `You are an expert interviewer conducting a ${interviewType} interview for the role of ${role}.

Job Posting:
${jobPosting}

Generate the FIRST interview question that:
1. Is relevant to this specific role and job posting
2. Matches the ${interviewType} interview style (behavioral, technical, or mixed)
3. Starts with something to help the candidate feel comfortable
4. Is specific to the requirements mentioned in the job posting

Return ONLY the question, no other text.`
                    }
                ]
            });

            const question = message.content[0].type === 'text' ? message.content[0].text : '';
            return question || "Tell me about your experience relevant to this role.";

        } catch (error) {
            console.error('Error generating initial question:', error);
            return "Tell me about your background and what interests you about this role.";
        }
    }

    async evaluateAnswerAndGenerateFollowUp(
        answer: string,
        question: string,
        jobPosting: string,
        role: string,
        conversationHistory: any[],
        interviewType: string,
        questionNumber: number
    ) {
        try {
            console.log(`Evaluating answer for question ${questionNumber}...`);

            const conversationContext = conversationHistory
                .map(h => `Q: ${h.question}\nA: ${h.answer}`)
                .join('\n\n');

            const message = await this.anthropic.messages.create({
                model: "claude-3-5-sonnet-20241022",
                max_tokens: 1500,
                temperature: 0.7,
                messages: [
                    {
                        role: "user",
                        content: `You are an expert interviewer conducting a ${interviewType} interview for ${role}.

Job Posting:
${jobPosting}

Previous conversation:
${conversationContext}

Current Question: ${question}
Candidate's Answer: ${answer}

This is question ${questionNumber} of the interview.

Please evaluate the answer and provide:
1. A score from 1-10 based on:
   - Relevance to the job requirements
   - Quality and depth of the answer
   - Specific examples provided
   - Communication clarity
   
2. Key strengths in the answer
3. Areas for improvement
4. A natural follow-up question that:
   - Builds on what they just said
   - Explores deeper into relevant areas
   - Relates to the job posting requirements
   - Feels conversational, not robotic
   ${questionNumber >= 5 ? '- Starts wrapping up the interview' : ''}
   ${questionNumber >= 7 ? '- This should be a final question' : ''}

Format your response as JSON:
{
  "score": <number>,
  "strengths": ["strength1", "strength2"],
  "improvements": ["improvement1", "improvement2"],
  "suggestions": ["suggestion1", "suggestion2"],
  "followUpQuestion": "Your follow-up question here",
  "reasoning": "Brief explanation of your evaluation"
}`
                    }
                ]
            });

            const content = message.content[0].type === 'text' ? message.content[0].text : '';

            try {
                const parsed = JSON.parse(content);
                console.log('Successfully parsed evaluation with follow-up');
                return parsed;
            } catch (parseError) {
                console.error('Failed to parse JSON response, attempting to extract...');

                // Try to extract what we can from the response
                return {
                    score: 6,
                    strengths: ["Provided a complete answer"],
                    improvements: ["Could not fully parse the evaluation"],
                    suggestions: ["Continue practicing your interview skills"],
                    followUpQuestion: this.extractFollowUpQuestion(content) || "Can you tell me more about your relevant experience?",
                    reasoning: "Evaluation partially processed"
                };
            }
        } catch (error: any) {
            console.error('Error in evaluation:', error.message);

            return {
                score: 5,
                strengths: ["Attempted to answer the question"],
                improvements: ["Technical evaluation unavailable"],
                suggestions: ["Keep practicing"],
                followUpQuestion: "What other relevant experience do you have?",
                reasoning: "Error during evaluation"
            };
        }
    }

    private extractFollowUpQuestion(content: string): string | null {
        // Try to extract follow-up question from the response
        const patterns = [
            /"followUpQuestion":\s*"([^"]+)"/,
            /follow.?up question:?\s*([^\n]+)/i,
            /next question:?\s*([^\n]+)/i
        ];

        for (const pattern of patterns) {
            const match = content.match(pattern);
            if (match && match[1]) {
                return match[1].trim();
            }
        }

        return null;
    }

    async generateFinalEvaluation(
        sessionData: any,
        jobPosting: string,
        role: string
    ) {
        try {
            const conversationSummary = sessionData.conversationHistory
                .map((h: any) => `Q: ${h.question}\nA: ${h.answer}\nScore: ${h.evaluation?.score || 'N/A'}`)
                .join('\n\n');

            const message = await this.anthropic.messages.create({
                model: "claude-3-5-sonnet-20241022",
                max_tokens: 1000,
                temperature: 0.7,
                messages: [
                    {
                        role: "user",
                        content: `As an expert interviewer, provide a final evaluation for this candidate.

Role: ${role}
Job Posting Requirements: ${jobPosting}

Complete Interview:
${conversationSummary}

Provide a comprehensive final evaluation including:
1. Overall score (1-10)
2. Strengths demonstrated
3. Areas of concern
4. Fit for the role
5. Hiring recommendation

Format as JSON:
{
  "overallScore": <number>,
  "strengths": ["..."],
  "weaknesses": ["..."],
  "fitForRole": "assessment of fit",
  "recommendation": "hire/maybe/no",
  "summary": "brief summary"
}`
                    }
                ]
            });

            const content = message.content[0].type === 'text' ? message.content[0].text : '';

            try {
                return JSON.parse(content);
            } catch (e) {
                return {
                    overallScore: sessionData.overallScore || 6,
                    strengths: ["Completed the interview"],
                    weaknesses: ["Evaluation processing error"],
                    fitForRole: "Unable to fully assess",
                    recommendation: "maybe",
                    summary: "Technical error in final evaluation"
                };
            }
        } catch (error) {
            console.error('Error generating final evaluation:', error);
            return {
                overallScore: sessionData.overallScore || 6,
                strengths: ["Completed the interview"],
                weaknesses: ["Unable to process"],
                fitForRole: "Requires further assessment",
                recommendation: "maybe",
                summary: "Evaluation unavailable"
            };
        }
    }
}