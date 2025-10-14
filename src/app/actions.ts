'use server';

import { generateSummaryFromMultipleSources } from '@/ai/flows/generate-summary-from-multiple-sources';
import { z } from 'zod';
import { Note } from '@/lib/data';

const summarySchema = z.object({
  pdfText: z.string(),
  audioTranscription: z.string(),
  userNotes: z.string(),
  title: z.string().optional(),
});

export type FormState = {
  note: Note | null;
  error: string | null;
};

export async function generateSummaryAction(prevState: FormState, formData: FormData): Promise<FormState> {
  try {
    const validatedFields = summarySchema.safeParse({
      pdfText: formData.get('pdfText'),
      audioTranscription: formData.get('audioTranscription'),
      userNotes: formData.get('userNotes'),
      title: formData.get('title'),
    });

    if (!validatedFields.success) {
      return {
        note: null,
        error: 'Invalid form data.',
      };
    }
    
    const { pdfText, audioTranscription, userNotes, title } = validatedFields.data;

    if (!pdfText && !audioTranscription && !userNotes) {
        return {
            note: null,
            error: "Please provide some content to summarize."
        }
    }

    const result = await generateSummaryFromMultipleSources({
      pdfText,
      audioTranscription,
      userNotes,
    });

    if (result.summary) {
      const newNote: Note = {
        id: `note-${Date.now()}`,
        title: title || `Summary ${new Date().toLocaleDateString()}`,
        pdfText,
        audioTranscription,
        userNotes,
        summary: result.summary,
        createdAt: new Date(),
      }
      return { note: newNote, error: null };
    } else {
      return { note: null, error: 'Failed to generate summary.' };
    }
  } catch (error) {
    console.error(error);
    return { note: null, error: 'An unexpected error occurred.' };
  }
}
