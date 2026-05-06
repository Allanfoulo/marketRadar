import { Mastra } from '@mastra/core/mastra';
import { chatRoute } from '@mastra/ai-sdk';
import { marketIntelligenceSupervisor } from './agents/marketIntelligenceSupervisor';
import { specialistAgents } from './agents/specialists';

export const mastra = new Mastra({
  agents: {
    marketIntelligenceSupervisor,
    ...specialistAgents,
  },
  server: {
    port: 4111,
    host: '127.0.0.1',
    cors: {
      origin: '*',
      allowMethods: ['GET', 'POST', 'OPTIONS'],
      allowHeaders: ['Content-Type', 'Authorization', 'x-mastra-client-type'],
    },
    apiRoutes: [
      chatRoute({
        path: '/chat/:agentId',
        version: 'v6',
      }),
    ],
  },
});
