import { HarnessRegistry } from '../services/HarnessRegistry';
import { contractReviewHarnessDefinition } from './definitions/ContractReviewHarness';
import { marketIntelligenceHarnessDefinition } from './definitions/MarketIntelligenceHarness';

export function createDefaultHarnessRegistry(): HarnessRegistry {
  const registry = new HarnessRegistry();
  registry.register(marketIntelligenceHarnessDefinition);
  registry.register(contractReviewHarnessDefinition);
  return registry;
}
