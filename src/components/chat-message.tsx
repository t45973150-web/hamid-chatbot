import type { Interaction } from "@/lib/types";
import Image from "next/image";
import { User, Sparkles } from "lucide-react";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";

interface ChatMessageProps {
  interaction: Interaction;
}

export default function ChatMessage({ interaction }: ChatMessageProps) {
  const { question, imageUrl, answer } = interaction;

  return (
    <div className="space-y-6">
      {/* User's Prompt */}
      <div className="flex items-start gap-4">
        <Avatar className="w-10 h-10 border">
          <AvatarFallback>
            <User className="w-5 h-5" />
          </AvatarFallback>
        </Avatar>
        <div className="flex-1 space-y-2 pt-1.5 rounded-lg">
           <p className="font-semibold">You</p>
           <p className="text-foreground/90 whitespace-pre-wrap">{question}</p>
           {imageUrl && (
            <div className="mt-2 rounded-lg overflow-hidden border max-w-xs shadow-md">
              <Image
                src={imageUrl}
                alt="User upload"
                width={300}
                height={300}
                className="object-contain bg-muted"
              />
            </div>
          )}
        </div>
      </div>
      
      {/* AI's Answer */}
      {answer && (
        <div className="flex items-start gap-4">
          <Avatar className="w-10 h-10 border-2 border-primary">
            <AvatarFallback className="bg-primary/10">
              <Sparkles className="w-5 h-5 text-primary" />
            </AvatarFallback>
          </Avatar>
          <div className="flex-1 space-y-2 pt-1.5 bg-card/50 rounded-lg p-4">
            <p className="font-semibold text-primary">VisionAI Assist</p>
            <p className="text-foreground/90 whitespace-pre-wrap">{answer}</p>
          </div>
        </div>
      )}
    </div>
  );
}
