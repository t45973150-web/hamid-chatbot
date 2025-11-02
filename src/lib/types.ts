export interface Interaction {
  id: string;
  question: string;
  imageUrl: string | null;
  answer: string | null; // Can be null while AI is processing
}
