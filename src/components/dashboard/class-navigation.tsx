'use client';

import * as React from 'react';
import {
  SidebarMenu,
  SidebarMenuItem,
  SidebarMenuButton,
  SidebarGroup,
} from '@/components/ui/sidebar';
import type { Class } from '@/lib/data';
import { Atom, Book, FlaskConical, PlusCircle } from 'lucide-react';
import { Button } from '../ui/button';

interface ClassNavigationProps {
  classes: Class[];
  selectedClass: Class | null;
  onSelectClass: (classItem: Class) => void;
  onCreateClass: () => void;
}

const ICONS: { [key: string]: React.ElementType } = {
  Book,
  Atom,
  FlaskConical,
};

export default function ClassNavigation({
  classes,
  selectedClass,
  onSelectClass,
  onCreateClass,
}: ClassNavigationProps) {
  return (
    <SidebarGroup>
      <div className="flex items-center justify-between pb-2 pl-2">
         <h2 className="text-sm font-medium text-muted-foreground">Classes</h2>
         <Button variant="ghost" size="icon" onClick={onCreateClass} className="h-7 w-7">
            <PlusCircle className="h-4 w-4" />
            <span className="sr-only">New Class</span>
         </Button>
      </div>

      <SidebarMenu>
        {classes.map(classItem => {
          const Icon = ICONS[classItem.icon as string] || Book;
          return (
            <SidebarMenuItem key={classItem.id}>
              <SidebarMenuButton
                onClick={() => onSelectClass(classItem)}
                isActive={selectedClass?.id === classItem.id}
                tooltip={classItem.name}
              >
                <Icon />
                <span>{classItem.name}</span>
              </SidebarMenuButton>
            </SidebarMenuItem>
          );
        })}
      </SidebarMenu>
    </SidebarGroup>
  );
}
