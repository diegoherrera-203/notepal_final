'use client';

import * as React from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Textarea } from '@/components/ui/textarea';
import { Button } from '@/components/ui/button';
import { Mic, Square, AlertCircle } from 'lucide-react';
import { Label } from '../ui/label';

interface AudioInputProps {
  value: string;
  onChange: (value: string) => void;
}

export default function AudioInput({ value, onChange }: AudioInputProps) {
  const [isRecording, setIsRecording] = React.useState(false);
  const [isSupported, setIsSupported] = React.useState(true);
  const recognitionRef = React.useRef<SpeechRecognition | null>(null);

  React.useEffect(() => {
    const SpeechRecognition = window.SpeechRecognition || window.webkitSpeechRecognition;
    if (!SpeechRecognition) {
      setIsSupported(false);
      return;
    }

    const recognition = new SpeechRecognition();
    recognition.continuous = true;
    recognition.interimResults = true;
    recognition.lang = 'en-US';

    recognition.onresult = (event) => {
      let finalTranscript = '';
      for (let i = event.resultIndex; i < event.results.length; ++i) {
        if (event.results[i].isFinal) {
          finalTranscript += event.results[i][0].transcript;
        }
      }
      if (finalTranscript) {
        onChange((prev) => (prev ? prev + ' ' : '') + finalTranscript);
      }
    };

    recognitionRef.current = recognition;

    return () => {
        if (recognitionRef.current && recognitionRef.current.readyState === 1) { // 1 = listening
            recognitionRef.current.stop();
        }
    }
  }, [onChange]);

  const handleToggleRecording = () => {
    if (!recognitionRef.current) return;

    if (isRecording) {
      recognitionRef.current.stop();
      setIsRecording(false);
    } else {
      recognitionRef.current.start();
      setIsRecording(true);
    }
  };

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
