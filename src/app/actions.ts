'use server';

import { generateSummaryFromMultipleSources } from '@/ai/flows/generate-summary-from-multiple-sources';
import { z } from 'zod';

const summarySchema = z.object({
  pdfText: z.string(),
  audioTranscription: z.string(),
  userNotes: z.string(),
});

type State = {
  summary: string | null;
  error: string | null;
};

export async function generateSummaryAction(prevState: State, formData: FormData): Promise<State> {
  try {
    const validatedFields = summarySchema.safeParse({
      pdfText: formData.get('pdfText'),
      audioTranscription: formData.get('audioTranscription'),
      userNotes: formData.get('userNotes'),
    });

    if (!validatedFields.success) {
      return {
        summary: null,
        error: 'Invalid form data.',
      };
    }
    
    const { pdfText, audioTranscription, userNotes } = validatedFields.data;

    if (!pdfText && !audioTranscription && !userNotes) {
        return {
            summary: null,
            error: "Please provide some content to summarize."
        }
    }

    const result = await generateSummaryFromMultipleSources({
      pdfText,
      audioTranscription,
      userNotes,
    });

    if (result.summary) {
      return { summary: result.summary, error: null };
    } else {
      return { summary: null, error: 'Failed to generate summary.' };
    }
  } catch (error) {
    console.error(error);
    return { summary: null, error: 'An unexpected error occurred.' };
  }
}
