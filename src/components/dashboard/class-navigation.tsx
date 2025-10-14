'use client';

import * as React from 'react';
import { SidebarMenu, SidebarMenuItem, SidebarMenuButton, SidebarGroup, SidebarGroupLabel, SidebarMenuAction, useSidebar } from '@/components/ui/sidebar';
import type { Class } from '@/lib/data';
import { Atom, Book, Dna, FlaskConical, Languages, Milestone, PlusCircle, Settings, Trash2 } from 'lucide-react';
import { ClassForm, ICONS as CLASS_ICONS } from './class-form';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu"
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from "@/components/ui/alert-dialog"

interface ClassNavigationProps {
  classes: Class[];
  selectedClass: Class | null;
  onSelectClass: (classItem: Class) => void;
  onCreateClass: (newClass: Class) => void;
  onUpdateClass: (updatedClass: Class) => void;
  onDeleteClass: (classId: string) => void;
}

const ICONS: { [key: string]: React.ElementType } = {
  Book,
  Atom,
  FlaskConical,
  Languages,
  Milestone,
  Dna,
};

export default function ClassNavigation({
  classes,
  selectedClass,
  onSelectClass,
  onCreateClass,
  onUpdateClass,
  onDeleteClass,
}: ClassNavigationProps) {
  const { state } = useSidebar();
  const [isFormOpen, setIsFormOpen] = React.useState(false);
  const [editingClass, setEditingClass] = React.useState<Class | null>(null);
  const [deletingClass, setDeletingClass] = React.useState<Class | null>(null);

  const handleEdit = (classItem: Class) => {
    setEditingClass(classItem);
    setIsFormOpen(true);
  };

  const handleCreateNew = () => {
    setEditingClass(null);
    setIsFormOpen(true);
  };

  const handleFormSubmit = (data: Omit<Class, 'id' | 'notes'>) => {
    if (editingClass) {
      onUpdateClass({ ...editingClass, ...data });
    } else {
      onCreateClass({
        id: `class-${Date.now()}`,
        notes: [],
        ...data,
      });
    }
    setIsFormOpen(false);
    setEditingClass(null);
  };
  
  const handleDeleteConfirm = () => {
    if (deletingClass) {
        onDeleteClass(deletingClass.id);
        setDeletingClass(null);
    }
  }

  return (
    <>
      <SidebarGroup>
        <SidebarGroupLabel asChild>
          <div className="flex items-center justify-between">
            <span className="group-data-[state=collapsed]:hidden">Classes</span>
            <button onClick={handleCreateNew} className="p-1 rounded-md hover:bg-sidebar-accent">
              <PlusCircle className="h-4 w-4" />
              <span className="sr-only">New Class</span>
            </button>
          </div>
        </SidebarGroupLabel>

        <SidebarMenu>
          {classes.map(classItem => {
            const Icon = ICONS[classItem.icon as string] || Book;
            return (
              <SidebarMenuItem key={classItem.id}>
                <SidebarMenuButton
                  size="lg"
                  onClick={() => onSelectClass(classItem)}
                  isActive={selectedClass?.id === classItem.id}
                  tooltip={classItem.name}
                >
                  <Icon />
                  <span>{classItem.name}</span>
                </SidebarMenuButton>
                 {state === 'expanded' && (
                    <DropdownMenu>
                      <DropdownMenuTrigger asChild>
                          <SidebarMenuAction showOnHover>
                            <Settings />
                            <span className="sr-only">Class Settings</span>
                          </SidebarMenuAction>
                      </DropdownMenuTrigger>
                       <DropdownMenuContent side="right" align="start">
                          <DropdownMenuItem onClick={() => handleEdit(classItem)}>
                            <Settings className="mr-2" />
                            Edit Class
                          </DropdownMenuItem>
                          <DropdownMenuItem onClick={() => setDeletingClass(classItem)} className="text-destructive focus:text-destructive focus:bg-destructive/10">
                            <Trash2 className="mr-2" />
                            Delete Class
                          </DropdownMenuItem>
                        </DropdownMenuContent>
                    </DropdownMenu>
                 )}
              </SidebarMenuItem>
            );
          })}
        </SidebarMenu>
      </SidebarGroup>

      <ClassForm
        isOpen={isFormOpen}
        onOpenChange={setIsFormOpen}
        onSubmit={handleFormSubmit}
        defaultValues={editingClass}
      />
      
      <AlertDialog open={!!deletingClass} onOpenChange={() => setDeletingClass(null)}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Are you sure?</AlertDialogTitle>
            <AlertDialogDescription>
              This will permanently delete the class "{deletingClass?.name}" and all its notes. This action cannot be undone.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>Cancel</AlertDialogCancel>
            <AlertDialogAction onClick={handleDeleteConfirm} className="bg-destructive text-destructive-foreground hover:bg-destructive/90">Delete</AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>

    </>
  );
}
