import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Skeleton } from '@/components/ui/skeleton';
import { Wand2 } from 'lucide-react';
import React from 'react';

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
  // A simple markdown to HTML converter
  const renderMarkdown = (text: string) => {
    let html = text
      .replace(/^### (.*$)/gim, '<h3>$1</h3>')
      .replace(/^## (.*$)/gim, '<h2>$1</h2>')
      .replace(/^# (.*$)/gim, '<h1>$1</h1>')
      .replace(/\*\*(.*?)\*\*/g, '<strong>$1</strong>')
      .replace(/\*(.*?)\*/g, '<em>$1</em>');

    // Handle lists and paragraphs
    const blocks = html.split('\n\n');
    const processedBlocks = blocks.map(block => {
      const lines = block.split('\n');
      const isList = lines.every(line => line.trim().startsWith('- ') || line.trim().startsWith('* '));

      if (isList) {
        const listItems = lines.map(line => `<li>${line.trim().substring(2)}</li>`).join('');
        return `<ul>${listItems}</ul>`;
      }
      
      // Wrap non-tagged blocks in paragraphs
      if (!block.trim().startsWith('<h')) {
        return `<p>${block}</p>`;
      }
      return block;
    });

    html = processedBlocks.join('');

    return { __html: html };
  };

  return (
    <Card className="h-full">
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
            <Wand2 className="text-primary" />
            AI Summary
        </CardTitle>
        <CardDescription>
          A synthesized summary from your provided content will appear here.
        </CardDescription>
      </CardHeader>
      <CardContent>
        {isLoading ? (
          <LoadingState />
        ) : summary ? (
          <div 
            className="prose prose-sm dark:prose-invert max-w-none text-foreground prose-h1:font-headline prose-h2:font-headline prose-h3:font-headline prose-p:font-body"
            dangerouslySetInnerHTML={renderMarkdown(summary)}
          />
        ) : (
          <div className="flex h-[300px] items-center justify-center rounded-lg border border-dashed bg-muted/50 p-8 text-center text-muted-foreground">
            <p>Your generated summary will be displayed here once you provide some content and click "Generate Summary".</p>
          </div>
        )}
      </CardContent>
    </Card>
  );
}
