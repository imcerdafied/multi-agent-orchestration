import { IIntentClassifier } from './IntentClassifier';
import { Intent } from '../types/routing';
import { ConversationContext } from '../types/context';

export class KeywordIntentClassifier implements IIntentClassifier {
  private domainKeywords: Map<string, string[]> = new Map([
    ['dining', ['dinner', 'lunch', 'breakfast', 'restaurant', 'menu', 'reservation', 'food', 'eat', 'chef']],
    ['spa', ['spa', 'massage', 'wellness', 'treatment', 'relax', 'sauna', 'therapy', 'facial']],
    ['activity', ['activity', 'excursion', 'pool', 'fitness', 'class', 'entertainment', 'kids', 'sport']],
    ['checkin', ['check', 'arrived', 'welcome', 'room', 'first', 'settled', 'just', 'got']],
  ]);

  classify(message: string, _context?: ConversationContext): Intent[] {
    const lowercased = message.toLowerCase();
    const intents: Intent[] = [];

    for (const [domain, keywords] of this.domainKeywords.entries()) {
      const matches = keywords.filter(kw => lowercased.includes(kw));
      if (matches.length > 0) {
        const confidence = Math.min(1, matches.length / keywords.length * 0.5 + 0.4);
        intents.push({
          domain,
          confidence,
          keywords: matches,
        });
      }
    }

    return intents.sort((a, b) => b.confidence - a.confidence);
  }
}
