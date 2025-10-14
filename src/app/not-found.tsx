import Link from 'next/link';
import { Button } from '@/components/ui/button';
import { NotebookPen } from 'lucide-react';

export default function NotFound() {
  return (
    <div className="flex min-h-screen flex-col items-center justify-center bg-background text-center">
      <div className="space-y-4">
        <div className="inline-flex items-center justify-center rounded-full bg-primary/10 p-4">
            <NotebookPen className="h-12 w-12 text-primary" />
        </div>
        <h1 className="font-headline text-4xl font-bold tracking-tighter sm:text-5xl">Page Not Found</h1>
        <p className="max-w-md text-muted-foreground">
          Oops! It seems like you've scribbled on the wrong page. Let's get you back to your notes.
        </p>
        <Button asChild>
          <Link href="/">Return Home</Link>
        </Button>
      </div>
    </div>
  );
}
