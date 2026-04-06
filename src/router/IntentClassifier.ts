import { Intent } from '../types/routing';
import { ConversationContext } from '../types/context';

export interface IIntentClassifier {
  classify(message: string, context?: ConversationContext): Intent[];
}
