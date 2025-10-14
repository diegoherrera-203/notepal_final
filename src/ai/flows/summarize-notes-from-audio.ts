'use server';
/**
 * @fileOverview Summarizes notes from an audio recording by transcribing it and then generating a summary.
 *
 * - summarizeNotesFromAudio - A function that accepts an audio recording, transcribes it, and generates a summary.
 * - SummarizeNotesFromAudioInput - The input type for the summarizeNotesFromAudio function.
 * - SummarizeNotesFromAudioOutput - The return type for the summarizeNotesFromAudio function.
 */

import {ai} from '@/ai/genkit';
import {z} from 'genkit';
import wav from 'wav';

const SummarizeNotesFromAudioInputSchema = z.object({
  audioDataUri: z
    .string()
    .describe(
      'The audio recording of the lecture as a data URI that must include a MIME type and use Base64 encoding. Expected format: \'data:<mimetype>;base64,<encoded_data>\'.'
    ),
});
export type SummarizeNotesFromAudioInput = z.infer<typeof SummarizeNotesFromAudioInputSchema>;

const SummarizeNotesFromAudioOutputSchema = z.object({
  summary: z.string().describe('A summary of the key points from the audio recording.'),
});
export type SummarizeNotesFromAudioOutput = z.infer<typeof SummarizeNotesFromAudioOutputSchema>;

export async function summarizeNotesFromAudio(
  input: SummarizeNotesFromAudioInput
): Promise<SummarizeNotesFromAudioOutput> {
  return summarizeNotesFromAudioFlow(input);
}

const transcribeAudioTool = ai.defineTool({
  name: 'transcribeAudio',
  description: 'Transcribes an audio recording to text.',
  inputSchema: z.object({
    audioDataUri: z
      .string()
      .describe(
        'The audio recording as a data URI that must include a MIME type and use Base64 encoding. Expected format: \'data:<mimetype>;base64,<encoded_data>\'.'
      ),
  }),
  outputSchema: z.string().describe('The transcribed text from the audio recording.'),
}, async (input) => {
  const { media } = await ai.generate({
    model: ai.config.defaultModel,
    prompt: `Transcribe this audio recording: {{media url=audioDataUri}}`,
  });
  return media?.text ?? 'Transcription failed';
});

const summarizeTextTool = ai.defineTool({
  name: 'summarizeText',
  description: 'Summarizes a given text.',
  inputSchema: z.object({
    text: z.string().describe('The text to summarize.'),
  }),
  outputSchema: z.string().describe('The summary of the text.'),
}, async (input) => {
  const { text } = await ai.generate({
    model: ai.config.defaultModel,
    prompt: `Summarize the following text: {{{text}}}`,
  });
  return text ?? 'Summary failed';
});

const prompt = ai.definePrompt({
  name: 'summarizeNotesFromAudioPrompt',
  tools: [transcribeAudioTool, summarizeTextTool],
  input: { schema: SummarizeNotesFromAudioInputSchema },
  output: { schema: SummarizeNotesFromAudioOutputSchema },
  prompt: `You are an AI assistant that helps students summarize lecture recordings.

  The student will provide an audio recording of a lecture. Your job is to:
  1. Transcribe the audio recording using the transcribeAudio tool.
  2. Summarize the transcribed text using the summarizeText tool.
  3. Return the summary to the student.

  Here is the audio recording: {{audioDataUri}}

  Begin!
  `,
});

const summarizeNotesFromAudioFlow = ai.defineFlow(
  {
    name: 'summarizeNotesFromAudioFlow',
    inputSchema: SummarizeNotesFromAudioInputSchema,
    outputSchema: SummarizeNotesFromAudioOutputSchema,
  },
  async input => {
    const { output } = await prompt(input);
    return output!;
  }
);
