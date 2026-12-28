// Layers curriculum data — original titles and descriptions.
// Structure: tracks -> modules -> lessons. Steps, takeaways and quizzes are
// generated in app.js from each lesson's archetype + metadata.
window.LAYERS_DATA = {
 "tracks": [
  {
   "id": "llm-foundations",
   "name": "LLM Foundations",
   "description": "How large language models actually read, reason over context, and generate text \u2014 from tokens to decoding.",
   "color": "#818cf8",
   "modules": [
    {
     "title": "Inside the Model",
     "lessons": [
      {
       "id": "tokens-and-tokenizers",
       "title": "Tokens and Tokenizers",
       "blurb": "See how \u201cTokens and Tokenizers\u201d connects to the pieces around it, what can go wrong, and how experienced teams keep it reliable.",
       "level": "Beginner",
       "minutes": 7,
       "archetype": "llm"
      },
      {
       "id": "embeddings-meaning-as-geometry",
       "title": "Embeddings: Meaning as Geometry",
       "blurb": "From first principles to production practice: \u201cEmbeddings: Meaning as Geometry\u201d explained with an animated flow and checks along the way.",
       "level": "Beginner",
       "minutes": 11,
       "archetype": "rag"
      },
      {
       "id": "attention-step-by-step",
       "title": "Attention, Step by Step",
       "blurb": "From first principles to production practice: \u201cAttention, Step by Step\u201d explained with an animated flow and checks along the way.",
       "level": "Beginner",
       "minutes": 8,
       "archetype": "llm"
      },
      {
       "id": "the-transformer-block",
       "title": "The Transformer Block",
       "blurb": "A practical look at \u201cThe Transformer Block\u201d inside Inside the Model \u2014 key ideas first, then the trade-offs that matter in production.",
       "level": "Beginner",
       "minutes": 9,
       "archetype": "llm"
      }
     ]
    },
    {
     "title": "Training and Generation",
     "lessons": [
      {
       "id": "training-a-language-model",
       "title": "Training a Language Model",
       "blurb": "Break \u201cTraining a Language Model\u201d down layer by layer, then follow a request through the diagram to see each part do its job.",
       "level": "Intermediate",
       "minutes": 13,
       "archetype": "training"
      },
      {
       "id": "pretraining-vs-fine-tuning",
       "title": "Pretraining vs Fine-tuning",
       "blurb": "A practical look at \u201cPretraining vs Fine-tuning\u201d inside Training and Generation \u2014 key ideas first, then the trade-offs that matter in production.",
       "level": "Intermediate",
       "minutes": 9,
       "archetype": "training"
      },
      {
       "id": "instruction-tuning-and-rlhf",
       "title": "Instruction Tuning and RLHF",
       "blurb": "Break \u201cInstruction Tuning and RLHF\u201d down layer by layer, then follow a request through the diagram to see each part do its job.",
       "level": "Intermediate",
       "minutes": 10,
       "archetype": "training"
      },
      {
       "id": "decoding-temperature-top-k-top-p",
       "title": "Decoding: Temperature, Top-k, Top-p",
       "blurb": "Understand \u201cDecoding: Temperature, Top-k, Top-p\u201d by watching it work: the inputs it needs, the decisions it makes, and the failures to design for.",
       "level": "Advanced",
       "minutes": 14,
       "archetype": "llm"
      },
      {
       "id": "context-windows-and-their-limits",
       "title": "Context Windows and Their Limits",
       "blurb": "From first principles to production practice: \u201cContext Windows and Their Limits\u201d explained with an animated flow and checks along the way.",
       "level": "Advanced",
       "minutes": 11,
       "archetype": "prompt"
      }
     ]
    },
    {
     "title": "Limits and Choices",
     "lessons": [
      {
       "id": "hallucinations-and-why-they-happen",
       "title": "Hallucinations and Why They Happen",
       "blurb": "A guided tour of \u201cHallucinations and Why They Happen\u201d: what it is, where it sits in the stack, and the flow to watch as data moves through it.",
       "level": "Intermediate",
       "minutes": 12,
       "archetype": "llm"
      },
      {
       "id": "evaluating-llm-output",
       "title": "Evaluating LLM Output",
       "blurb": "See how \u201cEvaluating LLM Output\u201d connects to the pieces around it, what can go wrong, and how experienced teams keep it reliable.",
       "level": "Intermediate",
       "minutes": 7,
       "archetype": "llm"
      },
      {
       "id": "quantization-and-smaller-models",
       "title": "Quantization and Smaller Models",
       "blurb": "Break \u201cQuantization and Smaller Models\u201d down layer by layer, then follow a request through the diagram to see each part do its job.",
       "level": "Advanced",
       "minutes": 7,
       "archetype": "training"
      },
      {
       "id": "open-vs-hosted-models",
       "title": "Open vs Hosted Models",
       "blurb": "Break \u201cOpen vs Hosted Models\u201d down layer by layer, then follow a request through the diagram to see each part do its job.",
       "level": "Advanced",
       "minutes": 13,
       "archetype": "llm"
      }
     ]
    }
   ]
  },
  {
   "id": "prompt-context-engineering",
   "name": "Prompt & Context Engineering",
   "description": "Design instructions and context deliberately so models behave predictably, cheaply, and safely.",
   "color": "#22d3ee",
   "modules": [
    {
     "title": "Prompt Craft",
     "lessons": [
      {
       "id": "anatomy-of-a-strong-prompt",
       "title": "Anatomy of a Strong Prompt",
       "blurb": "Understand \u201cAnatomy of a Strong Prompt\u201d by watching it work: the inputs it needs, the decisions it makes, and the failures to design for.",
       "level": "Beginner",
       "minutes": 8,
       "archetype": "prompt"
      },
      {
       "id": "system-developer-and-user-roles",
       "title": "System, Developer and User Roles",
       "blurb": "From first principles to production practice: \u201cSystem, Developer and User Roles\u201d explained with an animated flow and checks along the way.",
       "level": "Beginner",
       "minutes": 11,
       "archetype": "prompt"
      },
      {
       "id": "few-shot-examples-that-work",
       "title": "Few-Shot Examples That Work",
       "blurb": "A practical look at \u201cFew-Shot Examples That Work\u201d inside Prompt Craft \u2014 key ideas first, then the trade-offs that matter in production.",
       "level": "Beginner",
       "minutes": 6,
       "archetype": "prompt"
      },
      {
       "id": "structured-output-with-json-schemas",
       "title": "Structured Output with JSON Schemas",
       "blurb": "A guided tour of \u201cStructured Output with JSON Schemas\u201d: what it is, where it sits in the stack, and the flow to watch as data moves through it.",
       "level": "Beginner",
       "minutes": 12,
       "archetype": "pipeline"
      }
     ]
    },
    {
     "title": "Context Design",
     "lessons": [
      {
       "id": "chain-of-thought-and-reasoning-prompts",
       "title": "Chain-of-Thought and Reasoning Prompts",
       "blurb": "From first principles to production practice: \u201cChain-of-Thought and Reasoning Prompts\u201d explained with an animated flow and checks along the way.",
       "level": "Intermediate",
       "minutes": 14,
       "archetype": "prompt"
      },
      {
       "id": "prompt-chaining-for-multi-step-tasks",
       "title": "Prompt Chaining for Multi-Step Tasks",
       "blurb": "See how \u201cPrompt Chaining for Multi-Step Tasks\u201d connects to the pieces around it, what can go wrong, and how experienced teams keep it reliable.",
       "level": "Intermediate",
       "minutes": 13,
       "archetype": "prompt"
      },
      {
       "id": "context-budgets-what-to-include",
       "title": "Context Budgets: What to Include",
       "blurb": "From first principles to production practice: \u201cContext Budgets: What to Include\u201d explained with an animated flow and checks along the way.",
       "level": "Intermediate",
       "minutes": 11,
       "archetype": "prompt"
      },
      {
       "id": "compressing-long-conversations",
       "title": "Compressing Long Conversations",
       "blurb": "Break \u201cCompressing Long Conversations\u201d down layer by layer, then follow a request through the diagram to see each part do its job.",
       "level": "Advanced",
       "minutes": 13,
       "archetype": "prompt"
      }
     ]
    },
    {
     "title": "Production Prompts",
     "lessons": [
      {
       "id": "prompt-injection-basics",
       "title": "Prompt Injection Basics",
       "blurb": "Understand \u201cPrompt Injection Basics\u201d by watching it work: the inputs it needs, the decisions it makes, and the failures to design for.",
       "level": "Intermediate",
       "minutes": 11,
       "archetype": "security"
      },
      {
       "id": "testing-prompts-like-code",
       "title": "Testing Prompts Like Code",
       "blurb": "Break \u201cTesting Prompts Like Code\u201d down layer by layer, then follow a request through the diagram to see each part do its job.",
       "level": "Intermediate",
       "minutes": 7,
       "archetype": "prompt"
      },
      {
       "id": "versioning-and-rolling-out-prompts",
       "title": "Versioning and Rolling Out Prompts",
       "blurb": "See how \u201cVersioning and Rolling Out Prompts\u201d connects to the pieces around it, what can go wrong, and how experienced teams keep it reliable.",
       "level": "Advanced",
       "minutes": 13,
       "archetype": "prompt"
      },
      {
       "id": "cost-and-latency-of-context",
       "title": "Cost and Latency of Context",
       "blurb": "Understand \u201cCost and Latency of Context\u201d by watching it work: the inputs it needs, the decisions it makes, and the failures to design for.",
       "level": "Advanced",
       "minutes": 14,
       "archetype": "prompt"
      }
     ]
    }
   ]
  },
  {
   "id": "ai-agents",
   "name": "AI Agents",
   "description": "Systems that plan, call tools, observe results, and decide what to do next \u2014 with guardrails.",
   "color": "#a78bfa",
   "modules": [
    {
     "title": "The Agent Loop",
     "lessons": [
      {
       "id": "what-makes-a-system-an-agent",
       "title": "What Makes a System an Agent?",
       "blurb": "A guided tour of \u201cWhat Makes a System an Agent?\u201d: what it is, where it sits in the stack, and the flow to watch as data moves through it.",
       "level": "Beginner",
       "minutes": 12,
       "archetype": "agent"
      },
      {
       "id": "the-agent-loop-think-act-observe",
       "title": "The Agent Loop: Think, Act, Observe",
       "blurb": "A practical look at \u201cThe Agent Loop: Think, Act, Observe\u201d inside The Agent Loop \u2014 key ideas first, then the trade-offs that matter in production.",
       "level": "Beginner",
       "minutes": 12,
       "archetype": "agent"
      },
      {
       "id": "planning-and-task-decomposition",
       "title": "Planning and Task Decomposition",
       "blurb": "Break \u201cPlanning and Task Decomposition\u201d down layer by layer, then follow a request through the diagram to see each part do its job.",
       "level": "Beginner",
       "minutes": 10,
       "archetype": "agent"
      },
      {
       "id": "tool-selection-under-uncertainty",
       "title": "Tool Selection Under Uncertainty",
       "blurb": "A guided tour of \u201cTool Selection Under Uncertainty\u201d: what it is, where it sits in the stack, and the flow to watch as data moves through it.",
       "level": "Intermediate",
       "minutes": 12,
       "archetype": "mcp"
      }
     ]
    },
    {
     "title": "Agent Behaviours",
     "lessons": [
      {
       "id": "react-in-practice",
       "title": "ReAct in Practice",
       "blurb": "From first principles to production practice: \u201cReAct in Practice\u201d explained with an animated flow and checks along the way.",
       "level": "Intermediate",
       "minutes": 14,
       "archetype": "agent"
      },
      {
       "id": "reflection-and-self-correction",
       "title": "Reflection and Self-Correction",
       "blurb": "A practical look at \u201cReflection and Self-Correction\u201d inside Agent Behaviours \u2014 key ideas first, then the trade-offs that matter in production.",
       "level": "Intermediate",
       "minutes": 9,
       "archetype": "agent"
      },
      {
       "id": "multi-agent-handoffs",
       "title": "Multi-Agent Handoffs",
       "blurb": "A guided tour of \u201cMulti-Agent Handoffs\u201d: what it is, where it sits in the stack, and the flow to watch as data moves through it.",
       "level": "Intermediate",
       "minutes": 6,
       "archetype": "agent"
      },
      {
       "id": "human-in-the-loop-approvals",
       "title": "Human-in-the-Loop Approvals",
       "blurb": "From first principles to production practice: \u201cHuman-in-the-Loop Approvals\u201d explained with an animated flow and checks along the way.",
       "level": "Advanced",
       "minutes": 14,
       "archetype": "agent"
      },
      {
       "id": "stopping-conditions-and-budgets",
       "title": "Stopping Conditions and Budgets",
       "blurb": "Break \u201cStopping Conditions and Budgets\u201d down layer by layer, then follow a request through the diagram to see each part do its job.",
       "level": "Advanced",
       "minutes": 10,
       "archetype": "agent"
      }
     ]
    },
    {
     "title": "Agents in Production",
     "lessons": [
      {
       "id": "agent-evaluation-harnesses",
       "title": "Agent Evaluation Harnesses",
       "blurb": "From first principles to production practice: \u201cAgent Evaluation Harnesses\u201d explained with an animated flow and checks along the way.",
       "level": "Intermediate",
       "minutes": 14,
       "archetype": "agent"
      },
      {
       "id": "tracing-agent-runs",
       "title": "Tracing Agent Runs",
       "blurb": "See how \u201cTracing Agent Runs\u201d connects to the pieces around it, what can go wrong, and how experienced teams keep it reliable.",
       "level": "Intermediate",
       "minutes": 13,
       "archetype": "observability"
      },
      {
       "id": "guardrails-for-autonomous-actions",
       "title": "Guardrails for Autonomous Actions",
       "blurb": "Understand \u201cGuardrails for Autonomous Actions\u201d by watching it work: the inputs it needs, the decisions it makes, and the failures to design for.",
       "level": "Advanced",
       "minutes": 14,
       "archetype": "agent"
      },
      {
       "id": "shipping-agents-safely",
       "title": "Shipping Agents Safely",
       "blurb": "A practical look at \u201cShipping Agents Safely\u201d inside Agents in Production \u2014 key ideas first, then the trade-offs that matter in production.",
       "level": "Advanced",
       "minutes": 12,
       "archetype": "agent"
      }
     ]
    }
   ]
  },
  {
   "id": "mcp-tools",
   "name": "MCP & Tools",
   "description": "Connect models to real systems through clean tool contracts, using the Model Context Protocol and function calling.",
   "color": "#34d399",
   "modules": [
    {
     "title": "Protocol Foundations",
     "lessons": [
      {
       "id": "why-tool-protocols-exist",
       "title": "Why Tool Protocols Exist",
       "blurb": "Break \u201cWhy Tool Protocols Exist\u201d down layer by layer, then follow a request through the diagram to see each part do its job.",
       "level": "Beginner",
       "minutes": 13,
       "archetype": "mcp"
      },
      {
       "id": "mcp-architecture-host-client-server",
       "title": "MCP Architecture: Host, Client, Server",
       "blurb": "A guided tour of \u201cMCP Architecture: Host, Client, Server\u201d: what it is, where it sits in the stack, and the flow to watch as data moves through it.",
       "level": "Beginner",
       "minutes": 9,
       "archetype": "mcp"
      },
      {
       "id": "tools-resources-and-prompts",
       "title": "Tools, Resources and Prompts",
       "blurb": "A practical look at \u201cTools, Resources and Prompts\u201d inside Protocol Foundations \u2014 key ideas first, then the trade-offs that matter in production.",
       "level": "Beginner",
       "minutes": 12,
       "archetype": "prompt"
      },
      {
       "id": "designing-a-tool-schema",
       "title": "Designing a Tool Schema",
       "blurb": "A guided tour of \u201cDesigning a Tool Schema\u201d: what it is, where it sits in the stack, and the flow to watch as data moves through it.",
       "level": "Intermediate",
       "minutes": 9,
       "archetype": "pipeline"
      }
     ]
    },
    {
     "title": "Building Servers",
     "lessons": [
      {
       "id": "building-your-first-mcp-server",
       "title": "Building Your First MCP Server",
       "blurb": "A guided tour of \u201cBuilding Your First MCP Server\u201d: what it is, where it sits in the stack, and the flow to watch as data moves through it.",
       "level": "Intermediate",
       "minutes": 6,
       "archetype": "mcp"
      },
      {
       "id": "authentication-for-tool-servers",
       "title": "Authentication for Tool Servers",
       "blurb": "Break \u201cAuthentication for Tool Servers\u201d down layer by layer, then follow a request through the diagram to see each part do its job.",
       "level": "Intermediate",
       "minutes": 7,
       "archetype": "mcp"
      },
      {
       "id": "error-handling-across-tool-calls",
       "title": "Error Handling Across Tool Calls",
       "blurb": "From first principles to production practice: \u201cError Handling Across Tool Calls\u201d explained with an animated flow and checks along the way.",
       "level": "Intermediate",
       "minutes": 11,
       "archetype": "mcp"
      },
      {
       "id": "streaming-and-long-running-tools",
       "title": "Streaming and Long-Running Tools",
       "blurb": "From first principles to production practice: \u201cStreaming and Long-Running Tools\u201d explained with an animated flow and checks along the way.",
       "level": "Advanced",
       "minutes": 8,
       "archetype": "pipeline"
      }
     ]
    },
    {
     "title": "Operating Tools",
     "lessons": [
      {
       "id": "function-calling-vs-mcp",
       "title": "Function Calling vs MCP",
       "blurb": "See how \u201cFunction Calling vs MCP\u201d connects to the pieces around it, what can go wrong, and how experienced teams keep it reliable.",
       "level": "Intermediate",
       "minutes": 13,
       "archetype": "mcp"
      },
      {
       "id": "tool-discovery-and-registries",
       "title": "Tool Discovery and Registries",
       "blurb": "Break \u201cTool Discovery and Registries\u201d down layer by layer, then follow a request through the diagram to see each part do its job.",
       "level": "Intermediate",
       "minutes": 7,
       "archetype": "mcp"
      },
      {
       "id": "sandboxing-tool-execution",
       "title": "Sandboxing Tool Execution",
       "blurb": "See how \u201cSandboxing Tool Execution\u201d connects to the pieces around it, what can go wrong, and how experienced teams keep it reliable.",
       "level": "Advanced",
       "minutes": 13,
       "archetype": "security"
      },
      {
       "id": "versioning-tool-contracts",
       "title": "Versioning Tool Contracts",
       "blurb": "A practical look at \u201cVersioning Tool Contracts\u201d inside Operating Tools \u2014 key ideas first, then the trade-offs that matter in production.",
       "level": "Advanced",
       "minutes": 9,
       "archetype": "mcp"
      }
     ]
    }
   ]
  },
  {
   "id": "memory-rag",
   "name": "Memory & RAG",
   "description": "Give models the right facts at the right time: retrieval, grounding, citations, and memory that lasts.",
   "color": "#f472b6",
   "modules": [
    {
     "title": "Retrieval Basics",
     "lessons": [
      {
       "id": "short-term-vs-long-term-memory",
       "title": "Short-Term vs Long-Term Memory",
       "blurb": "A practical look at \u201cShort-Term vs Long-Term Memory\u201d inside Retrieval Basics \u2014 key ideas first, then the trade-offs that matter in production.",
       "level": "Beginner",
       "minutes": 9,
       "archetype": "rag"
      },
      {
       "id": "chunking-documents-for-retrieval",
       "title": "Chunking Documents for Retrieval",
       "blurb": "From first principles to production practice: \u201cChunking Documents for Retrieval\u201d explained with an animated flow and checks along the way.",
       "level": "Beginner",
       "minutes": 8,
       "archetype": "rag"
      },
      {
       "id": "embeddings-for-search",
       "title": "Embeddings for Search",
       "blurb": "A practical look at \u201cEmbeddings for Search\u201d inside Retrieval Basics \u2014 key ideas first, then the trade-offs that matter in production.",
       "level": "Beginner",
       "minutes": 12,
       "archetype": "rag"
      },
      {
       "id": "vector-indexes-explained",
       "title": "Vector Indexes Explained",
       "blurb": "A practical look at \u201cVector Indexes Explained\u201d inside Retrieval Basics \u2014 key ideas first, then the trade-offs that matter in production.",
       "level": "Intermediate",
       "minutes": 12,
       "archetype": "rag"
      }
     ]
    },
    {
     "title": "Grounded Answers",
     "lessons": [
      {
       "id": "hybrid-search-keywords-vectors",
       "title": "Hybrid Search: Keywords + Vectors",
       "blurb": "From first principles to production practice: \u201cHybrid Search: Keywords + Vectors\u201d explained with an animated flow and checks along the way.",
       "level": "Intermediate",
       "minutes": 14,
       "archetype": "rag"
      },
      {
       "id": "reranking-retrieved-passages",
       "title": "Reranking Retrieved Passages",
       "blurb": "See how \u201cReranking Retrieved Passages\u201d connects to the pieces around it, what can go wrong, and how experienced teams keep it reliable.",
       "level": "Intermediate",
       "minutes": 10,
       "archetype": "rag"
      },
      {
       "id": "grounding-answers-in-sources",
       "title": "Grounding Answers in Sources",
       "blurb": "Understand \u201cGrounding Answers in Sources\u201d by watching it work: the inputs it needs, the decisions it makes, and the failures to design for.",
       "level": "Intermediate",
       "minutes": 14,
       "archetype": "rag"
      },
      {
       "id": "citations-users-can-trust",
       "title": "Citations Users Can Trust",
       "blurb": "See how \u201cCitations Users Can Trust\u201d connects to the pieces around it, what can go wrong, and how experienced teams keep it reliable.",
       "level": "Advanced",
       "minutes": 10,
       "archetype": "rag"
      }
     ]
    },
    {
     "title": "Memory Systems",
     "lessons": [
      {
       "id": "conversational-memory-stores",
       "title": "Conversational Memory Stores",
       "blurb": "A practical look at \u201cConversational Memory Stores\u201d inside Memory Systems \u2014 key ideas first, then the trade-offs that matter in production.",
       "level": "Intermediate",
       "minutes": 9,
       "archetype": "rag"
      },
      {
       "id": "summarization-memory",
       "title": "Summarization Memory",
       "blurb": "Break \u201cSummarization Memory\u201d down layer by layer, then follow a request through the diagram to see each part do its job.",
       "level": "Intermediate",
       "minutes": 7,
       "archetype": "rag"
      },
      {
       "id": "memory-forgetting-and-privacy",
       "title": "Memory Forgetting and Privacy",
       "blurb": "A practical look at \u201cMemory Forgetting and Privacy\u201d inside Memory Systems \u2014 key ideas first, then the trade-offs that matter in production.",
       "level": "Advanced",
       "minutes": 6,
       "archetype": "rag"
      },
      {
       "id": "evaluating-retrieval-quality",
       "title": "Evaluating Retrieval Quality",
       "blurb": "Understand \u201cEvaluating Retrieval Quality\u201d by watching it work: the inputs it needs, the decisions it makes, and the failures to design for.",
       "level": "Advanced",
       "minutes": 11,
       "archetype": "rag"
      },
      {
       "id": "graphrag-and-structured-knowledge",
       "title": "GraphRAG and Structured Knowledge",
       "blurb": "Understand \u201cGraphRAG and Structured Knowledge\u201d by watching it work: the inputs it needs, the decisions it makes, and the failures to design for.",
       "level": "Advanced",
       "minutes": 14,
       "archetype": "rag"
      }
     ]
    }
   ]
  },
  {
   "id": "agentic-patterns",
   "name": "Agentic Patterns",
   "description": "Reusable shapes for coordinating models and tools \u2014 routers, orchestrators, critics, and swarms.",
   "color": "#fb923c",
   "modules": [
    {
     "title": "Core Patterns",
     "lessons": [
      {
       "id": "router-pattern",
       "title": "Router Pattern",
       "blurb": "Understand \u201cRouter Pattern\u201d by watching it work: the inputs it needs, the decisions it makes, and the failures to design for.",
       "level": "Beginner",
       "minutes": 14,
       "archetype": "agent"
      },
      {
       "id": "orchestrator-worker-pattern",
       "title": "Orchestrator-Worker Pattern",
       "blurb": "A practical look at \u201cOrchestrator-Worker Pattern\u201d inside Core Patterns \u2014 key ideas first, then the trade-offs that matter in production.",
       "level": "Beginner",
       "minutes": 6,
       "archetype": "agent"
      },
      {
       "id": "evaluator-optimizer-loops",
       "title": "Evaluator-Optimizer Loops",
       "blurb": "From first principles to production practice: \u201cEvaluator-Optimizer Loops\u201d explained with an animated flow and checks along the way.",
       "level": "Beginner",
       "minutes": 11,
       "archetype": "agent"
      },
      {
       "id": "parallelization-and-voting",
       "title": "Parallelization and Voting",
       "blurb": "From first principles to production practice: \u201cParallelization and Voting\u201d explained with an animated flow and checks along the way.",
       "level": "Intermediate",
       "minutes": 14,
       "archetype": "agent"
      }
     ]
    },
    {
     "title": "Coordination",
     "lessons": [
      {
       "id": "supervisor-agents",
       "title": "Supervisor Agents",
       "blurb": "Understand \u201cSupervisor Agents\u201d by watching it work: the inputs it needs, the decisions it makes, and the failures to design for.",
       "level": "Intermediate",
       "minutes": 8,
       "archetype": "agent"
      },
      {
       "id": "swarm-style-coordination",
       "title": "Swarm-Style Coordination",
       "blurb": "Break \u201cSwarm-Style Coordination\u201d down layer by layer, then follow a request through the diagram to see each part do its job.",
       "level": "Intermediate",
       "minutes": 7,
       "archetype": "agent"
      },
      {
       "id": "plan-and-execute",
       "title": "Plan-and-Execute",
       "blurb": "See how \u201cPlan-and-Execute\u201d connects to the pieces around it, what can go wrong, and how experienced teams keep it reliable.",
       "level": "Intermediate",
       "minutes": 10,
       "archetype": "agent"
      },
      {
       "id": "debate-and-critique-patterns",
       "title": "Debate and Critique Patterns",
       "blurb": "Understand \u201cDebate and Critique Patterns\u201d by watching it work: the inputs it needs, the decisions it makes, and the failures to design for.",
       "level": "Advanced",
       "minutes": 8,
       "archetype": "agent"
      }
     ]
    },
    {
     "title": "Choosing Well",
     "lessons": [
      {
       "id": "choosing-a-pattern-by-failure-mode",
       "title": "Choosing a Pattern by Failure Mode",
       "blurb": "Understand \u201cChoosing a Pattern by Failure Mode\u201d by watching it work: the inputs it needs, the decisions it makes, and the failures to design for.",
       "level": "Intermediate",
       "minutes": 11,
       "archetype": "agent"
      },
      {
       "id": "cost-control-in-multi-agent-systems",
       "title": "Cost Control in Multi-Agent Systems",
       "blurb": "Understand \u201cCost Control in Multi-Agent Systems\u201d by watching it work: the inputs it needs, the decisions it makes, and the failures to design for.",
       "level": "Intermediate",
       "minutes": 14,
       "archetype": "agent"
      },
      {
       "id": "latency-budgets-for-agent-graphs",
       "title": "Latency Budgets for Agent Graphs",
       "blurb": "A guided tour of \u201cLatency Budgets for Agent Graphs\u201d: what it is, where it sits in the stack, and the flow to watch as data moves through it.",
       "level": "Advanced",
       "minutes": 12,
       "archetype": "agent"
      },
      {
       "id": "when-not-to-use-agents",
       "title": "When Not to Use Agents",
       "blurb": "From first principles to production practice: \u201cWhen Not to Use Agents\u201d explained with an animated flow and checks along the way.",
       "level": "Advanced",
       "minutes": 14,
       "archetype": "agent"
      }
     ]
    }
   ]
  },
  {
   "id": "advanced-ai-engineering",
   "name": "Advanced AI Engineering",
   "description": "Go beyond API calls: fine-tuning, distillation, multimodal systems, and inference optimization.",
   "color": "#60a5fa",
   "modules": [
    {
     "title": "Model Surgery",
     "lessons": [
      {
       "id": "fine-tuning-with-lora",
       "title": "Fine-Tuning with LoRA",
       "blurb": "Understand \u201cFine-Tuning with LoRA\u201d by watching it work: the inputs it needs, the decisions it makes, and the failures to design for.",
       "level": "Beginner",
       "minutes": 14,
       "archetype": "training"
      },
      {
       "id": "distillation-big-teacher-small-student",
       "title": "Distillation: Big Teacher, Small Student",
       "blurb": "From first principles to production practice: \u201cDistillation: Big Teacher, Small Student\u201d explained with an animated flow and checks along the way.",
       "level": "Beginner",
       "minutes": 8,
       "archetype": "training"
      },
      {
       "id": "speculative-decoding",
       "title": "Speculative Decoding",
       "blurb": "Break \u201cSpeculative Decoding\u201d down layer by layer, then follow a request through the diagram to see each part do its job.",
       "level": "Beginner",
       "minutes": 13,
       "archetype": "llm"
      },
      {
       "id": "mixture-of-experts",
       "title": "Mixture of Experts",
       "blurb": "See how \u201cMixture of Experts\u201d connects to the pieces around it, what can go wrong, and how experienced teams keep it reliable.",
       "level": "Intermediate",
       "minutes": 10,
       "archetype": "llm"
      }
     ]
    },
    {
     "title": "New Modalities",
     "lessons": [
      {
       "id": "multimodal-models-vision-text",
       "title": "Multimodal Models: Vision + Text",
       "blurb": "Break \u201cMultimodal Models: Vision + Text\u201d down layer by layer, then follow a request through the diagram to see each part do its job.",
       "level": "Intermediate",
       "minutes": 7,
       "archetype": "llm"
      },
      {
       "id": "speech-in-speech-out",
       "title": "Speech In, Speech Out",
       "blurb": "Understand \u201cSpeech In, Speech Out\u201d by watching it work: the inputs it needs, the decisions it makes, and the failures to design for.",
       "level": "Intermediate",
       "minutes": 14,
       "archetype": "llm"
      },
      {
       "id": "code-generation-systems",
       "title": "Code Generation Systems",
       "blurb": "Break \u201cCode Generation Systems\u201d down layer by layer, then follow a request through the diagram to see each part do its job.",
       "level": "Intermediate",
       "minutes": 7,
       "archetype": "training"
      },
      {
       "id": "reasoning-models-and-test-time-compute",
       "title": "Reasoning Models and Test-Time Compute",
       "blurb": "A guided tour of \u201cReasoning Models and Test-Time Compute\u201d: what it is, where it sits in the stack, and the flow to watch as data moves through it.",
       "level": "Advanced",
       "minutes": 6,
       "archetype": "llm"
      }
     ]
    },
    {
     "title": "Optimization",
     "lessons": [
      {
       "id": "synthetic-data-pipelines",
       "title": "Synthetic Data Pipelines",
       "blurb": "From first principles to production practice: \u201cSynthetic Data Pipelines\u201d explained with an animated flow and checks along the way.",
       "level": "Intermediate",
       "minutes": 8,
       "archetype": "training"
      },
      {
       "id": "preference-optimization-dpo",
       "title": "Preference Optimization (DPO)",
       "blurb": "Understand \u201cPreference Optimization (DPO)\u201d by watching it work: the inputs it needs, the decisions it makes, and the failures to design for.",
       "level": "Intermediate",
       "minutes": 11,
       "archetype": "training"
      },
      {
       "id": "model-routing-by-difficulty",
       "title": "Model Routing by Difficulty",
       "blurb": "A practical look at \u201cModel Routing by Difficulty\u201d inside Optimization \u2014 key ideas first, then the trade-offs that matter in production.",
       "level": "Advanced",
       "minutes": 6,
       "archetype": "training"
      },
      {
       "id": "caching-at-every-layer",
       "title": "Caching at Every Layer",
       "blurb": "See how \u201cCaching at Every Layer\u201d connects to the pieces around it, what can go wrong, and how experienced teams keep it reliable.",
       "level": "Advanced",
       "minutes": 10,
       "archetype": "system"
      }
     ]
    }
   ]
  },
  {
   "id": "azure-ai-services",
   "name": "Azure AI Services",
   "description": "Build AI features on Azure: hosted models, search, document and speech services, and agent tooling.",
   "color": "#38bdf8",
   "modules": [
    {
     "title": "Core Services",
     "lessons": [
      {
       "id": "azure-openai-service-tour",
       "title": "Azure OpenAI Service Tour",
       "blurb": "Understand \u201cAzure OpenAI Service Tour\u201d by watching it work: the inputs it needs, the decisions it makes, and the failures to design for.",
       "level": "Beginner",
       "minutes": 14,
       "archetype": "azure"
      },
      {
       "id": "deploying-models-in-azure-ai-foundry",
       "title": "Deploying Models in Azure AI Foundry",
       "blurb": "From first principles to production practice: \u201cDeploying Models in Azure AI Foundry\u201d explained with an animated flow and checks along the way.",
       "level": "Beginner",
       "minutes": 11,
       "archetype": "deploy"
      },
      {
       "id": "azure-ai-search-for-rag",
       "title": "Azure AI Search for RAG",
       "blurb": "See how \u201cAzure AI Search for RAG\u201d connects to the pieces around it, what can go wrong, and how experienced teams keep it reliable.",
       "level": "Beginner",
       "minutes": 7,
       "archetype": "rag"
      },
      {
       "id": "document-intelligence-pipelines",
       "title": "Document Intelligence Pipelines",
       "blurb": "From first principles to production practice: \u201cDocument Intelligence Pipelines\u201d explained with an animated flow and checks along the way.",
       "level": "Intermediate",
       "minutes": 8,
       "archetype": "pipeline"
      }
     ]
    },
    {
     "title": "Applied AI",
     "lessons": [
      {
       "id": "azure-speech-and-vision-services",
       "title": "Azure Speech and Vision Services",
       "blurb": "See how \u201cAzure Speech and Vision Services\u201d connects to the pieces around it, what can go wrong, and how experienced teams keep it reliable.",
       "level": "Intermediate",
       "minutes": 13,
       "archetype": "azure"
      },
      {
       "id": "content-safety-filters",
       "title": "Content Safety Filters",
       "blurb": "See how \u201cContent Safety Filters\u201d connects to the pieces around it, what can go wrong, and how experienced teams keep it reliable.",
       "level": "Intermediate",
       "minutes": 10,
       "archetype": "security"
      },
      {
       "id": "prompt-flow-for-llm-apps",
       "title": "Prompt Flow for LLM Apps",
       "blurb": "Break \u201cPrompt Flow for LLM Apps\u201d down layer by layer, then follow a request through the diagram to see each part do its job.",
       "level": "Intermediate",
       "minutes": 7,
       "archetype": "prompt"
      },
      {
       "id": "azure-ai-agents-service",
       "title": "Azure AI Agents Service",
       "blurb": "A practical look at \u201cAzure AI Agents Service\u201d inside Applied AI \u2014 key ideas first, then the trade-offs that matter in production.",
       "level": "Advanced",
       "minutes": 6,
       "archetype": "agent"
      }
     ]
    },
    {
     "title": "Running It Well",
     "lessons": [
      {
       "id": "managed-identity-for-ai-apps",
       "title": "Managed Identity for AI Apps",
       "blurb": "Understand \u201cManaged Identity for AI Apps\u201d by watching it work: the inputs it needs, the decisions it makes, and the failures to design for.",
       "level": "Intermediate",
       "minutes": 11,
       "archetype": "security"
      },
      {
       "id": "private-endpoints-for-ai-services",
       "title": "Private Endpoints for AI Services",
       "blurb": "A practical look at \u201cPrivate Endpoints for AI Services\u201d inside Running It Well \u2014 key ideas first, then the trade-offs that matter in production.",
       "level": "Intermediate",
       "minutes": 6,
       "archetype": "security"
      },
      {
       "id": "quotas-regions-and-capacity",
       "title": "Quotas, Regions and Capacity",
       "blurb": "Understand \u201cQuotas, Regions and Capacity\u201d by watching it work: the inputs it needs, the decisions it makes, and the failures to design for.",
       "level": "Advanced",
       "minutes": 8,
       "archetype": "system"
      },
      {
       "id": "cost-management-for-azure-ai",
       "title": "Cost Management for Azure AI",
       "blurb": "From first principles to production practice: \u201cCost Management for Azure AI\u201d explained with an animated flow and checks along the way.",
       "level": "Advanced",
       "minutes": 11,
       "archetype": "azure"
      }
     ]
    }
   ]
  },
  {
   "id": "azure-cloud-core",
   "name": "Azure Cloud Core",
   "description": "The cloud foundations AI apps stand on: networking, compute, data, messaging, and governance on Azure.",
   "color": "#2dd4bf",
   "modules": [
    {
     "title": "Foundations",
     "lessons": [
      {
       "id": "azure-resource-hierarchy",
       "title": "Azure Resource Hierarchy",
       "blurb": "A guided tour of \u201cAzure Resource Hierarchy\u201d: what it is, where it sits in the stack, and the flow to watch as data moves through it.",
       "level": "Beginner",
       "minutes": 9,
       "archetype": "azure"
      },
      {
       "id": "virtual-networks-and-subnets",
       "title": "Virtual Networks and Subnets",
       "blurb": "See how \u201cVirtual Networks and Subnets\u201d connects to the pieces around it, what can go wrong, and how experienced teams keep it reliable.",
       "level": "Beginner",
       "minutes": 7,
       "archetype": "azure"
      },
      {
       "id": "azure-app-service",
       "title": "Azure App Service",
       "blurb": "A practical look at \u201cAzure App Service\u201d inside Foundations \u2014 key ideas first, then the trade-offs that matter in production.",
       "level": "Beginner",
       "minutes": 6,
       "archetype": "azure"
      },
      {
       "id": "azure-functions-and-triggers",
       "title": "Azure Functions and Triggers",
       "blurb": "From first principles to production practice: \u201cAzure Functions and Triggers\u201d explained with an animated flow and checks along the way.",
       "level": "Beginner",
       "minutes": 14,
       "archetype": "azure"
      }
     ]
    },
    {
     "title": "Data and Messaging",
     "lessons": [
      {
       "id": "azure-cosmos-db-essentials",
       "title": "Azure Cosmos DB Essentials",
       "blurb": "A practical look at \u201cAzure Cosmos DB Essentials\u201d inside Data and Messaging \u2014 key ideas first, then the trade-offs that matter in production.",
       "level": "Intermediate",
       "minutes": 6,
       "archetype": "pipeline"
      },
      {
       "id": "azure-sql-and-managed-databases",
       "title": "Azure SQL and Managed Databases",
       "blurb": "A guided tour of \u201cAzure SQL and Managed Databases\u201d: what it is, where it sits in the stack, and the flow to watch as data moves through it.",
       "level": "Intermediate",
       "minutes": 9,
       "archetype": "pipeline"
      },
      {
       "id": "blob-storage-and-lifecycle-rules",
       "title": "Blob Storage and Lifecycle Rules",
       "blurb": "From first principles to production practice: \u201cBlob Storage and Lifecycle Rules\u201d explained with an animated flow and checks along the way.",
       "level": "Intermediate",
       "minutes": 8,
       "archetype": "pipeline"
      },
      {
       "id": "azure-service-bus-messaging",
       "title": "Azure Service Bus Messaging",
       "blurb": "A practical look at \u201cAzure Service Bus Messaging\u201d inside Data and Messaging \u2014 key ideas first, then the trade-offs that matter in production.",
       "level": "Advanced",
       "minutes": 9,
       "archetype": "pipeline"
      }
     ]
    },
    {
     "title": "Edge and Governance",
     "lessons": [
      {
       "id": "azure-front-door-and-load-balancing",
       "title": "Azure Front Door and Load Balancing",
       "blurb": "See how \u201cAzure Front Door and Load Balancing\u201d connects to the pieces around it, what can go wrong, and how experienced teams keep it reliable.",
       "level": "Intermediate",
       "minutes": 7,
       "archetype": "azure"
      },
      {
       "id": "key-vault-and-secrets",
       "title": "Key Vault and Secrets",
       "blurb": "Understand \u201cKey Vault and Secrets\u201d by watching it work: the inputs it needs, the decisions it makes, and the failures to design for.",
       "level": "Intermediate",
       "minutes": 14,
       "archetype": "security"
      },
      {
       "id": "azure-policy-and-governance",
       "title": "Azure Policy and Governance",
       "blurb": "From first principles to production practice: \u201cAzure Policy and Governance\u201d explained with an animated flow and checks along the way.",
       "level": "Advanced",
       "minutes": 14,
       "archetype": "azure"
      },
      {
       "id": "landing-zones-that-scale",
       "title": "Landing Zones That Scale",
       "blurb": "See how \u201cLanding Zones That Scale\u201d connects to the pieces around it, what can go wrong, and how experienced teams keep it reliable.",
       "level": "Advanced",
       "minutes": 7,
       "archetype": "azure"
      }
     ]
    }
   ]
  },
  {
   "id": "aiops",
   "name": "AIOps",
   "description": "Use AI to run systems: smarter alerts, faster root-cause analysis, and safe auto-remediation.",
   "color": "#facc15",
   "modules": [
    {
     "title": "Signals",
     "lessons": [
      {
       "id": "signals-metrics-logs-traces",
       "title": "Signals: Metrics, Logs, Traces",
       "blurb": "Understand \u201cSignals: Metrics, Logs, Traces\u201d by watching it work: the inputs it needs, the decisions it makes, and the failures to design for.",
       "level": "Beginner",
       "minutes": 8,
       "archetype": "observability"
      },
      {
       "id": "anomaly-detection-on-telemetry",
       "title": "Anomaly Detection on Telemetry",
       "blurb": "See how \u201cAnomaly Detection on Telemetry\u201d connects to the pieces around it, what can go wrong, and how experienced teams keep it reliable.",
       "level": "Beginner",
       "minutes": 13,
       "archetype": "observability"
      },
      {
       "id": "alert-fatigue-and-triage",
       "title": "Alert Fatigue and Triage",
       "blurb": "Break \u201cAlert Fatigue and Triage\u201d down layer by layer, then follow a request through the diagram to see each part do its job.",
       "level": "Beginner",
       "minutes": 13,
       "archetype": "observability"
      },
      {
       "id": "root-cause-analysis-with-ai",
       "title": "Root-Cause Analysis with AI",
       "blurb": "See how \u201cRoot-Cause Analysis with AI\u201d connects to the pieces around it, what can go wrong, and how experienced teams keep it reliable.",
       "level": "Intermediate",
       "minutes": 7,
       "archetype": "observability"
      }
     ]
    },
    {
     "title": "Automation",
     "lessons": [
      {
       "id": "incident-copilots",
       "title": "Incident Copilots",
       "blurb": "Break \u201cIncident Copilots\u201d down layer by layer, then follow a request through the diagram to see each part do its job.",
       "level": "Intermediate",
       "minutes": 13,
       "archetype": "observability"
      },
      {
       "id": "predictive-capacity-planning",
       "title": "Predictive Capacity Planning",
       "blurb": "Understand \u201cPredictive Capacity Planning\u201d by watching it work: the inputs it needs, the decisions it makes, and the failures to design for.",
       "level": "Intermediate",
       "minutes": 8,
       "archetype": "agent"
      },
      {
       "id": "log-intelligence-and-clustering",
       "title": "Log Intelligence and Clustering",
       "blurb": "From first principles to production practice: \u201cLog Intelligence and Clustering\u201d explained with an animated flow and checks along the way.",
       "level": "Intermediate",
       "minutes": 14,
       "archetype": "observability"
      },
      {
       "id": "auto-remediation-playbooks",
       "title": "Auto-Remediation Playbooks",
       "blurb": "A guided tour of \u201cAuto-Remediation Playbooks\u201d: what it is, where it sits in the stack, and the flow to watch as data moves through it.",
       "level": "Advanced",
       "minutes": 12,
       "archetype": "observability"
      }
     ]
    },
    {
     "title": "Reliability Practice",
     "lessons": [
      {
       "id": "slos-and-error-budgets",
       "title": "SLOs and Error Budgets",
       "blurb": "A guided tour of \u201cSLOs and Error Budgets\u201d: what it is, where it sits in the stack, and the flow to watch as data moves through it.",
       "level": "Intermediate",
       "minutes": 12,
       "archetype": "observability"
      },
      {
       "id": "observability-for-llm-apps",
       "title": "Observability for LLM Apps",
       "blurb": "From first principles to production practice: \u201cObservability for LLM Apps\u201d explained with an animated flow and checks along the way.",
       "level": "Intermediate",
       "minutes": 11,
       "archetype": "observability"
      },
      {
       "id": "on-call-runbooks-that-work",
       "title": "On-Call Runbooks That Work",
       "blurb": "A guided tour of \u201cOn-Call Runbooks That Work\u201d: what it is, where it sits in the stack, and the flow to watch as data moves through it.",
       "level": "Advanced",
       "minutes": 12,
       "archetype": "observability"
      },
      {
       "id": "postmortems-without-blame",
       "title": "Postmortems Without Blame",
       "blurb": "From first principles to production practice: \u201cPostmortems Without Blame\u201d explained with an animated flow and checks along the way.",
       "level": "Advanced",
       "minutes": 11,
       "archetype": "observability"
      }
     ]
    }
   ]
  },
  {
   "id": "mlops",
   "name": "MLOps",
   "description": "Ship models like software: pipelines, registries, evaluation gates, and drift detection.",
   "color": "#4ade80",
   "modules": [
    {
     "title": "Pipelines",
     "lessons": [
      {
       "id": "from-notebook-to-pipeline",
       "title": "From Notebook to Pipeline",
       "blurb": "A practical look at \u201cFrom Notebook to Pipeline\u201d inside Pipelines \u2014 key ideas first, then the trade-offs that matter in production.",
       "level": "Beginner",
       "minutes": 12,
       "archetype": "pipeline"
      },
      {
       "id": "feature-stores",
       "title": "Feature Stores",
       "blurb": "See how \u201cFeature Stores\u201d connects to the pieces around it, what can go wrong, and how experienced teams keep it reliable.",
       "level": "Beginner",
       "minutes": 10,
       "archetype": "training"
      },
      {
       "id": "experiment-tracking",
       "title": "Experiment Tracking",
       "blurb": "See how \u201cExperiment Tracking\u201d connects to the pieces around it, what can go wrong, and how experienced teams keep it reliable.",
       "level": "Beginner",
       "minutes": 13,
       "archetype": "training"
      },
      {
       "id": "model-registry-and-lineage",
       "title": "Model Registry and Lineage",
       "blurb": "From first principles to production practice: \u201cModel Registry and Lineage\u201d explained with an animated flow and checks along the way.",
       "level": "Intermediate",
       "minutes": 14,
       "archetype": "training"
      }
     ]
    },
    {
     "title": "Deployment",
     "lessons": [
      {
       "id": "training-pipelines-at-scale",
       "title": "Training Pipelines at Scale",
       "blurb": "From first principles to production practice: \u201cTraining Pipelines at Scale\u201d explained with an animated flow and checks along the way.",
       "level": "Intermediate",
       "minutes": 8,
       "archetype": "training"
      },
      {
       "id": "model-evaluation-gates",
       "title": "Model Evaluation Gates",
       "blurb": "Break \u201cModel Evaluation Gates\u201d down layer by layer, then follow a request through the diagram to see each part do its job.",
       "level": "Intermediate",
       "minutes": 10,
       "archetype": "training"
      },
      {
       "id": "canary-and-shadow-deployments",
       "title": "Canary and Shadow Deployments",
       "blurb": "Break \u201cCanary and Shadow Deployments\u201d down layer by layer, then follow a request through the diagram to see each part do its job.",
       "level": "Intermediate",
       "minutes": 7,
       "archetype": "deploy"
      },
      {
       "id": "drift-detection-in-production",
       "title": "Drift Detection in Production",
       "blurb": "Understand \u201cDrift Detection in Production\u201d by watching it work: the inputs it needs, the decisions it makes, and the failures to design for.",
       "level": "Advanced",
       "minutes": 11,
       "archetype": "training"
      }
     ]
    },
    {
     "title": "Operations",
     "lessons": [
      {
       "id": "data-versioning",
       "title": "Data Versioning",
       "blurb": "A guided tour of \u201cData Versioning\u201d: what it is, where it sits in the stack, and the flow to watch as data moves through it.",
       "level": "Intermediate",
       "minutes": 6,
       "archetype": "training"
      },
      {
       "id": "gpu-scheduling-basics",
       "title": "GPU Scheduling Basics",
       "blurb": "A practical look at \u201cGPU Scheduling Basics\u201d inside Operations \u2014 key ideas first, then the trade-offs that matter in production.",
       "level": "Intermediate",
       "minutes": 12,
       "archetype": "training"
      },
      {
       "id": "retraining-triggers",
       "title": "Retraining Triggers",
       "blurb": "See how \u201cRetraining Triggers\u201d connects to the pieces around it, what can go wrong, and how experienced teams keep it reliable.",
       "level": "Advanced",
       "minutes": 10,
       "archetype": "training"
      },
      {
       "id": "ml-platform-team-topologies",
       "title": "ML Platform Team Topologies",
       "blurb": "From first principles to production practice: \u201cML Platform Team Topologies\u201d explained with an animated flow and checks along the way.",
       "level": "Advanced",
       "minutes": 14,
       "archetype": "training"
      }
     ]
    }
   ]
  },
  {
   "id": "ai-security-governance",
   "name": "AI Security & Governance",
   "description": "Defend AI systems against injection, exfiltration and misuse \u2014 and prove they are under control.",
   "color": "#f87171",
   "modules": [
    {
     "title": "Threats",
     "lessons": [
      {
       "id": "threat-modeling-ai-systems",
       "title": "Threat Modeling AI Systems",
       "blurb": "A guided tour of \u201cThreat Modeling AI Systems\u201d: what it is, where it sits in the stack, and the flow to watch as data moves through it.",
       "level": "Beginner",
       "minutes": 9,
       "archetype": "security"
      },
      {
       "id": "prompt-injection-attacks",
       "title": "Prompt Injection Attacks",
       "blurb": "Understand \u201cPrompt Injection Attacks\u201d by watching it work: the inputs it needs, the decisions it makes, and the failures to design for.",
       "level": "Beginner",
       "minutes": 11,
       "archetype": "security"
      },
      {
       "id": "data-exfiltration-via-tools",
       "title": "Data Exfiltration via Tools",
       "blurb": "A guided tour of \u201cData Exfiltration via Tools\u201d: what it is, where it sits in the stack, and the flow to watch as data moves through it.",
       "level": "Beginner",
       "minutes": 6,
       "archetype": "security"
      },
      {
       "id": "jailbreaks-and-defenses",
       "title": "Jailbreaks and Defenses",
       "blurb": "Break \u201cJailbreaks and Defenses\u201d down layer by layer, then follow a request through the diagram to see each part do its job.",
       "level": "Intermediate",
       "minutes": 13,
       "archetype": "security"
      }
     ]
    },
    {
     "title": "Controls",
     "lessons": [
      {
       "id": "pii-detection-and-redaction",
       "title": "PII Detection and Redaction",
       "blurb": "From first principles to production practice: \u201cPII Detection and Redaction\u201d explained with an animated flow and checks along the way.",
       "level": "Intermediate",
       "minutes": 11,
       "archetype": "security"
      },
      {
       "id": "access-control-for-agents",
       "title": "Access Control for Agents",
       "blurb": "A guided tour of \u201cAccess Control for Agents\u201d: what it is, where it sits in the stack, and the flow to watch as data moves through it.",
       "level": "Intermediate",
       "minutes": 6,
       "archetype": "security"
      },
      {
       "id": "audit-logs-for-ai-decisions",
       "title": "Audit Logs for AI Decisions",
       "blurb": "A practical look at \u201cAudit Logs for AI Decisions\u201d inside Controls \u2014 key ideas first, then the trade-offs that matter in production.",
       "level": "Intermediate",
       "minutes": 9,
       "archetype": "security"
      },
      {
       "id": "red-teaming-your-own-app",
       "title": "Red Teaming Your Own App",
       "blurb": "A practical look at \u201cRed Teaming Your Own App\u201d inside Controls \u2014 key ideas first, then the trade-offs that matter in production.",
       "level": "Advanced",
       "minutes": 6,
       "archetype": "security"
      }
     ]
    },
    {
     "title": "Governance",
     "lessons": [
      {
       "id": "responsible-ai-reviews",
       "title": "Responsible AI Reviews",
       "blurb": "A guided tour of \u201cResponsible AI Reviews\u201d: what it is, where it sits in the stack, and the flow to watch as data moves through it.",
       "level": "Intermediate",
       "minutes": 9,
       "archetype": "security"
      },
      {
       "id": "model-and-data-provenance",
       "title": "Model and Data Provenance",
       "blurb": "From first principles to production practice: \u201cModel and Data Provenance\u201d explained with an animated flow and checks along the way.",
       "level": "Intermediate",
       "minutes": 8,
       "archetype": "security"
      },
      {
       "id": "regulatory-readiness",
       "title": "Regulatory Readiness",
       "blurb": "Understand \u201cRegulatory Readiness\u201d by watching it work: the inputs it needs, the decisions it makes, and the failures to design for.",
       "level": "Advanced",
       "minutes": 14,
       "archetype": "security"
      },
      {
       "id": "incident-response-for-ai",
       "title": "Incident Response for AI",
       "blurb": "A guided tour of \u201cIncident Response for AI\u201d: what it is, where it sits in the stack, and the flow to watch as data moves through it.",
       "level": "Advanced",
       "minutes": 6,
       "archetype": "observability"
      }
     ]
    }
   ]
  },
  {
   "id": "devops-delivery",
   "name": "DevOps & Delivery",
   "description": "Deliver AI software continuously: CI, containers, Kubernetes, GitOps, and safe releases.",
   "color": "#94a3b8",
   "modules": [
    {
     "title": "Build and Ship",
     "lessons": [
      {
       "id": "ci-pipelines-that-stay-fast",
       "title": "CI Pipelines That Stay Fast",
       "blurb": "Understand \u201cCI Pipelines That Stay Fast\u201d by watching it work: the inputs it needs, the decisions it makes, and the failures to design for.",
       "level": "Beginner",
       "minutes": 14,
       "archetype": "deploy"
      },
      {
       "id": "containers-for-ai-workloads",
       "title": "Containers for AI Workloads",
       "blurb": "Break \u201cContainers for AI Workloads\u201d down layer by layer, then follow a request through the diagram to see each part do its job.",
       "level": "Beginner",
       "minutes": 7,
       "archetype": "deploy"
      },
      {
       "id": "kubernetes-essentials",
       "title": "Kubernetes Essentials",
       "blurb": "Understand \u201cKubernetes Essentials\u201d by watching it work: the inputs it needs, the decisions it makes, and the failures to design for.",
       "level": "Beginner",
       "minutes": 14,
       "archetype": "deploy"
      },
      {
       "id": "helm-and-gitops",
       "title": "Helm and GitOps",
       "blurb": "A practical look at \u201cHelm and GitOps\u201d inside Build and Ship \u2014 key ideas first, then the trade-offs that matter in production.",
       "level": "Intermediate",
       "minutes": 6,
       "archetype": "deploy"
      }
     ]
    },
    {
     "title": "Release Engineering",
     "lessons": [
      {
       "id": "infrastructure-as-code",
       "title": "Infrastructure as Code",
       "blurb": "From first principles to production practice: \u201cInfrastructure as Code\u201d explained with an animated flow and checks along the way.",
       "level": "Intermediate",
       "minutes": 14,
       "archetype": "deploy"
      },
      {
       "id": "blue-green-and-canary-releases",
       "title": "Blue-Green and Canary Releases",
       "blurb": "A guided tour of \u201cBlue-Green and Canary Releases\u201d: what it is, where it sits in the stack, and the flow to watch as data moves through it.",
       "level": "Intermediate",
       "minutes": 6,
       "archetype": "deploy"
      },
      {
       "id": "feature-flags",
       "title": "Feature Flags",
       "blurb": "Understand \u201cFeature Flags\u201d by watching it work: the inputs it needs, the decisions it makes, and the failures to design for.",
       "level": "Intermediate",
       "minutes": 11,
       "archetype": "deploy"
      },
      {
       "id": "secrets-in-ci-cd",
       "title": "Secrets in CI/CD",
       "blurb": "Understand \u201cSecrets in CI/CD\u201d by watching it work: the inputs it needs, the decisions it makes, and the failures to design for.",
       "level": "Advanced",
       "minutes": 11,
       "archetype": "security"
      }
     ]
    },
    {
     "title": "Operate",
     "lessons": [
      {
       "id": "rollbacks-and-recovery",
       "title": "Rollbacks and Recovery",
       "blurb": "Understand \u201cRollbacks and Recovery\u201d by watching it work: the inputs it needs, the decisions it makes, and the failures to design for.",
       "level": "Intermediate",
       "minutes": 11,
       "archetype": "deploy"
      },
      {
       "id": "load-testing-ai-endpoints",
       "title": "Load Testing AI Endpoints",
       "blurb": "See how \u201cLoad Testing AI Endpoints\u201d connects to the pieces around it, what can go wrong, and how experienced teams keep it reliable.",
       "level": "Intermediate",
       "minutes": 13,
       "archetype": "training"
      },
      {
       "id": "release-checklists",
       "title": "Release Checklists",
       "blurb": "A guided tour of \u201cRelease Checklists\u201d: what it is, where it sits in the stack, and the flow to watch as data moves through it.",
       "level": "Advanced",
       "minutes": 9,
       "archetype": "deploy"
      },
      {
       "id": "platform-engineering-basics",
       "title": "Platform Engineering Basics",
       "blurb": "Break \u201cPlatform Engineering Basics\u201d down layer by layer, then follow a request through the diagram to see each part do its job.",
       "level": "Advanced",
       "minutes": 13,
       "archetype": "deploy"
      }
     ]
    }
   ]
  },
  {
   "id": "system-design-for-ai",
   "name": "System Design for AI",
   "description": "Architect AI products that stay fast, affordable, and available as usage grows.",
   "color": "#e879f9",
   "modules": [
    {
     "title": "Request Path",
     "lessons": [
      {
       "id": "designing-a-chat-backend",
       "title": "Designing a Chat Backend",
       "blurb": "Break \u201cDesigning a Chat Backend\u201d down layer by layer, then follow a request through the diagram to see each part do its job.",
       "level": "Beginner",
       "minutes": 13,
       "archetype": "system"
      },
      {
       "id": "streaming-responses-with-sse",
       "title": "Streaming Responses with SSE",
       "blurb": "Break \u201cStreaming Responses with SSE\u201d down layer by layer, then follow a request through the diagram to see each part do its job.",
       "level": "Beginner",
       "minutes": 13,
       "archetype": "pipeline"
      },
      {
       "id": "rate-limiting-and-queues",
       "title": "Rate Limiting and Queues",
       "blurb": "See how \u201cRate Limiting and Queues\u201d connects to the pieces around it, what can go wrong, and how experienced teams keep it reliable.",
       "level": "Beginner",
       "minutes": 7,
       "archetype": "system"
      },
      {
       "id": "caching-llm-responses",
       "title": "Caching LLM Responses",
       "blurb": "Break \u201cCaching LLM Responses\u201d down layer by layer, then follow a request through the diagram to see each part do its job.",
       "level": "Intermediate",
       "minutes": 10,
       "archetype": "system"
      }
     ]
    },
    {
     "title": "Scale and Tenancy",
     "lessons": [
      {
       "id": "scaling-vector-search",
       "title": "Scaling Vector Search",
       "blurb": "Understand \u201cScaling Vector Search\u201d by watching it work: the inputs it needs, the decisions it makes, and the failures to design for.",
       "level": "Intermediate",
       "minutes": 14,
       "archetype": "rag"
      },
      {
       "id": "multi-tenant-ai-platforms",
       "title": "Multi-Tenant AI Platforms",
       "blurb": "Understand \u201cMulti-Tenant AI Platforms\u201d by watching it work: the inputs it needs, the decisions it makes, and the failures to design for.",
       "level": "Intermediate",
       "minutes": 8,
       "archetype": "system"
      },
      {
       "id": "designing-for-model-outages",
       "title": "Designing for Model Outages",
       "blurb": "Break \u201cDesigning for Model Outages\u201d down layer by layer, then follow a request through the diagram to see each part do its job.",
       "level": "Intermediate",
       "minutes": 7,
       "archetype": "system"
      },
      {
       "id": "cost-aware-architecture",
       "title": "Cost-Aware Architecture",
       "blurb": "See how \u201cCost-Aware Architecture\u201d connects to the pieces around it, what can go wrong, and how experienced teams keep it reliable.",
       "level": "Advanced",
       "minutes": 10,
       "archetype": "system"
      }
     ]
    },
    {
     "title": "Trade-offs",
     "lessons": [
      {
       "id": "latency-budgets-end-to-end",
       "title": "Latency Budgets End to End",
       "blurb": "From first principles to production practice: \u201cLatency Budgets End to End\u201d explained with an animated flow and checks along the way.",
       "level": "Intermediate",
       "minutes": 11,
       "archetype": "system"
      },
      {
       "id": "consistency-vs-availability",
       "title": "Consistency vs Availability",
       "blurb": "Break \u201cConsistency vs Availability\u201d down layer by layer, then follow a request through the diagram to see each part do its job.",
       "level": "Intermediate",
       "minutes": 13,
       "archetype": "system"
      },
      {
       "id": "designing-an-agent-platform",
       "title": "Designing an Agent Platform",
       "blurb": "A guided tour of \u201cDesigning an Agent Platform\u201d: what it is, where it sits in the stack, and the flow to watch as data moves through it.",
       "level": "Advanced",
       "minutes": 9,
       "archetype": "agent"
      },
      {
       "id": "capacity-planning-for-inference",
       "title": "Capacity Planning for Inference",
       "blurb": "See how \u201cCapacity Planning for Inference\u201d connects to the pieces around it, what can go wrong, and how experienced teams keep it reliable.",
       "level": "Advanced",
       "minutes": 10,
       "archetype": "agent"
      }
     ]
    }
   ]
  },
  {
   "id": "data-engineering",
   "name": "Data Engineering",
   "description": "Move, shape, and govern the data that models and products depend on.",
   "color": "#fbbf24",
   "modules": [
    {
     "title": "Pipelines",
     "lessons": [
      {
       "id": "batch-vs-streaming-pipelines",
       "title": "Batch vs Streaming Pipelines",
       "blurb": "A guided tour of \u201cBatch vs Streaming Pipelines\u201d: what it is, where it sits in the stack, and the flow to watch as data moves through it.",
       "level": "Beginner",
       "minutes": 6,
       "archetype": "pipeline"
      },
      {
       "id": "etl-and-elt-patterns",
       "title": "ETL and ELT Patterns",
       "blurb": "Break \u201cETL and ELT Patterns\u201d down layer by layer, then follow a request through the diagram to see each part do its job.",
       "level": "Beginner",
       "minutes": 10,
       "archetype": "pipeline"
      },
      {
       "id": "data-lakes-and-lakehouses",
       "title": "Data Lakes and Lakehouses",
       "blurb": "From first principles to production practice: \u201cData Lakes and Lakehouses\u201d explained with an animated flow and checks along the way.",
       "level": "Beginner",
       "minutes": 8,
       "archetype": "pipeline"
      },
      {
       "id": "schema-evolution",
       "title": "Schema Evolution",
       "blurb": "Break \u201cSchema Evolution\u201d down layer by layer, then follow a request through the diagram to see each part do its job.",
       "level": "Intermediate",
       "minutes": 13,
       "archetype": "pipeline"
      }
     ]
    },
    {
     "title": "Freshness and Quality",
     "lessons": [
      {
       "id": "change-data-capture",
       "title": "Change Data Capture",
       "blurb": "See how \u201cChange Data Capture\u201d connects to the pieces around it, what can go wrong, and how experienced teams keep it reliable.",
       "level": "Intermediate",
       "minutes": 10,
       "archetype": "pipeline"
      },
      {
       "id": "data-quality-checks",
       "title": "Data Quality Checks",
       "blurb": "Break \u201cData Quality Checks\u201d down layer by layer, then follow a request through the diagram to see each part do its job.",
       "level": "Intermediate",
       "minutes": 13,
       "archetype": "pipeline"
      },
      {
       "id": "orchestration-with-dags",
       "title": "Orchestration with DAGs",
       "blurb": "A guided tour of \u201cOrchestration with DAGs\u201d: what it is, where it sits in the stack, and the flow to watch as data moves through it.",
       "level": "Intermediate",
       "minutes": 6,
       "archetype": "pipeline"
      },
      {
       "id": "real-time-features-for-ml",
       "title": "Real-Time Features for ML",
       "blurb": "Understand \u201cReal-Time Features for ML\u201d by watching it work: the inputs it needs, the decisions it makes, and the failures to design for.",
       "level": "Advanced",
       "minutes": 8,
       "archetype": "pipeline"
      }
     ]
    },
    {
     "title": "Trust",
     "lessons": [
      {
       "id": "partitioning-and-indexing",
       "title": "Partitioning and Indexing",
       "blurb": "From first principles to production practice: \u201cPartitioning and Indexing\u201d explained with an animated flow and checks along the way.",
       "level": "Intermediate",
       "minutes": 14,
       "archetype": "pipeline"
      },
      {
       "id": "data-contracts",
       "title": "Data Contracts",
       "blurb": "From first principles to production practice: \u201cData Contracts\u201d explained with an animated flow and checks along the way.",
       "level": "Intermediate",
       "minutes": 14,
       "archetype": "pipeline"
      },
      {
       "id": "lineage-and-catalogs",
       "title": "Lineage and Catalogs",
       "blurb": "Understand \u201cLineage and Catalogs\u201d by watching it work: the inputs it needs, the decisions it makes, and the failures to design for.",
       "level": "Advanced",
       "minutes": 11,
       "archetype": "pipeline"
      },
      {
       "id": "governing-sensitive-data",
       "title": "Governing Sensitive Data",
       "blurb": "Break \u201cGoverning Sensitive Data\u201d down layer by layer, then follow a request through the diagram to see each part do its job.",
       "level": "Advanced",
       "minutes": 10,
       "archetype": "pipeline"
      }
     ]
    }
   ]
  }
 ]
};
