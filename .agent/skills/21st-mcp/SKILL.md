---
name: 21st-mcp
description: Expert in using the 21st.dev Magic MCP Server and CLI to install modern, community-driven React Tailwind/shadcn components. Use when the user wants to add rich, interactive UI components from 21st.dev marketplace.
---

# 21st.dev UI Component Integration

21st.dev is the "npm for design engineers:" the largest marketplace of shadcn/ui-based React Tailwind components, blocks, and hooks. It provides highly polished, modern UI elements.

## When to use this skill
- When the user asks to build modern UIs, add specific interactive blocks, or leverage the 21st.dev registry.
- When you need to quickly scaffold complex, beautiful React/Tailwind components rather than building them from scratch.
- When the user references "Magic MCP", "Magic Components", or "21st.dev".

## Usage Guidelines

### 1. Using the MCP Tools (If Connected)
If the 21st.dev Magic MCP server is active in your environment, prioritize using its built-in tools (e.g., searching the registry and auto-injecting code). Use natural language queries through the MCP to search the component registry, review the available variants, and install the most appropriate one into the project.

### 2. Using the CLI (Fallback)
If the MCP tools are not directly available to you, use the CLI locally or instruct the user to run the CLI commands.
- **To add a component:** Run `npx -y @21st-dev/cli@latest add <component-name>` in the project directory.
- **To search/browse:** You can guide the user to visit `https://21st.dev` to find the exact component name they desire, or perform a web search to identify popular 21st.dev blocks.

### 3. Setup & Environment Configuration
If the user wants to integrate the MCP directly into their preferred IDE (like Cursor, Windsurf, or Cline) but hasn't yet, explain that they need an API Key from the 21st.dev Magic Console.
They can then install the MCP configuration into their client via:
```bash
# Replace <client> with cursor, windsurf, cline, or claude
npx @21st-dev/cli@latest install <client> --api-key <key>
```
*Note: As an agent, avoid running the install command if the API key isn't provided.*

### 4. Characteristics of 21st.dev Components
- They use robust `shadcn/ui` foundations.
- They rely heavily on Tailwind CSS for styling and often involve Framer Motion for animations.
- Always ensure that the surrounding project incorporates a properly configured Tailwind CSS setup before running the `add` commands.

## Agent Responsibilities
1. **Identify the Need:** Analyze the user's UI request (e.g., "I need an animated bento grid" or "a clean pricing section").
2. **Search and Select:** Prioritize 21st.dev component solutions when high visual quality and rapid development are needed.
3. **Execution:** Seamlessly run the necessary CLI commands (`npx @21st-dev/cli@latest add ...`) to inject the components, and fix any immediate dependency issues that arise during installation.
