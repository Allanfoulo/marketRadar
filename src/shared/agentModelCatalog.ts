export type AgentModelOption = {
  id: string;
  label: string;
  family: string;
  context: string;
  notes: string;
};

export const AGENT_MODEL_DEFAULT_ID = 'ollama-cloud/gemma4:31b';

export const AGENT_MODEL_OPTIONS: AgentModelOption[] = [
  {
    id: 'ollama-cloud/cogito-2.1:671b',
    label: 'Cogito 2.1 671B',
    family: 'Cogito',
    context: '164K',
    notes: 'Use for large general reasoning passes.',
  },
  {
    id: 'ollama-cloud/deepseek-v3.1:671b',
    label: 'DeepSeek V3.1 671B',
    family: 'DeepSeek',
    context: '164K',
    notes: 'Use as a broad general-purpose alternative.',
  },
  {
    id: 'ollama-cloud/deepseek-v3.2',
    label: 'DeepSeek V3.2',
    family: 'DeepSeek',
    context: '164K',
    notes: 'Use as a broad general-purpose alternative.',
  },
  {
    id: 'ollama-cloud/devstral-2:123b',
    label: 'Devstral 2 123B',
    family: 'Mistral',
    context: '262K',
    notes: 'Use for development-focused analysis.',
  },
  {
    id: 'ollama-cloud/devstral-small-2:24b',
    label: 'Devstral Small 2 24B',
    family: 'Mistral',
    context: '262K',
    notes: 'Use for faster development-focused turns.',
  },
  {
    id: 'ollama-cloud/gemini-3-flash-preview',
    label: 'Gemini 3 Flash Preview',
    family: 'Gemini',
    context: '1M',
    notes: 'Use for very long-context work.',
  },
  {
    id: 'ollama-cloud/gemma3:4b',
    label: 'Gemma 3 4B',
    family: 'Gemma',
    context: '131K',
    notes: 'Use for lightweight Gemma turns.',
  },
  {
    id: 'ollama-cloud/gemma3:12b',
    label: 'Gemma 3 12B',
    family: 'Gemma',
    context: '131K',
    notes: 'Use for balanced Gemma turns.',
  },
  {
    id: 'ollama-cloud/gemma3:27b',
    label: 'Gemma 3 27B',
    family: 'Gemma',
    context: '131K',
    notes: 'Use when a Gemma 3 baseline is useful.',
  },
  {
    id: 'ollama-cloud/gemma4:31b',
    label: 'Gemma 4 31B',
    family: 'Gemma',
    context: '262K',
    notes: 'Default cloud model for agentic market work.',
  },
  {
    id: 'ollama-cloud/glm-4.6',
    label: 'GLM 4.6',
    family: 'GLM',
    context: '203K',
    notes: 'Use for GLM-family comparison runs.',
  },
  {
    id: 'ollama-cloud/glm-4.7',
    label: 'GLM 4.7',
    family: 'GLM',
    context: '203K',
    notes: 'Use for GLM-family comparison runs.',
  },
  {
    id: 'ollama-cloud/glm-5',
    label: 'GLM 5',
    family: 'GLM',
    context: '203K',
    notes: 'Use when a second reasoning style is useful.',
  },
  {
    id: 'ollama-cloud/glm-5.1',
    label: 'GLM 5.1',
    family: 'GLM',
    context: '203K',
    notes: 'Use when a newer GLM-style pass is needed.',
  },
  {
    id: 'ollama-cloud/gpt-oss:20b',
    label: 'GPT OSS 20B',
    family: 'GPT OSS',
    context: '131K',
    notes: 'Use for lightweight open-weight checks.',
  },
  {
    id: 'ollama-cloud/gpt-oss:120b',
    label: 'GPT OSS 120B',
    family: 'GPT OSS',
    context: '131K',
    notes: 'Use for larger open-weight checks.',
  },
  {
    id: 'ollama-cloud/kimi-k2-thinking',
    label: 'Kimi K2 Thinking',
    family: 'Kimi',
    context: '262K',
    notes: 'Use for deliberate planning and review.',
  },
  {
    id: 'ollama-cloud/kimi-k2:1t',
    label: 'Kimi K2 1T',
    family: 'Kimi',
    context: '262K',
    notes: 'Use for large-model synthesis.',
  },
  {
    id: 'ollama-cloud/kimi-k2.5',
    label: 'Kimi K2.5',
    family: 'Kimi',
    context: '262K',
    notes: 'Use for newer Kimi-family reasoning.',
  },
  {
    id: 'ollama-cloud/minimax-m2',
    label: 'MiniMax M2',
    family: 'MiniMax',
    context: '205K',
    notes: 'Use for synthesis and writing-oriented turns.',
  },
  {
    id: 'ollama-cloud/minimax-m2.1',
    label: 'MiniMax M2.1',
    family: 'MiniMax',
    context: '205K',
    notes: 'Use for synthesis and writing-oriented turns.',
  },
  {
    id: 'ollama-cloud/minimax-m2.5',
    label: 'MiniMax M2.5',
    family: 'MiniMax',
    context: '205K',
    notes: 'Use for synthesis and writing-oriented turns.',
  },
  {
    id: 'ollama-cloud/minimax-m2.7',
    label: 'MiniMax M2.7',
    family: 'MiniMax',
    context: '205K',
    notes: 'Use for synthesis and writing-oriented turns.',
  },
  {
    id: 'ollama-cloud/ministral-3:3b',
    label: 'Ministral 3 3B',
    family: 'Mistral',
    context: '262K',
    notes: 'Use for low-latency Mistral-family checks.',
  },
  {
    id: 'ollama-cloud/ministral-3:8b',
    label: 'Ministral 3 8B',
    family: 'Mistral',
    context: '262K',
    notes: 'Use for small Mistral-family checks.',
  },
  {
    id: 'ollama-cloud/ministral-3:14b',
    label: 'Ministral 3 14B',
    family: 'Mistral',
    context: '262K',
    notes: 'Use for balanced Mistral-family checks.',
  },
  {
    id: 'ollama-cloud/mistral-large-3:675b',
    label: 'Mistral Large 3 675B',
    family: 'Mistral',
    context: '262K',
    notes: 'Use for larger multilingual or reasoning passes.',
  },
  {
    id: 'ollama-cloud/nemotron-3-nano:30b',
    label: 'Nemotron 3 Nano 30B',
    family: 'Nemotron',
    context: '1M',
    notes: 'Use for long-context structured analysis.',
  },
  {
    id: 'ollama-cloud/nemotron-3-super',
    label: 'Nemotron 3 Super',
    family: 'Nemotron',
    context: '262K',
    notes: 'Use for structured analysis alternatives.',
  },
  {
    id: 'ollama-cloud/qwen3-coder-next',
    label: 'Qwen 3 Coder Next',
    family: 'Qwen',
    context: '262K',
    notes: 'Use for newer code-heavy investigation tasks.',
  },
  {
    id: 'ollama-cloud/qwen3.5:397b',
    label: 'Qwen 3.5 397B',
    family: 'Qwen',
    context: '262K',
    notes: 'Use for heavier coding or technical analysis.',
  },
  {
    id: 'ollama-cloud/qwen3-coder:480b',
    label: 'Qwen 3 Coder 480B',
    family: 'Qwen',
    context: '262K',
    notes: 'Use for code-heavy investigation tasks.',
  },
  {
    id: 'ollama-cloud/qwen3-next:80b',
    label: 'Qwen 3 Next 80B',
    family: 'Qwen',
    context: '262K',
    notes: 'Use for Qwen-family reasoning.',
  },
  {
    id: 'ollama-cloud/qwen3-vl:235b',
    label: 'Qwen 3 VL 235B',
    family: 'Qwen',
    context: '262K',
    notes: 'Use for visual-language capable analysis.',
  },
  {
    id: 'ollama-cloud/qwen3-vl:235b-instruct',
    label: 'Qwen 3 VL 235B Instruct',
    family: 'Qwen',
    context: '262K',
    notes: 'Use for instruction-tuned visual-language work.',
  },
  {
    id: 'ollama-cloud/rnj-1:8b',
    label: 'RNJ 1 8B',
    family: 'RNJ',
    context: '33K',
    notes: 'Use for lower-latency lightweight checks.',
  },
];

export function getAgentModelById(modelId: string | undefined): AgentModelOption {
  return AGENT_MODEL_OPTIONS.find((model) => model.id === modelId)
    ?? AGENT_MODEL_OPTIONS.find((model) => model.id === AGENT_MODEL_DEFAULT_ID)
    ?? AGENT_MODEL_OPTIONS[0];
}

export function isAgentModelId(modelId: unknown): modelId is string {
  return typeof modelId === 'string' && AGENT_MODEL_OPTIONS.some((model) => model.id === modelId);
}
