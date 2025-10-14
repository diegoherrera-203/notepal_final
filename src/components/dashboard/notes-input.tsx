import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Textarea } from '@/components/ui/textarea';
import { Label } from '@/components/ui/label';

interface NotesInputProps {
  value: string;
  onChange: (value: string) => void;
  isReadOnly?: boolean;
}

export default function NotesInput({ value, onChange, isReadOnly = false }: NotesInputProps) {
  return (
    <Card className="h-full flex flex-col">
      <CardHeader>
        <CardTitle>Your Notes</CardTitle>
        <CardDescription>
          Add your own thoughts, questions, and key points here.
        </CardDescription>
      </CardHeader>
      <CardContent className="flex-1">
        <div className="grid w-full gap-1.5 h-full">
          <Label htmlFor="userNotes" className="sr-only">
            User Notes
          </Label>
          <Textarea
            id="userNotes"
            name="userNotes"
            placeholder="Start typing your notes..."
            className="min-h-[300px] flex-1 lg:min-h-full"
            value={value}
            onChange={(e) => onChange(e.target.value)}
            readOnly={isReadOnly}
          />
        </div>
      </CardContent>
    </Card>
  );
}
