"use client";

import { useState, useRef, useEffect } from "react";
import { useToast } from "@/hooks/use-toast";
import type { Interaction } from "@/lib/types";
import { generateAnswerFromText } from "@/ai/flows/generate-answer-from-text";
import { generateAnswerFromTextAndImage } from "@/ai/flows/generate-answer-from-text-and-image";
import 'regenerator-runtime/runtime';

import { Eye, Sparkles } from "lucide-react";
import ChatForm from "@/components/chat-form";
import ChatMessage from "@/components/chat-message";
import { Skeleton } from "@/components/ui/skeleton";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";

export default function Home() {
  const [interactions, setInteractions] = useState<Interaction[]>([]);
  const [isLoading, setIsLoading] = useState(false);
  const { toast } = useToast();
  const chatContainerRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (chatContainerRef.current) {
      chatContainerRef.current.scrollTop = chatContainerRef.current.scrollHeight;
    }
  }, [interactions, isLoading]);

  const handleSubmit = async (question: string, imageDataUri: string | null) => {
    if (!question.trim()) {
      toast({
        variant: "destructive",
        title: "Error",
        description: "Please enter a question.",
      });
      return;
    }

    const newInteraction: Interaction = {
      id: Date.now().toString(),
      question,
      imageUrl: imageDataUri,
      answer: null, // AI answer is pending
    };
    
    setInteractions((prev) => [...prev, newInteraction]);
    setIsLoading(true);

    try {
      let response;
      if (imageDataUri) {
        response = await generateAnswerFromTextAndImage({ question, imageDataUri });
      } else {
        response = await generateAnswerFromText({ question });
      }
      
      const { answer } = response;
      
      setInteractions((prev) =>
        prev.map((interaction) =>
          interaction.id === newInteraction.id
            ? { ...interaction, answer }
            : interaction
        )
      );
    } catch (error) {
      console.error(error);
      const errorMessage = error instanceof Error ? error.message : "An unexpected error occurred.";
      toast({
        variant: "destructive",
        title: "AI Error",
        description: errorMessage,
      });
      setInteractions(prev => prev.map(i => i.id === newInteraction.id ? {...i, answer: "Sorry, I couldn't process that request."} : i));
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="flex flex-col h-screen bg-background text-foreground">
      <header className="flex items-center justify-center p-4 border-b shadow-sm shrink-0">
        <Eye className="w-8 h-8 text-primary" />
        <Sparkles className="w-8 h-8 text-accent" />
        <h1 className="ml-3 text-2xl font-headline font-bold tracking-tight">
          Hamid's AI
        </h1>
      </header>

      <main ref={chatContainerRef} className="flex-1 overflow-y-auto p-4 md:p-6 space-y-8">
        {interactions.map((interaction) => (
          <ChatMessage key={interaction.id} interaction={interaction} />
        ))}
        {isLoading && (
           <div className="flex items-start gap-4">
              <Avatar className="w-10 h-10 border-2 border-primary">
                <AvatarFallback className="bg-primary/10">
                  <Sparkles className="w-5 h-5 text-primary animate-pulse" />
                </AvatarFallback>
              </Avatar>
            <div className="flex-1 space-y-3 pt-1.5">
              <Skeleton className="h-4 w-1/4" />
              <Skeleton className="h-4 w-full" />
              <Skeleton className="h-4 w-3/4" />
            </div>
          </div>
        )}
         {interactions.length === 0 && !isLoading && (
          <div className="flex flex-col items-center justify-center h-full text-center text-muted-foreground">
            <div className="relative mb-4">
              <Eye className="w-20 h-20 text-primary/50" />
              <Sparkles className="w-16 h-16 text-accent/70 absolute -bottom-4 -right-4" />
            </div>
            <h2 className="text-2xl font-semibold">Welcome to Hamid's AI</h2>
            <p className="mt-2 max-w-sm">Ask me a question or upload an image and ask about its content. Let's explore together!</p>
          </div>
        )}
      </main>
      
      <footer className="p-4 border-t bg-background shrink-0">
        <div className="max-w-3xl mx-auto">
          <ChatForm onSubmit={handleSubmit} isLoading={isLoading} />
        </div>
      </footer>
    </div>
  );
}
