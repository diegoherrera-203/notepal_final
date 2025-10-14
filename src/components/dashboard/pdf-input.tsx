'use client';
import * as React from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { UploadCloud, File, X, Loader2 } from 'lucide-react';
import { getDocument, GlobalWorkerOptions, version } from 'pdfjs-dist';

interface PdfInputProps {
  value: string;
  onChange: (value: string) => void;
  isReadOnly?: boolean;
}

export default function PdfInput({ value, onChange, isReadOnly = false }: PdfInputProps) {
  const [files, setFiles] = React.useState<File[]>([]);
  const [isLoading, setIsLoading] = React.useState(false);
  const fileInputRef = React.useRef<HTMLInputElement>(null);

  React.useEffect(() => {
    // Set workerSrc to avoid issues with Next.js.
    if (typeof window !== 'undefined') {
        GlobalWorkerOptions.workerSrc = `//cdnjs.cloudflare.com/ajax/libs/pdf.js/${version}/pdf.worker.mjs`;
    }
  }, []);
  
  React.useEffect(() => {
    if (value === '') {
        setFiles([]);
    }
  }, [value]);

  const handleFileChange = async (event: React.ChangeEvent<HTMLInputElement>) => {
    const selectedFiles = event.target.files;
    if (selectedFiles && selectedFiles.length > 0) {
      const newFiles = Array.from(selectedFiles);
      setFiles(prev => [...prev, ...newFiles]);
      setIsLoading(true);
      
      let allText = value; // Start with existing text
      try {
        for (const file of newFiles) {
          const arrayBuffer = await file.arrayBuffer();
          const typedArray = new Uint8Array(arrayBuffer);
          const pdf = await getDocument(typedArray).promise;
          let fileText = `--- START OF ${file.name} ---\n\n`;
          for (let i = 1; i <= pdf.numPages; i++) {
            const page = await pdf.getPage(i);
            const textContent = await page.getTextContent();
            const pageText = textContent.items.map((item: any) => item.str).join(' ');
            fileText += pageText + '\n\n';
          }
          fileText += `--- END OF ${file.name} ---\n\n`;
          allText += fileText;
        }
        onChange(allText);
      } catch (error) {
        console.error('Error parsing PDFs:', error);
        onChange(value + '\nError parsing one or more PDFs. Please try again.');
      } finally {
        setIsLoading(false);
      }
    }
  };

  const handleRemoveAllFiles = () => {
    setFiles([]);
    onChange(''); 
    if (fileInputRef.current) {
      fileInputRef.current.value = '';
    }
  };

  return (
    <Card className="h-full">
      <CardHeader>
        <CardTitle>PDF Upload</CardTitle>
        <CardDescription>
          Upload one or more PDF files and we'll extract the text.
        </CardDescription>
      </CardHeader>
      <CardContent className="flex flex-col gap-4">
        <input
          type="file"
          accept="application/pdf"
          ref={fileInputRef}
          onChange={handleFileChange}
          className="hidden"
          disabled={isLoading || isReadOnly}
          multiple
        />
        <div
          className={`flex h-32 flex-col items-center justify-center rounded-lg border-2 border-dashed border-border text-center ${isReadOnly ? 'bg-muted/50' : 'cursor-pointer hover:bg-muted'}`}
          onClick={() => !isReadOnly && fileInputRef.current?.click()}
        >
          {isLoading ? (
            <>
              <Loader2 className="h-8 w-8 animate-spin text-muted-foreground" />
              <p className="mt-2 text-sm text-muted-foreground">Extracting Text...</p>
            </>
          ) : isReadOnly ? (
             <>
              <File className="h-8 w-8 text-muted-foreground" />
              <p className="mt-2 text-sm text-muted-foreground">
                Viewing existing note content.
              </p>
             </>
          ): (
            <>
              <UploadCloud className="h-8 w-8 text-muted-foreground" />
              <p className="mt-2 text-sm text-muted-foreground">
                Click or drag to upload PDFs
              </p>
              <p className="text-xs text-muted-foreground/80">Max file size per file: 10MB</p>
            </>
          )}
        </div>
        
        {files.length > 0 && (
            <div className="space-y-2">
                <div className="flex justify-between items-center">
                    <h4 className="text-sm font-medium">Uploaded Files</h4>
                     {!isReadOnly && <Button
                        type="button"
                        variant="ghost"
                        size="sm"
                        onClick={handleRemoveAllFiles}
                        className="text-destructive hover:text-destructive"
                        disabled={isLoading}
                        >
                            <X className="h-4 w-4 mr-1" />
                            Remove all
                        </Button>}
                </div>
                <div className="space-y-2 max-h-24 overflow-y-auto pr-2">
                    {files.map((file, index) => (
                        <div key={index} className="flex items-center justify-between rounded-lg border bg-muted/50 p-2">
                            <div className="flex items-center gap-2 overflow-hidden">
                                <File className="h-5 w-5 text-primary flex-shrink-0" />
                                <span className="text-sm font-medium truncate">{file.name}</span>
                            </div>
                        </div>
                    ))}
                </div>
            </div>
        )}

        <textarea
            id="pdfText"
            name="pdfText"
            value={value}
            readOnly
            className="hidden"
          />
      </CardContent>
    </Card>
  );
}
