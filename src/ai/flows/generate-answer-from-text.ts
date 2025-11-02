'use server';
/**
 * @fileOverview Text-based question answering flow.
 *
 * - generateAnswerFromText - A function that accepts a question string and returns an AI-generated answer.
 * - GenerateAnswerFromTextInput - The input type for the generateAnswerFromText function.
 * - GenerateAnswerFromTextOutput - The return type for the generateAnswerFromText function.
 */

import {ai} from '@/ai/genkit';
import {z} from 'genkit';

const GenerateAnswerFromTextInputSchema = z.object({
  question: z.string().describe('The question to be answered by the AI.'),
});
export type GenerateAnswerFromTextInput = z.infer<typeof GenerateAnswerFromTextInputSchema>;

const GenerateAnswerFromTextOutputSchema = z.object({
  answer: z.string().describe('The AI-generated answer to the question.'),
});
export type GenerateAnswerFromTextOutput = z.infer<typeof GenerateAnswerFromTextOutputSchema>;

export async function generateAnswerFromText(input: GenerateAnswerFromTextInput): Promise<GenerateAnswerFromTextOutput> {
  return generateAnswerFromTextFlow(input);
}

const prompt = ai.definePrompt({
  name: 'generateAnswerFromTextPrompt',
  input: {schema: GenerateAnswerFromTextInputSchema},
  output: {schema: GenerateAnswerFromTextOutputSchema},
  prompt: `You are an AI assistant that answers questions.

  Question: {{{question}}}
  Answer: `,
});

const generateAnswerFromTextFlow = ai.defineFlow(
  {
    name: 'generateAnswerFromTextFlow',
    inputSchema: GenerateAnswerFromTextInputSchema,
    outputSchema: GenerateAnswerFromTextOutputSchema,
  },
  async input => {
    const {output} = await prompt(input);
    return output!;
  }
);
