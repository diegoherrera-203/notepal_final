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
    let html = text;
    // Headers
    html = html.replace(/^### (.*$)/gim, '<h3 class="font-headline text-lg mt-4 mb-2">$1</h3>');
    html = html.replace(/^## (.*$)/gim, '<h2 class="font-headline text-xl mt-6 mb-3 border-b pb-2">$1</h2>');
    html = html.replace(/^# (.*$)/gim, '<h1 class="font-headline text-2xl mt-8 mb-4 border-b pb-2">$1</h1>');
    // Bold
    html = html.replace(/\*\*(.*?)\*\*/g, '<strong>$1</strong>');
    // Italics
    html = html.replace(/\*(.*?)\*/g, '<em>$1</em>');
    // Lists
    html = html.replace(/^\s*[-*] (.*$)/gim, '<li class="ml-4">$1</li>');
    html = html.replace(/<\/li>\s*<li/g, '</li><li'); // Fix spacing between list items
    html = html.replace(/(<li.*?>.*?<\/li>)/gs, '<ul>$1</ul>');
     // Replace isolated <ul> tags around each <li> with a single <ul> wrapper
    html = html.replace(/<\/ul>\s*<ul>/g, '');


    // Paragraphs
    html = html.split('\n\n').map(p => {
      if (p.trim().startsWith('<')) return p; // Don't wrap existing HTML elements
      return p ? `<p>${p}</p>` : '';
    }).join('');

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
            className="prose prose-sm dark:prose-invert max-w-none text-foreground font-body"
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
