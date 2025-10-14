'use client';

import * as React from 'react';
import { useActionState } from 'react';
import { useFormStatus } from 'react-dom';
import { generateSummaryAction, FormState } from '@/app/actions';
import { useToast } from '@/hooks/use-toast';
import type { Class, Note } from '@/lib/data';

import { Button } from '@/components/ui/button';
import { PlusCircle, Wand2, Save } from 'lucide-react';
import EmptyState from './empty-state';
import InputPanel from './input-panel';
import SummaryDisplay from './summary-display';
import { ScrollArea } from '../ui/scroll-area';
import { Card } from '../ui/card';
import { format } from 'date-fns';
import { Input } from '../ui/input';

const initialState: FormState = {
  note: null,
  error: null,
};

function SubmitButton({ isEditing }: { isEditing: boolean }) {
  const { pending } = useFormStatus();
  return (
    <Button type="submit" disabled={pending} className="w-full sm:w-auto" size="lg">
      {isEditing ? (
        <>
          <Wand2 className="mr-2 h-5 w-5" />
          {pending ? 'Regenerating...' : 'Regenerate Summary'}
        </>
      ) : (
        <>
          <Save className="mr-2 h-5 w-5" />
          {pending ? 'Saving...' : 'Generate & Save Note'}
        </>
      )}
    </Button>
  );
}

interface NoteListProps {
    notes: Note[];
    selectedNote: Note | null;
    onSelectNote: (note: Note | null) => void;
}

function NoteList({ notes, selectedNote, onSelectNote }: NoteListProps) {
    return (
        <Card className="w-full md:w-64 flex flex-col">
            <div className="p-4 border-b">
                <Button variant="outline" className="w-full" onClick={() => onSelectNote(null)}>
                    <PlusCircle className="mr-2 h-4 w-4" />
                    New Note
                </Button>
            </div>
            <ScrollArea className="flex-1">
                <div className="p-2">
                    {notes.sort((a,b) => b.createdAt.getTime() - a.createdAt.getTime()).map(note => (
                        <button 
                            key={note.id}
                            onClick={() => onSelectNote(note)}
                            className={`w-full text-left p-3 rounded-md hover:bg-muted ${selectedNote?.id === note.id ? 'bg-muted' : ''}`}
                        >
                            <p className="font-semibold truncate">{note.title}</p>
                            <p className="text-xs text-muted-foreground">{format(note.createdAt, "PPP")}</p>
                        </button>
                    ))}
                </div>
            </ScrollArea>
        </Card>
    )
}


interface MainPanelProps {
  selectedClass: Class | null;
  onUpdateClass: (updatedClass: Class) => void;
}

export default function MainPanel({ selectedClass, onUpdateClass }: MainPanelProps) {
  const { toast } = useToast();
  const [state, formAction] = useActionState(generateSummaryAction, initialState);
  const [selectedNote, setSelectedNote] = React.useState<Note | null>(null);

  const [pdfText, setPdfText] = React.useState('');
  const [audioTranscription, setAudioTranscription] = React.useState('');
  const [userNotes, setUserNotes] = React.useState('');
  const [title, setTitle] = React.useState('');
  
  const formRef = React.useRef<HTMLFormElement>(null);
  const { pending } = useFormStatus();

  React.useEffect(() => {
    if (state.error) {
      toast({
        variant: 'destructive',
        title: 'Error',
        description: state.error,
      });
    }
    if (state.note && selectedClass) {
        const existingNoteIndex = selectedClass.notes.findIndex(n => n.id === state.note!.id);

        let updatedNotes: Note[];

        if (existingNoteIndex > -1) {
            // Update existing note
            updatedNotes = selectedClass.notes.map((n) => n.id === state.note!.id ? state.note! : n);
        } else {
            // Add new note
            updatedNotes = [...selectedClass.notes, state.note];
        }

        const updatedClass = {
            ...selectedClass,
            notes: updatedNotes
        }
        onUpdateClass(updatedClass);
        setSelectedNote(state.note);
    }
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [state]);
  
  const handleSelectNote = (note: Note | null) => {
    setSelectedNote(note);
    // Reset action state when note selection changes
    initialState.note = null;
    initialState.error = null;
  };

  // Reset inputs when class changes, or when creating a new note
  React.useEffect(() => {
    if (selectedNote) {
        setTitle(selectedNote.title);
        setPdfText(selectedNote.pdfText);
        setAudioTranscription(selectedNote.audioTranscription);
        setUserNotes(selectedNote.userNotes);
    } else {
        setTitle('');
        setPdfText('');
        setAudioTranscription('');
        setUserNotes('');
    }
  }, [selectedClass, selectedNote]);
  
  // Reset note selection when class changes
  React.useEffect(() => {
    setSelectedNote(null);
  }, [selectedClass]);

  if (!selectedClass) {
    return <EmptyState />;
  }

  const currentSummary = selectedNote ? selectedNote.summary : state.note?.id !== selectedNote?.id ? state.note?.summary ?? null : selectedNote?.summary ?? null;

  return (
    <div className="flex h-full flex-col">
      <header className="p-4 md:p-6 lg:p-8 flex items-center justify-between border-b shrink-0">
        <div className="w-full">
            <h1 className="font-headline text-3xl font-bold text-foreground md:text-4xl">
              {selectedClass.name}
            </h1>
            <p className="text-muted-foreground">
              {selectedNote ? "Editing Note" : "Create a new note"}
            </p>
        </div>
      </header>
    
    <div className="flex flex-1 overflow-hidden">
        <NoteList notes={selectedClass.notes} selectedNote={selectedNote} onSelectNote={handleSelectNote} />
        <div className="flex-1 flex flex-col p-4 md:p-6 lg:p-8 overflow-y-auto">
            <form action={formAction} ref={formRef} className="flex flex-1 flex-col gap-6">
                <input type="hidden" name="id" value={selectedNote?.id || ''} />
                <input type="hidden" name="pdfText" value={pdfText} />
                <input type="hidden" name="audioTranscription" value={audioTranscription} />
                <input type="hidden" name="userNotes" value={userNotes} />
                
                <Input 
                    name="title"
                    placeholder="Note Title (e.g. Lecture 1 Summary)"
                    value={title}
                    onChange={(e) => setTitle(e.target.value)}
                    className="text-lg font-semibold"
                    required
                />

                <div className="grid flex-1 grid-cols-1 gap-6 lg:grid-cols-2 min-h-0">
                <InputPanel
                    pdfText={pdfText}
                    onPdfTextChange={setPdfText}
                    audioTranscription={audioTranscription}
                    onAudioTranscriptionChange={setAudioTranscription}
                    userNotes={userNotes}
                    onUserNotesChange={setUserNotes}
                    isReadOnly={pending}
                />
                <SummaryDisplay summary={currentSummary} isLoading={pending} />
                </div>
                
                <div className="mt-auto flex justify-end pt-6 border-t">
                    <SubmitButton isEditing={!!selectedNote} />
                </div>
            </form>
        </div>
    </div>

    </div>
  );
}
