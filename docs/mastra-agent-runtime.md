# Mastra Agent Runtime

MarketRader uses Mastra as the AI runtime behind the Phase 3 harness state machine.

The harness state machine stays in control of execution order, persistence boundaries, and phase transitions. Mastra agents provide the model-backed work inside phases and the interactive supervisor chat on `/agents`.

## Local Commands

Run the React app:

```bash
npm run dev
```

Run the Mastra server:

```bash
npm run mastra:dev
```

Default local endpoints:

- React app: `http://127.0.0.1:5173`
- Mastra Studio/API: `http://127.0.0.1:4111`
- Supervisor chat route: `http://127.0.0.1:4111/chat/market-intelligence-supervisor`

## Environment Variables

Mastra uses Ollama Cloud through Mastra's model router. The current default model is:

```text
ollama-cloud/gemma4:31b
```

Set:

```text
OLLAMA_API_KEY=your-api-key
```

Override the server-side fallback model if needed:

```text
MASTRA_MODEL=ollama-cloud/gemma4:31b
```

The React chat panel can target a different Mastra server base URL:

```text
VITE_MASTRA_CHAT_BASE_URL=http://127.0.0.1:4111
```

## Cloud Model Selection

The `/agents` chat panel includes an Ollama Cloud model dropdown. The selected model is sent with each chat request as `requestContext.modelId`, and the Mastra agent validates the id against the shared catalog before using it.

Default:

- `ollama-cloud/gemma4:31b`

Frequently useful alternatives:

- `ollama-cloud/glm-5`
- `ollama-cloud/qwen3.5:397b`
- `ollama-cloud/qwen3-coder:480b`

Invalid or missing selections fall back to Gemma 4.

## Observability

Use either of these paths to inspect backend behavior during harness execution:

- `/agents` -> **Mastra Observability** panel:
  - shows latest execution agent, endpoint, duration, event count, and stream event timeline.
  - populated automatically after running a non-human harness phase.
- **Open Mastra Studio** button:
  - opens the Mastra server base URL (default `http://127.0.0.1:4111`) in a new tab for backend-side inspection.

Persistence:

- `/agents` now persists observability state in browser localStorage:
  - latest harness run snapshot
  - last harness event type
  - trace history records (run id, phase index, stream timeline, duration, endpoint)
- On reload, the page rehydrates the persisted run into the in-memory runtime so Start/Run/Pause/Resume/Cancel controls remain usable for that restored run.

## Current Agents

- `market-intelligence-supervisor`
- `signal-collector-agent`
- `pain-point-agent`
- `competitor-research-agent`
- `market-sizing-agent`
- `risk-assessment-agent`
- `report-synthesis-agent`

## Current Boundary

Implemented:

- Mastra server entrypoint with `chatRoute`.
- Market Intelligence supervisor with specialist agents.
- Mastra-backed `IPhaseExecutor` adapter.
- `/agents` chat panel bound to the supervisor route.
- Ollama Cloud model catalog and dropdown-backed model selection.

Not implemented yet:

- Convex persistence for runs, todos, workspace files, and phase outputs.
- SSE publisher for live harness updates.
- Real UI run controls for start, pause, resume, and cancel.
- Wiring production harness execution to `MastraPhaseExecutor`.

## References

- Mastra React + Vite guide: https://mastra.ai/guides/getting-started/vite-react
- Mastra multi-agent systems: https://mastra.ai/guides/concepts/multi-agent-systems
- Mastra model providers: https://mastra.ai/models
- Mastra Ollama Cloud provider: https://mastra.ai/models/providers/ollama-cloud
