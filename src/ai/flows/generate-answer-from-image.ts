'use server';
/**
 * @fileOverview Flow for generating answers from image and text input.
 *
 * - generateAnswerFromImage - A function that takes an image and a question and returns an answer.
 * - GenerateAnswerFromImageInput - The input type for the generateAnswerFromImage function.
 * - GenerateAnswerFromImageOutput - The return type for the generateAnswerFromImage function.
 */

import {ai} from '@/ai/genkit';
import {z} from 'genkit';

const GenerateAnswerFromImageInputSchema = z.object({
  imageDataUri: z
    .string()
    .describe(
      'A photo, as a data URI that must include a MIME type and use Base64 encoding. Expected format: \'data:<mimetype>;base64,<encoded_data>\'.' // asdf
    ),
  question: z.string().describe('The question about the image.'),
});
export type GenerateAnswerFromImageInput = z.infer<typeof GenerateAnswerFromImageInputSchema>;

const GenerateAnswerFromImageOutputSchema = z.object({
  answer: z.string().describe('The answer to the question about the image.'),
});
export type GenerateAnswerFromImageOutput = z.infer<typeof GenerateAnswerFromImageOutputSchema>;

export async function generateAnswerFromImage(
  input: GenerateAnswerFromImageInput
): Promise<GenerateAnswerFromImageOutput> {
  return generateAnswerFromImageFlow(input);
}

const prompt = ai.definePrompt({
  name: 'generateAnswerFromImagePrompt',
  input: {schema: GenerateAnswerFromImageInputSchema},
  output: {schema: GenerateAnswerFromImageOutputSchema},
  prompt: `You are an AI assistant that answers questions about images.

  The user will provide an image and a question. You should answer the question based on the content of the image.

  Question: {{{question}}}
  Image: {{media url=imageDataUri}}
  `, // asdf
});

const generateAnswerFromImageFlow = ai.defineFlow(
  {
    name: 'generateAnswerFromImageFlow',
    inputSchema: GenerateAnswerFromImageInputSchema,
    outputSchema: GenerateAnswerFromImageOutputSchema,
  },
  async input => {
    const {output} = await prompt(input);
    return output!;
  }
);
