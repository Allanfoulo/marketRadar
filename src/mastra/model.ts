import { AGENT_MODEL_DEFAULT_ID, getAgentModelById, isAgentModelId } from '../shared/agentModelCatalog';

type RequestContextLike =
  | {
      get?: (key: string) => unknown;
    }
  | Record<string, unknown>
  | undefined;

function readRequestContextValue(requestContext: RequestContextLike, key: string): unknown {
  if (!requestContext) return undefined;

  if ('get' in requestContext && typeof requestContext.get === 'function') {
    return requestContext.get(key);
  }

  return (requestContext as Record<string, unknown>)[key];
}

export function resolveMastraModelId(requestContext?: RequestContextLike): string {
  const requestedModel = readRequestContextValue(requestContext, 'modelId') ?? process.env.MASTRA_MODEL;

  if (isAgentModelId(requestedModel)) {
    return requestedModel;
  }

  return getAgentModelById(AGENT_MODEL_DEFAULT_ID).id;
}

export function getMastraModel() {
  return ({ requestContext }: { requestContext?: RequestContextLike } = {}) => resolveMastraModelId(requestContext);
}
