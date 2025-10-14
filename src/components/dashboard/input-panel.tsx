import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { FileText, Mic, Pencil } from 'lucide-react';
import PdfInput from './pdf-input';
import AudioInput from './audio-input';
import NotesInput from './notes-input';

interface InputPanelProps {
  pdfText: string;
  onPdfTextChange: (value: string) => void;
  audioTranscription: string;
  onAudioTranscriptionChange: (value: string) => void;
  userNotes: string;
  onUserNotesChange: (value: string) => void;
  isReadOnly?: boolean;
}

export default function InputPanel({
  pdfText,
  onPdfTextChange,
  audioTranscription,
  onAudioTranscriptionChange,
  userNotes,
  onUserNotesChange,
  isReadOnly = false
}: InputPanelProps) {
  return (
    <Tabs defaultValue="notes" className="flex flex-col h-full">
      <TabsList className="mb-4 self-start">
        <TabsTrigger value="notes">
          <Pencil className="mr-2 h-4 w-4" />
          Notes
        </TabsTrigger>
        <TabsTrigger value="pdf">
          <FileText className="mr-2 h-4 w-4" />
          PDF
        </TabsTrigger>
        <TabsTrigger value="audio">
          <Mic className="mr-2 h-4 w-4" />
          Audio
        </TabsTrigger>
      </TabsList>
      <TabsContent value="notes" className="flex-1">
        <NotesInput value={userNotes} onChange={onUserNotesChange} isReadOnly={isReadOnly} />
      </TabsContent>
      <TabsContent value="pdf" className="flex-1">
        <PdfInput value={pdfText} onChange={onPdfTextChange} isReadOnly={isReadOnly} />
      </TabsContent>
      <TabsContent value="audio" className="flex-1">
        <AudioInput value={audioTranscription} onChange={onAudioTranscriptionChange} isReadOnly={isReadOnly} />
      </TabsContent>
    </Tabs>
  );
}
