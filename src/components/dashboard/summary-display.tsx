import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Skeleton } from '@/components/ui/skeleton';
import { Wand2 } from 'lucide-react';
import React from 'react';
import { ScrollArea } from '../ui/scroll-area';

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
    if (!text) return { __html: '' };

    let html = text
      .replace(/^### (.*$)/gim, '<h3>$1</h3>')
      .replace(/^## (.*$)/gim, '<h2>$1</h2>')
      .replace(/^# (.*$)/gim, '<h1>$1</h1>')
      .replace(/\*\*(.*?)\*\*/g, '<strong>$1</strong>')
      .replace(/\*(.*?)\*/g, '<em>$1</em>');
      
    const blocks = html.split('\n\n');

    const processedBlocks = blocks.map(block => {
        if (block.startsWith('- ')) {
            const listItems = block.split('\n').map(item => `<li>${item.replace('- ', '')}</li>`).join('');
            return `<ul>${listItems}</ul>`;
        }
        if (block.startsWith('<h3>') || block.startsWith('<h2>') || block.startsWith('<h1>')) {
            return block;
        }
        return `<p>${block.replace(/\n/g, '<br/>')}</p>`;
    }).join('');

    return { __html: processedBlocks };
  };

  return (
    <Card className="h-full flex flex-col">
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
            <Wand2 className="text-primary" />
            AI Summary
        </CardTitle>
        <CardDescription>
          A synthesized summary from your provided content will appear here.
        </CardDescription>
      </CardHeader>
      <CardContent className="flex-1 overflow-hidden">
        <ScrollArea className="h-full">
            {isLoading ? (
            <LoadingState />
            ) : summary ? (
            <div 
                className="prose prose-sm dark:prose-invert max-w-none text-foreground prose-h1:font-headline prose-h2:font-headline prose-h3:font-headline prose-p:font-body pr-4"
                dangerouslySetInnerHTML={renderMarkdown(summary)}
            />
            ) : (
            <div className="flex h-[300px] items-center justify-center rounded-lg border border-dashed bg-muted/50 p-8 text-center text-muted-foreground">
                <p>Your generated summary will be displayed here once you provide some content and click "Generate Summary".</p>
            </div>
            )}
        </ScrollArea>
      </CardContent>
    </Card>
  );
}
