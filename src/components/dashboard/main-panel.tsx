'use client';

import * as React from 'react';
import { useActionState } from 'react';
import { useFormStatus } from 'react-dom';
import { generateSummaryAction } from '@/app/actions';
import { useToast } from '@/hooks/use-toast';
import type { Class } from '@/lib/data';

import { Button } from '@/components/ui/button';
import { Wand2 } from 'lucide-react';
import EmptyState from './empty-state';
import InputPanel from './input-panel';
import SummaryDisplay from './summary-display';

interface MainPanelProps {
  selectedClass: Class | null;
}

const initialState = {
  summary: null,
  error: null,
};

function SubmitButton() {
  const { pending } = useFormStatus();
  return (
    <Button type="submit" disabled={pending} className="w-full sm:w-auto" size="lg">
      <Wand2 className="mr-2 h-5 w-5" />
      {pending ? 'Generating...' : 'Generate Summary'}
    </Button>
  );
}

export default function MainPanel({ selectedClass }: MainPanelProps) {
  const { toast } = useToast();
  const [state, formAction] = useActionState(generateSummaryAction, initialState);

  const [pdfText, setPdfText] = React.useState('');
  const [audioTranscription, setAudioTranscription] = React.useState('');
  const [userNotes, setUserNotes] = React.useState('');
  
  const { pending } = useFormStatus();

  React.useEffect(() => {
    if (state.error) {
      toast({
        variant: 'destructive',
        title: 'Error',
        description: state.error,
      });
    }
  }, [state.error, toast]);

  // Reset inputs when class changes
  React.useEffect(() => {
    setPdfText('');
    setAudioTranscription('');
    setUserNotes('');
    // We can't reset form state directly here, but it will be cleared on next generation.
  }, [selectedClass]);

  if (!selectedClass) {
    return <EmptyState />;
  }

  return (
    <div className="flex h-full flex-col p-4 md:p-6 lg:p-8">
      <header className="mb-6 flex items-center justify-between">
        <div>
            <h1 className="font-headline text-3xl font-bold text-foreground md:text-4xl">
              {selectedClass.name}
            </h1>
            <p className="text-muted-foreground">
              Combine PDFs, recordings, and notes into a single summary.
            </p>
        </div>
      </header>

      <form action={formAction} className="flex flex-1 flex-col gap-6">
        <input type="hidden" name="pdfText" value={pdfText} />
        <input type="hidden" name="audioTranscription" value={audioTranscription} />
        <input type="hidden" name="userNotes" value={userNotes} />
        
        <div className="grid flex-1 grid-cols-1 gap-6 lg:grid-cols-2">
          <InputPanel
            pdfText={pdfText}
            onPdfTextChange={setPdfText}
            audioTranscription={audioTranscription}
            onAudioTranscriptionChange={setAudioTranscription}
            userNotes={userNotes}
            onUserNotesChange={setUserNotes}
          />
          <SummaryDisplay summary={state.summary} isLoading={pending} />
        </div>
        
        <div className="mt-auto flex justify-end pt-6 border-t">
          <SubmitButton />
        </div>
      </form>
    </div>
  );
}
