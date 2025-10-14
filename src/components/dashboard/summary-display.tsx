
'use client';

import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Skeleton } from '@/components/ui/skeleton';
import { Wand2, ClipboardCopy, Check } from 'lucide-react';
import React from 'react';
import { ScrollArea } from '../ui/scroll-area';
import { Button } from '../ui/button';
import { useToast } from '@/hooks/use-toast';

interface SummaryDisplayProps {
  summary: string | null;
  isLoading: boolean;
}

const LoadingState = () => (
    <div className="space-y-4">
        <Skeleton className="h-6 w-3/4" />
        <div className="space-y-2">
            <Skeleton className="h-4 w-full" />
            <Skeleton className="h-4 w-full" />
            <Skeleton className="h-4 w-5/6" />
            <Skeleton className="h-4 w-full" />
            <Skeleton className="h-4 w-4/6" />
        </div>
         <div className="space-y-2 pt-4">
            <Skeleton className="h-4 w-full" />
            <Skeleton className="h-4 w-5/6" />
            <Skeleton className="h-4 w-full" />
        </div>
    </div>
)


export default function SummaryDisplay({ summary, isLoading }: SummaryDisplayProps) {
  const [hasCopied, setHasCopied] = React.useState(false);
  const { toast } = useToast();

  const handleCopy = () => {
    if (summary) {
        navigator.clipboard.writeText(summary)
        .then(() => {
          setHasCopied(true);
          setTimeout(() => setHasCopied(false), 2000);
        })
        .catch(err => {
            console.error('Failed to copy text: ', err);
            toast({
                variant: 'destructive',
                title: 'Error',
                description: 'Failed to copy summary to clipboard.',
            });
        });
    }
  };

  const renderMarkdown = (text: string) => {
    if (!text) return { __html: '' };

    const processLine = (line: string) => {
      return line
        .replace(/\*\*(.*?)\*\*/g, '<strong>$1</strong>')
        .replace(/\*(.*?)\*/g, '<em>$1</em>');
    };
    
    const lines = text.split('\n');
    let html = '';
    let inList = false;

    for (const line of lines) {
        const trimmedLine = line.trim();

        if (trimmedLine.startsWith('# ')) {
            if (inList) { html += '</ul>'; inList = false; }
            html += `<h1 class="font-headline text-2xl font-bold mt-8 mb-4 border-b pb-2">${processLine(trimmedLine.substring(2))}</h1>`;
        } else if (trimmedLine.startsWith('## ')) {
            if (inList) { html += '</ul>'; inList = false; }
            html += `<h2 class="font-headline text-xl font-bold mt-6 mb-3 border-b pb-2">${processLine(trimmedLine.substring(3))}</h2>`;
        } else if (trimmedLine.startsWith('### ')) {
            if (inList) { html += '</ul>'; inList = false; }
            html += `<h3 class="font-headline text-lg font-semibold mt-4 mb-2">${processLine(trimmedLine.substring(4))}</h3>`;
        } else if (trimmedLine.startsWith('- ')) {
            if (!inList) { html += '<ul class="list-disc pl-5 space-y-1 my-2">'; inList = true; }
            html += `<li class="leading-relaxed">${processLine(trimmedLine.substring(2))}</li>`;
        } else if (trimmedLine.length > 0) {
            if (inList) { html += '</ul>'; inList = false; }
            html += `<p class="leading-relaxed my-2">${processLine(trimmedLine)}</p>`;
        } else {
             if (inList) { html += '</ul>'; inList = false; }
        }
    }

    if (inList) {
        html += '</ul>';
    }
    
    return { __html: html };
  };


  return (
    <Card className="h-full flex flex-col">
      <CardHeader>
        <div className="flex items-center justify-between">
            <CardTitle className="flex items-center gap-2">
                <Wand2 className="text-primary" />
                AI Summary
            </CardTitle>
            {summary && !isLoading && (
                <Button variant="ghost" size="sm" onClick={handleCopy}>
                    {hasCopied ? <Check className="h-4 w-4 text-green-500" /> : <ClipboardCopy className="h-4 w-4" />}
                    <span className="ml-2">{hasCopied ? 'Copied!' : 'Copy'}</span>
                </Button>
            )}
        </div>
        <CardDescription>
          A synthesized summary from your provided content will appear here.
        </CardDescription>
      </CardHeader>
      <CardContent className="flex-1 overflow-hidden">
        <ScrollArea className="h-full pr-4">
            {isLoading ? (
            <LoadingState />
            ) : summary ? (
            <div 
                className="prose prose-sm dark:prose-invert max-w-none text-foreground prose-p:font-body"
                dangerouslySetInnerHTML={renderMarkdown(summary)}
            />
            ) : (
            <div className="flex h-[300px] items-center justify-center rounded-lg border border-dashed bg-muted/50 p-8 text-center text-muted-foreground">
                <p>Your generated summary will be displayed here once you provide some content and click "Generate & Save Note".</p>
            </div>
            )}
        </ScrollArea>
      </CardContent>
    </Card>
  );
}
