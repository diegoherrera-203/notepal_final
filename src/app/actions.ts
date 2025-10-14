'use server';

import { generateSummaryFromMultipleSources } from '@/ai/flows/generate-summary-from-multiple-sources';
import { z } from 'zod';
import { Note } from '@/lib/data';

const summarySchema = z.object({
  id: z.string().optional(),
  title: z.string(),
  pdfText: z.string(),
  audioTranscription: z.string(),
  userNotes: z.string(),
});

export type FormState = {
  note: Note | null;
  error: string | null;
};

export async function generateSummaryAction(prevState: FormState, formData: FormData): Promise<FormState> {
  try {
    const validatedFields = summarySchema.safeParse({
      id: formData.get('id'),
      title: formData.get('title'),
      pdfText: formData.get('pdfText'),
      audioTranscription: formData.get('audioTranscription'),
      userNotes: formData.get('userNotes'),
    });

    if (!validatedFields.success) {
      return {
        note: null,
        error: 'Invalid form data.',
      };
    }
    
    const { id, title, pdfText, audioTranscription, userNotes } = validatedFields.data;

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
      const noteData: Note = {
        id: id || `note-${Date.now()}`,
        title: title || `Summary ${new Date().toLocaleDateString()}`,
        pdfText,
        audioTranscription,
        userNotes,
        summary: result.summary,
        createdAt: new Date(), // This will update the createdAt on every regeneration.
      }
      return { note: noteData, error: null };
    } else {
      return { note: null, error: 'Failed to generate summary.' };
    }
  } catch (error) {
    console.error(error);
    return { note: null, error: 'An unexpected error occurred.' };
  }
}
