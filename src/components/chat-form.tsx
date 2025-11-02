"use client";

import { useState, useRef, useEffect, type ChangeEvent, type FormEvent } from "react";
import SpeechRecognition, { useSpeechRecognition } from 'react-speech-recognition';
import { ImagePlus, Send, X, Mic } from "lucide-react";
import Image from "next/image";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { Card, CardContent } from "@/components/ui/card";
import { useToast } from "@/hooks/use-toast";
import { cn } from "@/lib/utils";

interface ChatFormProps {
  onSubmit: (question: string, imageDataUri: string | null) => void;
  isLoading: boolean;
}

export default function ChatForm({ onSubmit, isLoading }: ChatFormProps) {
  const [question, setQuestion] = useState("");
  const [imagePreview, setImagePreview] = useState<string | null>(null);
  const [imageDataUri, setImageDataUri] = useState<string | null>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);
  const textareaRef = useRef<HTMLTextAreaElement>(null);
  const { toast } = useToast();

  const {
    transcript,
    listening,
    resetTranscript,
    browserSupportsSpeechRecognition
  } = useSpeechRecognition();

  useEffect(() => {
    setQuestion(transcript);
  }, [transcript]);

  const handleImageChange = (event: ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (file) {
      if (file.size > 4 * 1024 * 1024) { // 4MB limit
        toast({
          variant: 'destructive',
          title: 'Image too large',
          description: 'Please upload an image smaller than 4MB.',
        });
        return;
      }

      const reader = new FileReader();
      reader.onloadend = () => {
        const result = reader.result as string;
        setImagePreview(URL.createObjectURL(file));
        setImageDataUri(result);
      };
      reader.onerror = () => {
        toast({
          variant: 'destructive',
          title: 'Error reading file',
          description: 'There was an issue processing your image.',
        });
      };
      reader.readAsDataURL(file);
    }
  };

  const handleRemoveImage = () => {
    setImagePreview(null);
    setImageDataUri(null);
    if (fileInputRef.current) {
      fileInputRef.current.value = "";
    }
  };

  const handleSubmitForm = (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    if (isLoading || (!question.trim() && !imageDataUri)) return;
    onSubmit(question, imageDataUri);
    setQuestion("");
    resetTranscript();
    handleRemoveImage();
  };
  
  const handleKeyDown = (e: React.KeyboardEvent<HTMLTextAreaElement>) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      const form = e.currentTarget.form;
      if (form) {
        form.requestSubmit();
      }
    }
  };

  const handleMicClick = () => {
    if (listening) {
      SpeechRecognition.stopListening();
    } else {
      resetTranscript();
      SpeechRecognition.startListening({ continuous: true });
    }
  };

  if (!browserSupportsSpeechRecognition) {
    // Render a form without speech recognition if not supported
    return (
        <form onSubmit={handleSubmitForm}>
        <Card className="relative rounded-xl shadow-lg border-input focus-within:ring-2 focus-within:ring-ring transition-shadow bg-card">
          <CardContent className="p-2 flex flex-col">
            {imagePreview && (
              <div className="relative p-2 w-fit">
                <Image
                  src={imagePreview}
                  alt="Image preview"
                  width={80}
                  height={80}
                  className="object-cover rounded-lg"
                />
                <Button
                  type="button"
                  variant="ghost"
                  size="icon"
                  className="absolute top-0 right-0 h-6 w-6 rounded-full bg-background/50 hover:bg-background/80"
                  onClick={handleRemoveImage}
                >
                  <X className="h-4 w-4" />
                  <span className="sr-only">Remove image</span>
                </Button>
              </div>
            )}
            <Textarea
              ref={textareaRef}
              value={question}
              onChange={(e) => setQuestion(e.target.value)}
              onKeyDown={handleKeyDown}
              placeholder={
                isLoading ? "Hamid's AI is thinking..." : "Ask a question or upload an image..."
              }
              className="w-full border-none focus-visible:ring-0 shadow-none resize-none p-2 text-base bg-transparent"
              rows={1}
              disabled={isLoading}
            />
            <div className="flex justify-between items-center mt-2 p-2 pt-0">
              <input
                type="file"
                ref={fileInputRef}
                onChange={handleImageChange}
                accept="image/png, image/jpeg, image/webp"
                className="hidden"
              />
              <Button
                type="button"
                variant="ghost"
                size="icon"
                onClick={() => fileInputRef.current?.click()}
                disabled={isLoading}
                aria-label="Upload Image"
                className="text-muted-foreground hover:text-accent"
              >
                <ImagePlus className="w-5 h-5" />
              </Button>
              <Button type="submit" size="sm" disabled={isLoading || (!question.trim() && !imageDataUri)}>
                <Send className="w-4 h-4" />
                <span className="hidden sm:inline sm:ml-2">Send</span>
              </Button>
            </div>
          </CardContent>
        </Card>
      </form>
    )
  }

  return (
    <form onSubmit={handleSubmitForm}>
      <Card className="relative rounded-xl shadow-lg border-input focus-within:ring-2 focus-within:ring-ring transition-shadow bg-card">
        <CardContent className="p-2 flex flex-col">
          {imagePreview && (
            <div className="relative p-2 w-fit">
              <Image
                src={imagePreview}
                alt="Image preview"
                width={80}
                height={80}
                className="object-cover rounded-lg"
              />
              <Button
                type="button"
                variant="ghost"
                size="icon"
                className="absolute top-0 right-0 h-6 w-6 rounded-full bg-background/50 hover:bg-background/80"
                onClick={handleRemoveImage}
              >
                <X className="h-4 w-4" />
                <span className="sr-only">Remove image</span>
              </Button>
            </div>
          )}
          <Textarea
            ref={textareaRef}
            value={question}
            onChange={(e) => setQuestion(e.target.value)}
            onKeyDown={handleKeyDown}
            placeholder={
              isLoading ? "Hamid's AI is thinking..." : listening ? "Listening..." : "Ask a question or upload an image..."
            }
            className="w-full border-none focus-visible:ring-0 shadow-none resize-none p-2 text-base bg-transparent"
            rows={1}
            disabled={isLoading}
          />
          <div className="flex justify-between items-center mt-2 p-2 pt-0">
            <div className="flex items-center gap-2">
              <input
                type="file"
                ref={fileInputRef}
                onChange={handleImageChange}
                accept="image/png, image/jpeg, image/webp"
                className="hidden"
              />
              <Button
                type="button"
                variant="ghost"
                size="icon"
                onClick={() => fileInputRef.current?.click()}
                disabled={isLoading}
                aria-label="Upload Image"
                className="text-muted-foreground hover:text-accent"
              >
                <ImagePlus className="w-5 h-5" />
              </Button>
              <Button
                type="button"
                variant="ghost"
                size="icon"
                onClick={handleMicClick}
                disabled={isLoading}
                aria-label="Use microphone"
                className={cn("text-muted-foreground hover:text-accent", { "text-primary animate-pulse": listening })}
              >
                <Mic className="w-5 h-5" />
              </Button>
            </div>
            <Button type="submit" size="sm" disabled={isLoading || (!question.trim() && !imageDataUri)}>
              <Send className="w-4 h-4" />
              <span className="hidden sm:inline sm:ml-2">Send</span>
            </Button>
          </div>
        </CardContent>
      </Card>
    </form>
  );
}
