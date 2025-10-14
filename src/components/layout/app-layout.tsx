'use client';

import * as React from 'react';
import {
  SidebarProvider,
  Sidebar,
  SidebarHeader,
  SidebarContent,
  SidebarFooter,
} from '@/components/ui/sidebar';
import ClassNavigation from '@/components/dashboard/class-navigation';
import MainPanel from '@/components/dashboard/main-panel';
import type { Class } from '@/lib/data';
import { MOCK_CLASSES } from '@/lib/data';
import Logo from './logo';
import { Button } from '../ui/button';
import { UserCircle, LogOut } from 'lucide-react';
import { Separator } from '../ui/separator';

export default function AppLayout() {
  const [selectedClass, setSelectedClass] = React.useState<Class | null>(null);
  const [classes, setClasses] = React.useState<Class[]>(MOCK_CLASSES);

  // Select the first class by default on initial load
  React.useEffect(() => {
    if (classes.length > 0) {
      setSelectedClass(classes[0]);
    }
  }, []);

  const handleCreateClass = (newClass: Class) => {
    setClasses(prev => [...prev, newClass]);
    setSelectedClass(newClass);
  };

  const handleUpdateClass = (updatedClass: Class) => {
    setClasses(prev => prev.map(c => c.id === updatedClass.id ? updatedClass : c));
    if (selectedClass?.id === updatedClass.id) {
        setSelectedClass(updatedClass);
    }
  };

  const handleDeleteClass = (classId: string) => {
    const newClasses = classes.filter(c => c.id !== classId);
    setClasses(newClasses);
    if(selectedClass?.id === classId) {
        setSelectedClass(newClasses.length > 0 ? newClasses[0] : null);
    }
  }

  return (
    <SidebarProvider>
      <div className="flex min-h-screen bg-background">
        <Sidebar
          collapsible="icon"
          variant="sidebar"
          className="border-r border-border/50"
        >
          <SidebarHeader>
            <Logo />
          </SidebarHeader>
          <SidebarContent>
            <ClassNavigation 
              classes={classes} 
              selectedClass={selectedClass} 
              onSelectClass={setSelectedClass}
              onCreateClass={handleCreateClass}
              onUpdateClass={handleUpdateClass}
              onDeleteClass={handleDeleteClass}
            />
          </SidebarContent>
          <SidebarFooter>
              <Separator className="my-2" />
              <div className="flex flex-col gap-2 p-2">
                <Button variant="ghost" className="w-full justify-start gap-2 text-muted-foreground hover:text-foreground">
                    <UserCircle className="h-5 w-5" />
                    <span>Account</span>
                </Button>
                <Button variant="ghost" className="w-full justify-start gap-2 text-muted-foreground hover:text-foreground">
                    <LogOut className="h-5 w-5" />
                    <span>Log Out</span>
                </Button>
              </div>
          </SidebarFooter>
        </Sidebar>
        <main className="flex-1">
          <MainPanel selectedClass={selectedClass} onUpdateClass={handleUpdateClass} key={selectedClass?.id} />
        </main>
      </div>
    </SidebarProvider>
  );
}
