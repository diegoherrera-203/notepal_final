import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Skeleton } from '@/components/ui/skeleton';
import { Wand2 } from 'lucide-react';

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
          <div className="prose prose-sm dark:prose-invert max-w-none text-foreground whitespace-pre-wrap font-body">
            {summary}
          </div>
        ) : (
          <div className="flex h-[300px] items-center justify-center rounded-lg border border-dashed bg-muted/50 p-8 text-center text-muted-foreground">
            <p>Your generated summary will be displayed here once you provide some content and click "Generate Summary".</p>
          </div>
        )}
      </CardContent>
    </Card>
  );
}
