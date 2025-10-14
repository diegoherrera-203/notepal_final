import Image from 'next/image';
import { PlaceHolderImages } from '@/lib/placeholder-images';

export default function EmptyState() {
  const emptyStateImage = PlaceHolderImages.find(img => img.id === 'empty-state-1');
  
  return (
    <div className="relative flex h-full items-center justify-center overflow-hidden bg-background">
       {emptyStateImage && (
         <Image
            src={emptyStateImage.imageUrl}
            alt={emptyStateImage.description}
            fill
            className="object-cover opacity-20"
            data-ai-hint={emptyStateImage.imageHint}
         />
       )}
      <div className="relative z-10 text-center p-8 rounded-lg bg-background/80 backdrop-blur-sm max-w-lg shadow-lg border">
        <h2 className="font-headline text-3xl font-bold">Welcome to NotePal</h2>
        <p className="mt-2 text-muted-foreground">
          Select a class from the sidebar to view your notes, or create a new class to get started.
        </p>
      </div>
    </div>
  );
}
