'use server';
/**
 * @fileOverview A flow to generate a comprehensive summary from multiple sources including PDFs, audio transcriptions, and user notes.
 *
 * - generateSummaryFromMultipleSources - A function that orchestrates the summary generation process.
 * - GenerateSummaryFromMultipleSourcesInput - The input type for the generateSummaryFrom-multipleSources function.
 * - GenerateSummaryFromMultipleSourcesOutput - The return type for the generateSummaryFrom-multipleSources function.
 */

import {ai} from '@/ai/genkit';
import {z} from 'genkit';

const GenerateSummaryFromMultipleSourcesInputSchema = z.object({
  pdfText: z.string().optional().describe('Text extracted from uploaded PDF files.'),
  audioTranscription: z.string().optional().describe('Transcription of audio recordings.'),
  userNotes: z.string().optional().describe('Notes taken by the user.'),
});
export type GenerateSummaryFromMultipleSourcesInput = z.infer<typeof GenerateSummaryFromMultipleSourcesInputSchema>;

const GenerateSummaryFromMultipleSourcesOutputSchema = z.object({
  summary: z.string().describe('A comprehensive summary generated from the input sources.'),
});
export type GenerateSummaryFromMultipleSourcesOutput = z.infer<typeof GenerateSummaryFromMultipleSourcesOutputSchema>;

export async function generateSummaryFromMultipleSources(input: GenerateSummaryFromMultipleSourcesInput): Promise<GenerateSummaryFromMultipleSourcesOutput> {
  return generateSummaryFromMultipleSourcesFlow(input);
}

const summarizePrompt = ai.definePrompt({
  name: 'summarizePrompt',
  input: {schema: GenerateSummaryFromMultipleSourcesInputSchema},
  output: {schema: GenerateSummaryFromMultipleSourcesOutputSchema},
  prompt: `You are an expert summarizer, skilled at creating beautiful, comprehensive, and informative summaries from multiple sources.

Your task is to synthesize the information from the provided sources into a single, well-structured summary. You must expand on the key points, including everything that might be considered important. Your language must be exceptionally precise and concise.

**CRITICAL:** You must ONLY use information from the provided "Input Sources." Do not add any information from external knowledge, and do not make up any details.

**Formatting Guidelines:**
- Use Markdown for formatting.
- Use headings (#, ##), bold text, and bullet points to structure the information.
- The summary must be comprehensive. Do not leave out any details that could be important.
- The tone should be clear, professional, and easy to read.

**Input Sources:**
PDF Text: {{{pdfText}}}
Audio Transcription: {{{audioTranscription}}}
User Notes: {{{userNotes}}}

**Generated Summary:**`,
});

const generateSummaryFromMultipleSourcesFlow = ai.defineFlow(
  {
    name: 'generateSummaryFromMultipleSourcesFlow',
    inputSchema: GenerateSummaryFromMultipleSourcesInputSchema,
    outputSchema: GenerateSummaryFromMultipleSourcesOutputSchema,
  },
  async input => {
    const {output} = await summarizePrompt(input);
    return output!;
  }
);
