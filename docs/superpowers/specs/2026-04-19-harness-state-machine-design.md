# Harness State Machine Design

## Overview

Phase 3 starts with a domain/application-only harness state machine. This slice establishes the execution contract for harness runs before UI pages, Convex persistence, SSE streaming, or live LLM execution are added.

The implementation will follow the existing codebase style: TypeScript interfaces, factory functions, transition helpers, and application use case functions.

## Scope

Included:

- Domain entities for `HarnessPhase` and `HarnessRun`.
- Definitions for `HarnessDefinition` and `PhaseDefinition`.
- Transition validation for sequential phases and terminal run states.
- Application ports for run persistence, phase execution, and event publishing.
- Application use cases for triggering, advancing, pausing, resuming, and cancelling harness runs.
- In-memory adapters for local verification.
- A build-safe verification helper that exercises valid and invalid transitions.

Excluded:

- React UI pages or route changes.
- Convex schema/functions.
- SSE implementation.
- Live LLM execution.
- Workspace file persistence.
- Todo/deep-mode infrastructure.

## State Model

Harness runs use `pending`, `running`, `paused`, `completed`, `failed`, and `cancelled`.

Harness phases use `pending`, `running`, `waiting_for_input`, `completed`, `failed`, and `skipped`.

Only one phase can be active at a time. Phases advance by index order. Terminal runs cannot advance, pause, resume, or cancel again.

## Application Boundary

The state machine depends on ports:

- `IHarnessRunRepository`: create, update, find by id, find active by thread.
- `IPhaseExecutor`: execute a phase and return a serializable result.
- `IHarnessEventPublisher`: publish lifecycle events without binding the domain to SSE.

The in-memory adapters satisfy those ports for local verification and future unit tests.

## Use Cases

- `TriggerHarness`: validates there is no active run for the thread, creates a run from a registered definition, starts the first phase, and persists it.
- `AdvanceHarnessPhase`: completes the current phase, moves to the next phase, or completes the run when the final phase finishes.
- `PauseForHumanInput`: marks the current running phase as waiting for user input and pauses the run.
- `ResumeHarness`: records resumed execution by moving the waiting phase back to running.
- `CancelHarnessRun`: marks the run as cancelled and protects it from future execution.

## Verification

Verification should prove:

- Valid phases advance sequentially.
- Phase skipping is rejected.
- Terminal runs cannot advance.
- Human-input phases can pause and resume.
- Duplicate active runs for a thread are rejected by the trigger use case.

## Next Work After This Slice

- Add built-in Market Intelligence and Contract Review harness definitions.
- Add workspace file ports and repositories.
- Add Convex repository adapters.
- Add SSE event publisher implementation.
- Add UI panels for phase progress, workspace files, and plans.
