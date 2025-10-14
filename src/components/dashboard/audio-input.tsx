'use client';

import * as React from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Textarea } from '@/components/ui/textarea';
import { Button } from '@/components/ui/button';
import { Mic, Square, AlertCircle, MicOff, Loader2 } from 'lucide-react';
import { Label } from '../ui/label';
import { Progress } from '../ui/progress';
import { ScrollArea } from '../ui/scroll-area';

type PermissionStatus = 'prompt' | 'granted' | 'denied';

interface AudioInputProps {
  value: string;
  onChange: (value: string) => void;
  isReadOnly?: boolean;
}

export default function AudioInput({ value, onChange, isReadOnly = false }: AudioInputProps) {
  const [isRecording, setIsRecording] = React.useState(false);
  const [isTranscribing, setIsTranscribing] = React.useState(false);
  const [isSupported, setIsSupported] = React.useState(true);
  const [permission, setPermission] = React.useState<PermissionStatus>('prompt');
  const recognitionRef = React.useRef<SpeechRecognition | null>(null);
  const fullTranscriptRef = React.useRef('');

  React.useEffect(() => {
    const checkSupportAndPermissions = async () => {
      if (typeof window !== 'undefined' && ('SpeechRecognition' in window || 'webkitSpeechRecognition' in window)) {
        if (navigator.permissions) {
            try {
            const permissionStatus = await navigator.permissions.query({ name: 'microphone' as any });
            setPermission(permissionStatus.state as PermissionStatus);
            permissionStatus.onchange = () => {
                setPermission(permissionStatus.state as PermissionStatus);
            };
            } catch (error) {
            console.error("Could not check microphone permission:", error);
            }
        }
      } else {
        setIsSupported(false);
      }
    };

    checkSupportAndPermissions();
  }, []);
  
  React.useEffect(() => {
    fullTranscriptRef.current = value;
  }, [value]);

  const setupRecognition = () => {
    const SpeechRecognition = window.SpeechRecognition || window.webkitSpeechRecognition;
    const recognition = new SpeechRecognition();
    recognition.continuous = true;
    recognition.interimResults = false;
    recognition.lang = 'en-US';

    recognition.onresult = (event) => {
      let finalTranscript = '';
      for (let i = event.resultIndex; i < event.results.length; ++i) {
        if (event.results[i].isFinal) {
          finalTranscript += event.results[i][0].transcript + ' ';
        }
      }
      
      if (finalTranscript) {
          fullTranscriptRef.current += finalTranscript;
      }
    };

    recognition.onerror = (event) => {
      if (event.error === 'not-allowed' || event.error === 'service-not-allowed') {
        setPermission('denied');
        setIsRecording(false);
        setIsTranscribing(false);
      } else if (event.error !== 'no-speech') {
        console.error(`Speech recognition error: ${event.error}`);
        setIsRecording(false);
        setIsTranscribing(false);
      }
    };
    
    recognition.onend = () => {
        setIsRecording(false);
        setIsTranscribing(true);
        // Simulate transcription processing time
        setTimeout(() => {
            onChange(fullTranscriptRef.current.trim());
            setIsTranscribing(false);
        }, 500); // Give it a moment to feel like it's processing
    }

    recognitionRef.current = recognition;
  }

  const startRecording = () => {
    if (!recognitionRef.current) {
        setupRecognition();
    }
    
    if (recognitionRef.current) {
        fullTranscriptRef.current = value;
        onChange(value);
        try {
            recognitionRef.current.start();
            setIsRecording(true);
        } catch(e) {
            console.error("Could not start recording: ", e);
        }
    }
  }

  const stopRecording = () => {
      if (recognitionRef.current) {
          recognitionRef.current.stop();
          // onend will handle the state changes
      } else {
          setIsRecording(false);
      }
  }

  const handleToggleRecording = () => {
    if (isRecording) {
      stopRecording();
    } else {
      setPermission('prompt');
      navigator.mediaDevices.getUserMedia({ audio: true })
        .then(() => {
            setPermission('granted');
            startRecording();
        })
        .catch(() => {
            setPermission('denied');
        });
    }
  };
  
  React.useEffect(() => {
    return () => {
        if (recognitionRef.current) {
            recognitionRef.current.stop();
        }
    };
  }, []);


  if (!isSupported) {
    return (
        <Card className="h-full">
            <CardHeader>
                <CardTitle>Audio Transcription</CardTitle>
            </CardHeader>
            <CardContent>
                <div className="flex flex-col items-center justify-center h-full text-center p-4 rounded-lg bg-muted text-muted-foreground">
                    <AlertCircle className="w-10 h-10 mb-4" />
                    <p className="font-semibold">Browser Not Supported</p>
                    <p className="text-sm">
                        Live audio transcription is not supported by your browser. Please try Chrome or Safari.
                    </p>
                </div>
            </CardContent>
        </Card>
    );
  }
  
  if (permission === 'denied') {
    return (
      <Card className="h-full">
        <CardHeader>
          <CardTitle>Audio Transcription</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="flex flex-col items-center justify-center h-full text-center p-4 rounded-lg bg-muted text-muted-foreground">
            <MicOff className="w-10 h-10 mb-4" />
            <p className="font-semibold">Microphone Access Denied</p>
            <p className="text-sm">
              To use audio transcription, please enable microphone access in your browser settings and refresh the page.
            </p>
          </div>
        </CardContent>
      </Card>
    );
  }

  return (
    <Card className="h-full flex flex-col">
      <CardHeader>
        <CardTitle>Audio Transcription</CardTitle>
        <CardDescription>
          Record a lecture or your thoughts, and we'll transcribe them.
        </CardDescription>
      </CardHeader>
      <CardContent className="flex flex-col flex-1">
        <div className="flex items-center gap-4 mb-4">
          <Button type="button" onClick={handleToggleRecording} size="lg" variant={isRecording ? 'destructive' : 'default'} disabled={isTranscribing || isReadOnly}>
            {isRecording ? <Square className="mr-2" /> : <Mic className="mr-2" />}
            {isRecording ? 'Stop Recording' : 'Start Recording'}
          </Button>
          {isRecording && (
            <div className="flex items-center gap-2 text-destructive">
              <span className="relative flex h-3 w-3">
                <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-destructive opacity-75"></span>
                <span className="relative inline-flex rounded-full h-3 w-3 bg-destructive"></span>
              </span>
              <span>Recording</span>
            </div>
          )}
           {isTranscribing && (
            <div className="flex items-center gap-2 text-muted-foreground">
              <Loader2 className="h-5 w-5 animate-spin" />
              <span>Transcribing...</span>
            </div>
          )}
        </div>
        {isRecording && <Progress value={100} className="w-full h-1 mb-4 animate-pulse" />}
        <div className="grid w-full gap-1.5 flex-1">
          <Label htmlFor="audioTranscription" className="sr-only">
            Audio Transcription
          </Label>
          <ScrollArea className="h-[250px] lg:h-auto lg:flex-1 w-full rounded-md border">
            <Textarea
              id="audioTranscription"
              name="audioTranscription"
              placeholder="Your transcribed audio will appear here after recording..."
              className="flex-1 min-h-[250px] lg:min-h-full border-0 focus-visible:ring-0 focus-visible:ring-offset-0"
              value={value}
              onChange={(e) => onChange(e.target.value)}
              readOnly={isRecording || isTranscribing || isReadOnly}
            />
          </ScrollArea>
        </div>
      </CardContent>
    </Card>
  );
}
