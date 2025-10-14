import { NotebookPen } from 'lucide-react';
import { useSidebar } from '@/components/ui/sidebar';

export default function Logo() {
  const { state } = useSidebar();
  return (
    <div className="flex items-center gap-2.5 p-2 h-14" aria-label="NotePal Logo">
      <NotebookPen className="h-7 w-7 text-primary shrink-0" />
      <h1
        className="font-headline text-2xl font-bold text-foreground transition-opacity duration-200 group-data-[state=collapsed]:opacity-0"
      >
        NotePal
      </h1>
    </div>
  );
}
