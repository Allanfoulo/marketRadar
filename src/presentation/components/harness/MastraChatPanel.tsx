import { FormEvent, useMemo, useRef, useState } from 'react';
import { useChat } from '@ai-sdk/react';
import { DefaultChatTransport, UIMessage } from 'ai';
import { Bot, ChevronDown, Send, UserRound } from 'lucide-react';
import { AGENT_MODEL_DEFAULT_ID, AGENT_MODEL_OPTIONS, getAgentModelById } from '../../../shared/agentModelCatalog';

const MASTRA_CHAT_URL = `${import.meta.env.VITE_MASTRA_CHAT_BASE_URL ?? 'http://127.0.0.1:4111'}/chat/market-intelligence-supervisor`;

function getMessageText(message: UIMessage): string {
  return message.parts
    .filter((part) => part.type === 'text')
    .map((part) => part.text)
    .join('');
}

export default function MastraChatPanel() {
  const [input, setInput] = useState('');
  const [selectedModelId, setSelectedModelId] = useState(AGENT_MODEL_DEFAULT_ID);
  const selectedModelIdRef = useRef(selectedModelId);
  selectedModelIdRef.current = selectedModelId;

  const transport = useMemo(() => new DefaultChatTransport({
    api: MASTRA_CHAT_URL,
    prepareSendMessagesRequest: ({ id, messages, body, headers, credentials, api, trigger, messageId }) => ({
      api,
      headers,
      credentials,
      body: {
        ...body,
        id,
        messages,
        trigger,
        messageId,
        requestContext: {
          ...(typeof body?.requestContext === 'object' && body.requestContext !== null ? body.requestContext : {}),
          modelId: selectedModelIdRef.current,
        },
      },
    }),
  }), []);

  const { messages, sendMessage, status, error, stop } = useChat({
    transport,
  });

  const isRunning = status === 'submitted' || status === 'streaming';
  const selectedModel = getAgentModelById(selectedModelId);

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const text = input.trim();
    if (!text || isRunning) return;

    setInput('');
    await sendMessage({ text });
  }

  return (
    <section className="card">
      <div className="relative z-10 mb-5 flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between">
        <div>
          <p className="page-eyebrow">Mastra supervisor</p>
          <h2 className="mt-2 text-lg font-extrabold text-[#F7F1E6]">Agent Chat</h2>
          <p className="mt-2 text-sm leading-6 text-[#8B98AA]">
            Chat with the Market Intelligence supervisor. Start the Mastra server with <span className="font-mono text-[#E0C46A]">npm run mastra:dev</span>.
          </p>
        </div>
        <div className="flex flex-col gap-2 sm:min-w-72">
          <label className="text-xs font-bold uppercase tracking-[0.18em] text-[#8B98AA]" htmlFor="agent-model">
            Cloud model
          </label>
          <div className="relative">
            <select
              id="agent-model"
              value={selectedModelId}
              onChange={(event) => setSelectedModelId(event.target.value)}
              disabled={isRunning}
              className="input-search appearance-none pr-10 text-sm font-bold text-[#F7F1E6]"
            >
              {AGENT_MODEL_OPTIONS.map((model) => (
                <option key={model.id} value={model.id}>
                  {model.label}
                </option>
              ))}
            </select>
            <ChevronDown className="pointer-events-none absolute right-3 top-1/2 h-4 w-4 -translate-y-1/2 text-[#8B98AA]" />
          </div>
          <div className="flex flex-wrap items-center gap-2 text-xs text-[#8B98AA]">
            <span className="badge badge-primary">{selectedModel.family}</span>
            <span>{selectedModel.context} context</span>
          </div>
        </div>
      </div>

      <div className="relative z-10 mb-4 max-h-80 space-y-3 overflow-y-auto rounded-lg border border-[#263244] bg-[#0A0F16] p-3">
        {messages.length === 0 ? (
          <div className="rounded-lg border border-dashed border-[#334257] p-4 text-sm leading-6 text-[#8B98AA]">
            Ask the supervisor to plan a market investigation, assign specialists, or explain which harness phase should run next. The next response will use {selectedModel.label}.
          </div>
        ) : (
          messages.map((message) => (
            <div key={message.id} className={`flex gap-3 ${message.role === 'user' ? 'justify-end' : 'justify-start'}`}>
              <div className={`max-w-[88%] rounded-lg border p-3 ${
                message.role === 'user'
                  ? 'border-[#C9A84C]/35 bg-[#C9A84C]/12'
                  : 'border-[#263244] bg-[#101722]'
              }`}>
                <div className="mb-2 flex items-center gap-2 text-xs font-bold text-[#B8C2D1]">
                  {message.role === 'user' ? <UserRound className="h-3.5 w-3.5" /> : <Bot className="h-3.5 w-3.5 text-[#E0C46A]" />}
                  {message.role === 'user' ? 'You' : 'Supervisor'}
                </div>
                <p className="whitespace-pre-wrap text-sm leading-6 text-[#F7F1E6]">{getMessageText(message)}</p>
              </div>
            </div>
          ))
        )}
      </div>

      {error && (
        <div className="relative z-10 mb-3 rounded-lg border border-[#F87171]/35 bg-[#F87171]/10 p-3 text-sm text-[#FCA5A5]">
          {error.message}
        </div>
      )}

      <form onSubmit={handleSubmit} className="relative z-10 flex flex-col gap-3 sm:flex-row">
        <textarea
          value={input}
          onChange={(event) => setInput(event.target.value)}
          placeholder="Ask the supervisor what to do next..."
          className="input-search min-h-20 resize-none sm:min-h-12"
        />
        <div className="flex gap-2 sm:flex-col">
          <button type="submit" className="btn-primary flex-1 sm:flex-none" disabled={isRunning}>
            <Send className="h-4 w-4" />
            Send
          </button>
          {isRunning && (
            <button type="button" className="btn-secondary" onClick={stop}>
              Stop
            </button>
          )}
        </div>
      </form>
    </section>
  );
}
