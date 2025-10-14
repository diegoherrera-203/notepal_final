'use client';

import * as React from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Textarea } from '@/components/ui/textarea';
import { Button } from '@/components/ui/button';
import { Mic, Square, AlertCircle, MicOff } from 'lucide-react';
import { Label } from '../ui/label';

type PermissionStatus = 'prompt' | 'granted' | 'denied';

interface AudioInputProps {
  value: string;
  onChange: (value: string) => void;
}

export default function AudioInput({ value, onChange }: AudioInputProps) {
  const [isRecording, setIsRecording] = React.useState(false);
  const [isSupported, setIsSupported] = React.useState(true);
  const [permission, setPermission] = React.useState<PermissionStatus>('prompt');
  const recognitionRef = React.useRef<SpeechRecognition | null>(null);
  const fullTranscriptRef = React.useRef('');

  React.useEffect(() => {
    // This effect should only run once to check for support and permissions.
    const checkSupportAndPermissions = async () => {
      if (!('SpeechRecognition' in window || 'webkitSpeechRecognition' in window)) {
        setIsSupported(false);
        return;
      }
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
    recognition.interimResults = true;
    recognition.lang = 'en-US';

    recognition.onresult = (event) => {
      let interimTranscript = '';
      let finalTranscript = '';

      for (let i = event.resultIndex; i < event.results.length; ++i) {
        if (event.results[i].isFinal) {
          finalTranscript += event.results[i][0].transcript;
        } else {
          interimTranscript += event.results[i][0].transcript;
        }
      }
      
      if (finalTranscript) {
          fullTranscriptRef.current = (fullTranscriptRef.current ? fullTranscriptRef.current + ' ' : '') + finalTranscript.trim();
      }

      onChange(fullTranscriptRef.current + interimTranscript);
    };

    recognition.onerror = (event) => {
      if (event.error === 'not-allowed' || event.error === 'service-not-allowed') {
        setPermission('denied');
        stopRecording();
      } else if (event.error !== 'no-speech') {
        console.error(`Speech recognition error: ${event.error}`);
        stopRecording();
      }
    };
    
    recognition.onend = () => {
        // This will be called when stop() is called or automatically.
        // We only change state if it's an intentional stop.
        if (isRecording) {
            setIsRecording(false);
        }
    }

    recognitionRef.current = recognition;
  }

  const startRecording = () => {
    if (!recognitionRef.current) {
        setupRecognition();
    }
    
    if (recognitionRef.current) {
        try {
            recognitionRef.current.start();
            setIsRecording(true);
        } catch(e) {
            console.error("Could not start recording: ", e);
            // It might already be started
        }
    }
  }

  const stopRecording = () => {
      if (recognitionRef.current) {
          recognitionRef.current.stop();
          recognitionRef.current = null; // Destroy instance to get final results on next start
      }
      setIsRecording(false);
  }

  const handleToggleRecording = () => {
    if (isRecording) {
      stopRecording();
    } else {
      setPermission('prompt'); // Reset to prompt on new attempt
      navigator.mediaDevices.getUserMedia({ audio: true })
        .then(() => {
            setPermission('granted');
            onChange(''); // Clear previous transcription on new recording
            startRecording();
        })
        .catch(() => {
            setPermission('denied');
            setIsRecording(false);
        });
    }
  };
  
  React.useEffect(() => {
    // Cleanup function to stop recording if component unmounts
    return () => {
        if (isRecording) {
            stopRecording();
        }
    };
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [isRecording]);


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
          <Button type="button" onClick={handleToggleRecording} size="lg" variant={isRecording ? 'destructive' : 'default'}>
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
        </div>
        <div className="grid w-full gap-1.5 flex-1">
          <Label htmlFor="audioTranscription" className="sr-only">
            Audio Transcription
          </Label>
          <Textarea
            id="audioTranscription"
            name="audioTranscription"
            placeholder="Your transcribed audio will appear here..."
            className="flex-1 min-h-[250px] lg:min-h-full"
            value={value}
            onChange={(e) => onChange(e.target.value)}
          />
        </div>
      </CardContent>
    </Card>
  );
}
