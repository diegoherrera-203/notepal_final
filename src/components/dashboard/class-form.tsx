'use client';
import * as React from 'react';
import { useForm, Controller } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogFooter,
} from '@/components/ui/dialog';
import {
  Form,
  FormControl,
  FormDescription,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from '@/components/ui/form';
import { RadioGroup, RadioGroupItem } from '@/components/ui/radio-group';
import { Atom, Book, Dna, FlaskConical, Languages, Milestone } from 'lucide-react';

const classFormSchema = z.object({
  name: z.string().min(2, {
    message: 'Class name must be at least 2 characters.',
  }),
  icon: z.string().min(1, { message: 'Please select an icon.' }),
});

export type ClassFormData = z.infer<typeof classFormSchema>;

export const ICONS: { [key: string]: React.ElementType } = {
  Book,
  Atom,
  FlaskConical,
  Languages,
  Milestone,
  Dna,
};

interface ClassFormProps {
  isOpen: boolean;
  onOpenChange: (isOpen: boolean) => void;
  onSubmit: (data: ClassFormData) => void;
  defaultValues?: { name: string; icon: string } | null;
}

export function ClassForm({ isOpen, onOpenChange, onSubmit, defaultValues }: ClassFormProps) {
  const form = useForm<ClassFormData>({
    resolver: zodResolver(classFormSchema),
    defaultValues: {
      name: '',
      icon: 'Book',
    },
  });
  
  React.useEffect(() => {
    if (defaultValues) {
      form.reset(defaultValues);
    } else {
      form.reset({ name: '', icon: 'Book' });
    }
  }, [defaultValues, form, isOpen]);


  const handleSubmit = (data: ClassFormData) => {
    onSubmit(data);
    form.reset();
  };

  return (
    <Dialog open={isOpen} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-[425px]">
        <DialogHeader>
          <DialogTitle>{defaultValues ? 'Edit Class' : 'Create New Class'}</DialogTitle>
          <DialogDescription>
            {defaultValues ? 'Update the details for your class.' : 'Give your new class a name and an icon.'}
          </DialogDescription>
        </DialogHeader>
        <Form {...form}>
          <form onSubmit={form.handleSubmit(handleSubmit)} className="space-y-8">
            <FormField
              control={form.control}
              name="name"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Class Name</FormLabel>
                  <FormControl>
                    <Input placeholder="e.g. Biology 101" {...field} />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />
            <FormField
              control={form.control}
              name="icon"
              render={({ field }) => (
                <FormItem className="space-y-3">
                  <FormLabel>Icon</FormLabel>
                  <FormControl>
                    <RadioGroup
                      onValueChange={field.onChange}
                      defaultValue={field.value}
                      className="flex flex-wrap gap-4"
                    >
                      {Object.entries(ICONS).map(([name, Icon]) => (
                        <FormItem key={name} className="flex items-center space-x-2 space-y-0">
                           <FormControl>
                               <RadioGroupItem value={name} id={name} className="sr-only" />
                           </FormControl>
                           <FormLabel htmlFor={name} className={`flex h-12 w-12 cursor-pointer items-center justify-center rounded-lg border-2 ${field.value === name ? 'border-primary' : 'border-border'} hover:border-primary/80`}>
                               <Icon className={`h-6 w-6 ${field.value === name ? 'text-primary' : 'text-muted-foreground'}`} />
                           </FormLabel>
                        </FormItem>
                      ))}
                    </RadioGroup>
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />
             <DialogFooter>
                 <Button type="button" variant="ghost" onClick={() => onOpenChange(false)}>Cancel</Button>
                <Button type="submit">{defaultValues ? 'Save Changes' : 'Create Class'}</Button>
            </DialogFooter>
          </form>
        </Form>
      </DialogContent>
    </Dialog>
  );
}
