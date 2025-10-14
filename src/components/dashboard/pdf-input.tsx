import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Textarea } from '@/components/ui/textarea';
import { Label } from '@/components/ui/label';

interface PdfInputProps {
  value: string;
  onChange: (value: string) => void;
}

export default function PdfInput({ value, onChange }: PdfInputProps) {
  return (
    <Card className="h-full">
      <CardHeader>
        <CardTitle>PDF Content</CardTitle>
        <CardDescription>
          Paste the text from your PDF document below.
        </CardDescription>
      </CardHeader>
      <CardContent>
        <div className="grid w-full gap-1.5">
          <Label htmlFor="pdfText" className="sr-only">
            PDF Content
          </Label>
          <Textarea
            id="pdfText"
            name="pdfText"
            placeholder="Paste your PDF text here..."
            className="min-h-[300px] flex-1 lg:min-h-[400px]"
            value={value}
            onChange={(e) => onChange(e.target.value)}
          />
        </div>
      </CardContent>
    </Card>
  );
}
