'use client';

import * as React from 'react';
import {
  SidebarProvider,
  Sidebar,
  SidebarInset,
  SidebarHeader,
  SidebarContent,
  SidebarFooter,
  SidebarTrigger,
  SidebarRail,
} from '@/components/ui/sidebar';
import ClassNavigation from '@/components/dashboard/class-navigation';
import MainPanel from '@/components/dashboard/main-panel';
import type { Class } from '@/lib/data';
import { MOCK_CLASSES } from '@/lib/data';
import Logo from './logo';
import { Button } from '../ui/button';
import { PlusCircle, UserCircle } from 'lucide-react';
import { Separator } from '../ui/separator';

export default function AppLayout() {
  const [selectedClass, setSelectedClass] = React.useState<Class | null>(MOCK_CLASSES[0] || null);
  const [classes, setClasses] = React.useState<Class[]>(MOCK_CLASSES);

  const handleCreateClass = () => {
    const newClassName = `New Class ${classes.filter(c => c.name.startsWith("New Class")).length + 1}`;
    const newClass: Class = {
      id: `new-class-${Date.now()}`,
      name: newClassName,
      icon: 'Book', // default icon
      notes: [],
    };
    setClasses(prev => [...prev, newClass]);
    setSelectedClass(newClass);
  };


  return (
    <SidebarProvider>
      <Sidebar>
        <SidebarHeader>
          <div className="flex h-10 items-center gap-2">
            <SidebarTrigger className="flex-0 md:hidden" />
            <Logo />
          </div>
        </SidebarHeader>
        <SidebarContent>
          <ClassNavigation 
            classes={classes} 
            selectedClass={selectedClass} 
            onSelectClass={setSelectedClass}
            onCreateClass={handleCreateClass}
          />
        </SidebarContent>
        <SidebarFooter className="p-2">
            <Separator className="mb-2" />
            <Button variant="ghost" className="w-full justify-start gap-2">
                <UserCircle className="h-5 w-5" />
                <span className="font-semibold">Account</span>
            </Button>
        </SidebarFooter>
      </Sidebar>
      <SidebarRail />
      <SidebarInset>
        <MainPanel selectedClass={selectedClass} key={selectedClass?.id} />
      </SidebarInset>
    </SidebarProvider>
  );
}
