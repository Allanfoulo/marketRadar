export type Sentiment = 'NEGATIVE' | 'NEUTRAL' | 'POSITIVE';

export const SentimentValues: Sentiment[] = ['NEGATIVE', 'NEUTRAL', 'POSITIVE'];

export function isValidSentiment(value: string): value is Sentiment {
  return SentimentValues.includes(value as Sentiment);
}
