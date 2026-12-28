// Layers curriculum data — original titles and descriptions.
// Four tracks: Advanced AI (10 modules / 70 lessons), AI Agents & LLMs
// (8 modules / 24 lessons), AIOps & MLOps (6 modules / 20 lessons) and
// System Design (9 modules / 38 lessons) — 152 lessons total.
// Steps, takeaways and quizzes are generated in
// app.js from each lesson's archetype + metadata.
window.LAYERS_DATA = {
 "tracks": [
  {
   "id": "advanced-ai-engineering-agents-security",
   "name": "Advanced AI: Engineering, Agents & Security",
   "description": "Go past the demo: shape models yourself, serve them fast, build agents that act safely, and prove the whole system holds up in production.",
   "color": "#7c3aed",
   "tile": "lavender",
   "badge": "NEW",
   "icon": "shield",
   "modules": [
    {
     "eyebrow": "Advanced AI 01",
     "title": "Advanced LLM Engineering",
     "description": "Shape models yourself: fine-tuning, adapters, preference training, synthetic data, distillation, quantization and the GPUs underneath.",
     "lessons": [
      {
       "id": "fine-tuning-a-model-end-to-end",
       "title": "Fine-Tuning a Model End to End",
       "blurb": "Follow one tuning run from messy raw examples to a versioned model you can roll back: cleaning, splitting, training, scoring and release gates.",
       "level": "Advanced",
       "minutes": 12,
       "archetype": "training"
      },
      {
       "id": "fine-tuning-with-lora",
       "title": "LoRA and QLoRA in Practice",
       "blurb": "Train a small set of adapter weights instead of the whole network, and see how 4-bit base weights let a large model fit on a single GPU.",
       "level": "Advanced",
       "minutes": 11,
       "archetype": "training"
      },
      {
       "id": "instruction-tuning-and-rlhf",
       "title": "Preference Training: RLHF and DPO",
       "blurb": "Turn human rankings into better behaviour — first with a reward model and RL, then with the simpler direct preference loss.",
       "level": "Advanced",
       "minutes": 12,
       "archetype": "training"
      },
      {
       "id": "synthetic-data-pipelines",
       "title": "Synthetic Data Without the Poison",
       "blurb": "Use a strong teacher model to draft training examples, then filter, deduplicate and mix them so quality rises instead of collapsing.",
       "level": "Intermediate",
       "minutes": 10,
       "archetype": "pipeline"
      },
      {
       "id": "distillation-big-teacher-small-student",
       "title": "Distilling a Teacher into a Student",
       "blurb": "Compress a big model's judgement into a smaller one with soft labels, and measure exactly what quality you traded for speed.",
       "level": "Advanced",
       "minutes": 10,
       "archetype": "training"
      },
      {
       "id": "quantization-and-smaller-models",
       "title": "Quantization: Fewer Bits, Same Brain",
       "blurb": "Shrink weights from 16-bit to 8-bit to 4-bit, watch memory and latency fall, and learn where accuracy starts to bleed.",
       "level": "Advanced",
       "minutes": 10,
       "archetype": "training"
      },
      {
       "id": "training-across-many-gpus",
       "title": "Training Across Many GPUs",
       "blurb": "Split one job across a cluster with data, tensor and pipeline parallelism, sharded optimizers and checkpoint recovery.",
       "level": "Advanced",
       "minutes": 13,
       "archetype": "training"
      },
      {
       "id": "gpu-architecture-and-memory-bandwidth",
       "title": "GPUs Inside: Compute, Memory, Bandwidth",
       "blurb": "Why generating text is usually limited by memory bandwidth while reading a prompt is limited by compute — SMs, tensor cores, HBM and the KV cache competing for space.",
       "level": "Advanced",
       "minutes": 12,
       "archetype": "llm"
      }
     ]
    },
    {
     "eyebrow": "Advanced AI 02",
     "title": "Multimodal AI",
     "description": "Models that see, hear, speak and create: vision-language systems, speech, voice agents, audio, video and generation.",
     "lessons": [
      {
       "id": "multimodal-models-vision-text",
       "title": "Vision-Language Models, Layer by Layer",
       "blurb": "An image encoder and a projector teach a text model to see: follow pixels as they become tokens in one shared stream.",
       "level": "Intermediate",
       "minutes": 10,
       "archetype": "llm"
      },
      {
       "id": "reading-images-ocr-charts-and-grounding",
       "title": "Reading Images: OCR, Charts and Grounding",
       "blurb": "Extract text, read a chart and point at the exact region an answer came from — plus the failure modes to test for.",
       "level": "Intermediate",
       "minutes": 9,
       "archetype": "llm"
      },
      {
       "id": "speech-in-speech-out",
       "title": "Speech In, Speech Out",
       "blurb": "Features, encoders and vocoders: how audio becomes text and text becomes a voice that sounds human.",
       "level": "Intermediate",
       "minutes": 10,
       "archetype": "system"
      },
      {
       "id": "real-time-voice-agents",
       "title": "Real-Time Voice Agents",
       "blurb": "Streaming audio, turn-taking and barge-in inside a one-second budget, with tools the agent can call mid-sentence.",
       "level": "Advanced",
       "minutes": 11,
       "archetype": "agent"
      },
      {
       "id": "audio-intelligence-and-speaker-id",
       "title": "Audio Intelligence and Speaker ID",
       "blurb": "Who spoke, when, and is it really them? Diarization, verification and the risk of cloned voices.",
       "level": "Intermediate",
       "minutes": 9,
       "archetype": "observability"
      },
      {
       "id": "video-understanding-at-scale",
       "title": "Video Understanding at Scale",
       "blurb": "Sample frames, track objects over time and search hours of footage with embeddings instead of eyeballs.",
       "level": "Advanced",
       "minutes": 10,
       "archetype": "pipeline"
      },
      {
       "id": "diffusion-models-and-image-generation",
       "title": "Diffusion Models and Image Generation",
       "blurb": "Start from pure noise and denoise step by step, guided by text, until a picture resolves.",
       "level": "Intermediate",
       "minutes": 11,
       "archetype": "llm"
      },
      {
       "id": "video-generation-and-consistency",
       "title": "Generating Video That Holds Together",
       "blurb": "Diffusion in space and time: how video models keep faces, objects and motion consistent across frames, and what that costs in compute.",
       "level": "Advanced",
       "minutes": 11,
       "archetype": "llm"
      }
     ]
    },
    {
     "eyebrow": "Advanced AI 03",
     "title": "Advanced AI Application Engineering",
     "description": "The serving layer: long context, KV cache and paged attention, speculative decoding, batching, GPU scheduling, routing and caching.",
     "lessons": [
      {
       "id": "context-windows-and-their-limits",
       "title": "Long Context: What It Really Costs",
       "blurb": "Attention cost, position scaling and sparse tricks — and the point where retrieval beats a bigger window.",
       "level": "Advanced",
       "minutes": 11,
       "archetype": "llm"
      },
      {
       "id": "the-kv-cache-and-paged-attention",
       "title": "The KV Cache and Paged Attention",
       "blurb": "Why cached keys and values eat GPU memory, and how paging them like an operating system lets far more chats run at once.",
       "level": "Advanced",
       "minutes": 12,
       "archetype": "system"
      },
      {
       "id": "speculative-decoding",
       "title": "Speculative Decoding",
       "blurb": "A small draft model guesses several tokens and the big model verifies them in one pass — faster output, identical distribution.",
       "level": "Advanced",
       "minutes": 10,
       "archetype": "llm"
      },
      {
       "id": "serving-with-continuous-batching",
       "title": "Serving with Continuous Batching",
       "blurb": "Keep GPUs busy by admitting new requests mid-generation instead of waiting for whole batches to finish.",
       "level": "Advanced",
       "minutes": 10,
       "archetype": "system"
      },
      {
       "id": "gpu-scheduling-basics",
       "title": "GPU Scheduling for Model Fleets",
       "blurb": "Share scarce accelerators across teams with quotas, priorities, cold-start control and safe rollouts.",
       "level": "Advanced",
       "minutes": 11,
       "archetype": "deploy"
      },
      {
       "id": "model-routing-by-difficulty",
       "title": "Model Routing by Difficulty",
       "blurb": "Send easy prompts to a small model and hard ones to the frontier, with a classifier making the call in milliseconds.",
       "level": "Intermediate",
       "minutes": 9,
       "archetype": "system"
      },
      {
       "id": "caching-at-every-layer",
       "title": "Caching at Every Layer",
       "blurb": "Exact, semantic and prefix caches: answer repeats without touching the model, and know when a cached answer goes stale.",
       "level": "Intermediate",
       "minutes": 9,
       "archetype": "system"
      }
     ]
    },
    {
     "eyebrow": "Advanced AI 04",
     "title": "Advanced Agentic Systems",
     "description": "Agents that do real work: coding, browsing, long-running jobs, identity, sandboxing, handoffs and a human in the loop.",
     "lessons": [
      {
       "id": "code-generation-systems",
       "title": "Autonomous Coding Agents",
       "blurb": "From ticket to pull request: explore the repo, plan, edit, run tests, read failures and retry — inside a sandbox with budgets.",
       "level": "Advanced",
       "minutes": 12,
       "archetype": "agent"
      },
      {
       "id": "browser-and-computer-use-agents",
       "title": "Browser and Computer-Use Agents",
       "blurb": "Agents that click through software with no API: screenshots in, actions out, confirmations before anything irreversible.",
       "level": "Advanced",
       "minutes": 11,
       "archetype": "agent"
      },
      {
       "id": "long-running-agents-and-checkpoints",
       "title": "Long-Running Agents and Checkpoints",
       "blurb": "Work that takes hours must survive restarts: event logs, replay, idempotency keys and human approval waits.",
       "level": "Advanced",
       "minutes": 11,
       "archetype": "agent"
      },
      {
       "id": "agent-identity-and-delegation",
       "title": "Agent Identity and Delegation",
       "blurb": "Give every agent its own scoped, short-lived identity so it can act for a user without exceeding that user's rights.",
       "level": "Advanced",
       "minutes": 10,
       "archetype": "security"
      },
      {
       "id": "sandboxing-tool-execution",
       "title": "Sandboxing Agent Execution",
       "blurb": "Run agent-written code in a locked, disposable box: no secrets inside, deny-by-default network, credentials held by a gateway.",
       "level": "Advanced",
       "minutes": 10,
       "archetype": "security"
      },
      {
       "id": "multi-agent-handoffs",
       "title": "Agents Talking to Agents",
       "blurb": "Discovery, task states and negotiation limits when agents from different teams hand work to each other.",
       "level": "Advanced",
       "minutes": 10,
       "archetype": "mcp"
      },
      {
       "id": "voice-agents-that-finish-the-job",
       "title": "Voice Agents That Finish the Job",
       "blurb": "A goal, tools and a budget carried across a whole phone call — menus, read-backs, consent and a human fallback.",
       "level": "Intermediate",
       "minutes": 10,
       "archetype": "agent"
      },
      {
       "id": "human-in-the-loop-approvals",
       "title": "Human Oversight by Design",
       "blurb": "Decide which actions need a person in the loop, design the review queue, and measure whether reviewers actually catch errors.",
       "level": "Intermediate",
       "minutes": 9,
       "archetype": "agent"
      }
     ]
    },
    {
     "eyebrow": "Advanced AI 05",
     "title": "Enterprise AI Security & Governance",
     "description": "Defend and prove it: prompt injection, red teaming, supply chain, privacy, risk registers, provenance and regulatory readiness.",
     "lessons": [
      {
       "id": "prompt-injection-attacks",
       "title": "Prompt Injection, Attack and Defense",
       "blurb": "Hidden instructions in documents and tool results try to steer your model; layer defenses so one failure is not fatal.",
       "level": "Advanced",
       "minutes": 11,
       "archetype": "security"
      },
      {
       "id": "red-teaming-your-own-app",
       "title": "Red Teaming Your Own AI",
       "blurb": "Authorized attackers probe the system before real ones do: threat model, attack sets, scoring, fixes and regression tests.",
       "level": "Advanced",
       "minutes": 11,
       "archetype": "security"
      },
      {
       "id": "model-supply-chain-security",
       "title": "Model Supply Chain Security",
       "blurb": "Models, datasets and packages arrive from outside: scan them, verify signatures and keep an AI bill of materials.",
       "level": "Advanced",
       "minutes": 10,
       "archetype": "security"
      },
      {
       "id": "pii-detection-and-redaction",
       "title": "Privacy: PII, Memorization and Noise",
       "blurb": "Models can memorize personal data; combine redaction, minimization and differential privacy to keep it from leaking.",
       "level": "Advanced",
       "minutes": 11,
       "archetype": "security"
      },
      {
       "id": "risk-registers-and-model-audits",
       "title": "Risk Registers and Model Audits",
       "blurb": "Score what could go wrong, then audit with evidence: matched tests, fairness metrics by group and a sign-off.",
       "level": "Advanced",
       "minutes": 11,
       "archetype": "observability"
      },
      {
       "id": "model-and-data-provenance",
       "title": "Data Lineage and Provenance",
       "blurb": "Trace an answer back to its source data — consent, retention, citations and deletion requests that travel the graph.",
       "level": "Advanced",
       "minutes": 10,
       "archetype": "pipeline"
      },
      {
       "id": "regulatory-readiness",
       "title": "Regulatory Readiness Without Panic",
       "blurb": "Map your system to the rules that actually apply, keep the evidence trail, and know what to show an auditor.",
       "level": "Intermediate",
       "minutes": 10,
       "archetype": "security"
      }
     ]
    },
    {
     "eyebrow": "Advanced AI 06",
     "title": "AI-Native Software Engineering",
     "description": "Build software where the model is a runtime component: structured output, fallbacks, eval-driven development and spec-driven coding.",
     "lessons": [
      {
       "id": "what-ai-native-really-means",
       "title": "What AI-Native Really Means",
       "blurb": "From a chat widget bolted on, to a system where the model plans, calls typed tools and chooses the screen.",
       "level": "Intermediate",
       "minutes": 9,
       "archetype": "system"
      },
      {
       "id": "structured-output-with-json-schemas",
       "title": "Structured Output Engineering",
       "blurb": "Compile a versioned prompt, then force the reply through a schema so deterministic code gets typed objects.",
       "level": "Intermediate",
       "minutes": 10,
       "archetype": "prompt"
      },
      {
       "id": "deterministic-fallbacks-and-routing",
       "title": "Deterministic Fallbacks and Routing",
       "blurb": "Keep the product fast and available when a model times out: caches, smaller models and plain-code answers.",
       "level": "Advanced",
       "minutes": 10,
       "archetype": "system"
      },
      {
       "id": "eval-driven-development",
       "title": "Eval-Driven Development",
       "blurb": "Replace 'looked fine' with a golden dataset, programmatic checks and a CI gate that blocks regressions.",
       "level": "Advanced",
       "minutes": 11,
       "archetype": "training"
      },
      {
       "id": "spec-driven-coding-with-agents",
       "title": "Spec-Driven Coding with Agents",
       "blurb": "Short specs, a repo guide file and a test loop: how engineers ship with coding agents without losing control.",
       "level": "Intermediate",
       "minutes": 10,
       "archetype": "agent"
      }
     ]
    },
    {
     "eyebrow": "Advanced AI 07",
     "title": "AI Quality Assurance & Testing",
     "description": "Test probabilistic systems: variance, retrieval scores, LLM judges, grounding, agent harnesses, golden sets, gates and observability.",
     "lessons": [
      {
       "id": "testing-probabilistic-systems",
       "title": "Testing Probabilistic Systems",
       "blurb": "Why assert-equals breaks for LLM output, and what pass@k, invariants and enough samples give you instead.",
       "level": "Advanced",
       "minutes": 11,
       "archetype": "training"
      },
      {
       "id": "evaluating-retrieval-quality",
       "title": "Evaluating RAG: The Three Scores",
       "blurb": "Score retrieval and generation separately — context relevance, groundedness, answer relevance — to find the failing stage.",
       "level": "Advanced",
       "minutes": 11,
       "archetype": "rag"
      },
      {
       "id": "llm-as-judge-done-honestly",
       "title": "LLM-as-Judge, Done Honestly",
       "blurb": "Rubrics, swapped order and human calibration so your judge model measures quality instead of its own biases.",
       "level": "Advanced",
       "minutes": 10,
       "archetype": "training"
      },
      {
       "id": "grounding-answers-in-sources",
       "title": "Hallucination and Grounding Checks",
       "blurb": "Split answers into atomic claims and verify each against sources before a user ever sees it.",
       "level": "Intermediate",
       "minutes": 10,
       "archetype": "rag"
      },
      {
       "id": "agent-evaluation-harnesses",
       "title": "Testing Agent Trajectories",
       "blurb": "Grade the path, not just the answer: tool precision, parameter accuracy, step efficiency and loop detection.",
       "level": "Advanced",
       "minutes": 11,
       "archetype": "agent"
      },
      {
       "id": "golden-sets-and-synthetic-test-data",
       "title": "Golden Sets and Synthetic Test Data",
       "blurb": "Build the test set itself: scrub real logs, generate variations, lock a versioned golden set with a held-out split.",
       "level": "Intermediate",
       "minutes": 10,
       "archetype": "pipeline"
      },
      {
       "id": "model-evaluation-gates",
       "title": "Eval Gates in CI and Shadow Mode",
       "blurb": "Fast smoke suite, full golden set, then shadow traffic and canaries with guardrail metrics and a rollback lever.",
       "level": "Advanced",
       "minutes": 10,
       "archetype": "deploy"
      },
      {
       "id": "observability-for-llm-apps",
       "title": "Observability for LLM Apps",
       "blurb": "Traces, token and cost telemetry, quality signals and drift alerts for systems whose output is text.",
       "level": "Intermediate",
       "minutes": 10,
       "archetype": "observability"
      }
     ]
    },
    {
     "eyebrow": "Advanced AI 08",
     "title": "Inside the Transformer",
     "description": "What happens inside a language model: tokenizers, attention maths, positions, efficient attention, experts, state-space models and scaling.",
     "lessons": [
      {
       "id": "tokens-and-tokenizers",
       "title": "Tokenizers from the Inside",
       "blurb": "Train byte-level BPE by hand, compare unigram, and see why numbers, code and some languages cost more tokens.",
       "level": "Advanced",
       "minutes": 11,
       "archetype": "llm",
       "isNew": true
      },
      {
       "id": "attention-step-by-step",
       "title": "Attention, Computed by Hand",
       "blurb": "One head, fully worked: queries, keys, values, scaling, masks — and counting every parameter in the block.",
       "level": "Advanced",
       "minutes": 12,
       "archetype": "llm",
       "isNew": true
      },
      {
       "id": "positions-rope-yarn-and-alibi",
       "title": "Positions: RoPE, YaRN and ALiBi",
       "blurb": "Rotate a query and key by hand, see why only distance matters, and how context gets extended past training length.",
       "level": "Advanced",
       "minutes": 11,
       "archetype": "llm",
       "isNew": true
      },
      {
       "id": "efficient-attention-variants",
       "title": "Efficient Attention Variants",
       "blurb": "GQA, MLA, sliding windows and FlashAttention: the cache maths and quality trade behind each.",
       "level": "Advanced",
       "minutes": 11,
       "archetype": "llm",
       "isNew": true
      },
      {
       "id": "mixture-of-experts",
       "title": "Mixture of Experts, Routed Live",
       "blurb": "Follow a token through the router, count total vs active parameters, and stop experts from collapsing.",
       "level": "Advanced",
       "minutes": 10,
       "archetype": "llm",
       "isNew": true
      },
      {
       "id": "state-space-models-and-hybrids",
       "title": "State Space Models and Hybrids",
       "blurb": "Run a selective recurrence by hand, see why exact recall is weak, and when a hybrid architecture wins.",
       "level": "Advanced",
       "minutes": 11,
       "archetype": "llm",
       "isNew": true
      },
      {
       "id": "training-a-language-model",
       "title": "Scaling Laws and Pretraining Budgets",
       "blurb": "Turn a compute budget into model size and token count, and why small models are now over-trained on purpose.",
       "level": "Advanced",
       "minutes": 10,
       "archetype": "training",
       "isNew": true
      },
      {
       "id": "scaling-laws-and-pretraining-budgets",
       "title": "Scaling Laws: Spending a Compute Budget",
       "blurb": "Turn a fixed compute budget into a model size and token count, see why smaller models are often trained longer on purpose, and what breaks when you extrapolate.",
       "level": "Advanced",
       "minutes": 11,
       "archetype": "training",
       "isNew": true
      }
     ],
     "badge": "NEW"
    },
    {
     "eyebrow": "Advanced AI 09",
     "title": "Reasoning Models & Reinforcement Learning",
     "description": "From next-token prediction to thinking longer: verifiable rewards, policy optimization, reward models and test-time compute budgets.",
     "lessons": [
      {
       "id": "how-reasoning-models-think-longer",
       "title": "Reasoning Models: Thinking Before Answering",
       "blurb": "What changes when a model spends thousands of tokens reasoning before it replies — where the extra compute helps, and where it just wanders.",
       "level": "Advanced",
       "minutes": 11,
       "archetype": "llm",
       "isNew": true
      },
      {
       "id": "reinforcement-learning-from-verifiable-rewards",
       "title": "Learning From Checkable Answers",
       "blurb": "When correctness can be verified automatically — maths, code, tests — reinforcement learning gets a clean signal. Follow the loop from sampled attempts to a sharper policy.",
       "level": "Advanced",
       "minutes": 12,
       "archetype": "training",
       "isNew": true
      },
      {
       "id": "ppo-grpo-and-policy-optimization",
       "title": "PPO, GRPO and Policy Optimization",
       "blurb": "How policy-gradient methods nudge a model toward better reasoning traces without collapsing it, and why group-relative baselines simplify the machinery.",
       "level": "Advanced",
       "minutes": 12,
       "archetype": "training",
       "isNew": true
      },
      {
       "id": "reward-models-and-verifiers",
       "title": "Reward Models and Verifiers",
       "blurb": "The judge is part of the system: process vs outcome rewards, verifier gaming, and how to keep the scoring signal honest as the policy improves.",
       "level": "Advanced",
       "minutes": 11,
       "archetype": "training",
       "isNew": true
      },
      {
       "id": "thinking-budgets-and-test-time-compute",
       "title": "Thinking Budgets and Test-Time Compute",
       "blurb": "Decide how long a model should think per request: routing by difficulty, sampling many attempts, and trading latency for accuracy on purpose.",
       "level": "Advanced",
       "minutes": 10,
       "archetype": "system",
       "isNew": true
      }
     ]
    },
    {
     "eyebrow": "Advanced AI 10",
     "title": "Advanced Retrieval & Context Engineering",
     "description": "Retrieval from the inside: vector index internals, hybrid search and reranking, chunking, GraphRAG, agentic search and context budgets.",
     "lessons": [
      {
       "id": "vector-indexes-inside-hnsw-and-ivf",
       "title": "Vector Indexes Inside: HNSW and IVF",
       "blurb": "Approximate nearest-neighbour search up close: graph and cluster indexes, recall versus latency, and why index parameters are product decisions.",
       "level": "Advanced",
       "minutes": 12,
       "archetype": "rag",
       "isNew": true
      },
      {
       "id": "rerankers-the-second-pass",
       "title": "Rerankers: The Second Pass That Matters",
       "blurb": "First-stage retrieval finds candidates; a cross-encoder reranker reorders them with full attention. Measure the lift before paying the latency.",
       "level": "Advanced",
       "minutes": 10,
       "archetype": "rag",
       "isNew": true
      },
      {
       "id": "chunking-that-preserves-meaning",
       "title": "Chunking That Preserves Meaning",
       "blurb": "Split documents so each passage still answers a question on its own: structure-aware chunking, overlap trade-offs and metadata that travels with the text.",
       "level": "Intermediate",
       "minutes": 10,
       "archetype": "rag",
       "isNew": true
      },
      {
       "id": "graphrag-entities-and-relationships",
       "title": "GraphRAG: Entities, Relationships, Communities",
       "blurb": "When questions span documents, extract entities and relationships into a graph and retrieve over structure, not just similarity.",
       "level": "Advanced",
       "minutes": 11,
       "archetype": "rag",
       "isNew": true
      },
      {
       "id": "agentic-retrieval-planning-the-search",
       "title": "Agentic Retrieval: Planning the Search",
       "blurb": "Let the agent decompose a hard question, search iteratively, and decide when it has enough evidence — with budgets that stop endless digging.",
       "level": "Advanced",
       "minutes": 11,
       "archetype": "agent",
       "isNew": true
      },
      {
       "id": "cost-and-latency-of-context",
       "title": "Cost Engineering for AI Features",
       "blurb": "Token budgets, model choice and caching strategy: design the unit economics before finance asks.",
       "level": "Intermediate",
       "minutes": 9,
       "archetype": "system",
       "isNew": true
      }
     ]
    }
   ]
  },
  {
   "id": "ai-agents-and-llms",
   "name": "AI Agents & LLMs",
   "description": "The friendly on-ramp: how language models work, how to prompt them well, and how to turn them into agents that use tools, remember context and ship to real users.",
   "color": "#2563eb",
   "tile": "blue",
   "icon": "spark",
   "modules": [
    {
     "eyebrow": "Module 01",
     "title": "LLM Foundations",
     "description": "How language models predict text, what embeddings capture, and how prompts and context budgets shape behaviour.",
     "lessons": [
      {
       "id": "how-a-language-model-predicts-text",
       "title": "How a Language Model Predicts Text",
       "blurb": "Tokens in, probabilities out: the simple loop underneath every chatbot, made visible.",
       "level": "Beginner",
       "minutes": 8,
       "archetype": "llm"
      },
      {
       "id": "embeddings-meaning-as-geometry",
       "title": "Embeddings: Meaning as Geometry",
       "blurb": "Words and sentences become points in space, so 'similar meaning' turns into 'nearby coordinates'.",
       "level": "Beginner",
       "minutes": 9,
       "archetype": "rag"
      },
      {
       "id": "anatomy-of-a-strong-prompt",
       "title": "Anatomy of a Strong Prompt",
       "blurb": "Role, task, constraints and examples: the four parts that turn vague asks into reliable output.",
       "level": "Beginner",
       "minutes": 8,
       "archetype": "prompt"
      },
      {
       "id": "context-budgets-what-to-include",
       "title": "Context Budgets: What to Include",
       "blurb": "Every token competes for attention; learn to pack instructions, history and data without drowning the model.",
       "level": "Intermediate",
       "minutes": 9,
       "archetype": "prompt"
      }
     ]
    },
    {
     "eyebrow": "Module 02",
     "title": "AI Agents",
     "description": "From a chat model to a system that plans, calls tools and acts — the loop, the tool schema and the guardrails around both.",
     "lessons": [
      {
       "id": "what-makes-a-system-an-agent",
       "title": "Why Models Need Tools",
       "blurb": "A model alone can only talk; tools let it check facts, run code and change the real world.",
       "level": "Beginner",
       "minutes": 8,
       "archetype": "agent"
      },
      {
       "id": "the-agent-loop-think-act-observe",
       "title": "The Agent Loop: Think, Act, Observe",
       "blurb": "The core cycle of every agent, animated — goal in, action out, observation back, repeat until done.",
       "level": "Beginner",
       "minutes": 9,
       "archetype": "agent"
      },
      {
       "id": "designing-a-tool-schema",
       "title": "Designing a Tool Schema",
       "blurb": "Names, descriptions and typed parameters the model can actually fill in correctly the first time.",
       "level": "Intermediate",
       "minutes": 9,
       "archetype": "mcp"
      }
     ]
    },
    {
     "eyebrow": "Module 03",
     "title": "Model Context Protocol",
     "description": "How hosts, clients and servers plug tools, resources and prompts into any model through one open protocol.",
     "lessons": [
      {
       "id": "mcp-architecture-host-client-server",
       "title": "MCP Architecture: Host, Client, Server",
       "blurb": "The three roles of the Model Context Protocol and how a tool call travels between them.",
       "level": "Intermediate",
       "minutes": 10,
       "archetype": "mcp"
      },
      {
       "id": "tools-resources-and-prompts",
       "title": "Tools, Resources and Prompts",
       "blurb": "The three capability types an MCP server can offer, and when to use each one.",
       "level": "Beginner",
       "minutes": 8,
       "archetype": "mcp"
      },
      {
       "id": "building-your-first-mcp-server",
       "title": "Building Your First MCP Server",
       "blurb": "Expose one real capability end to end: schema, handler, errors and a client that calls it.",
       "level": "Intermediate",
       "minutes": 11,
       "archetype": "mcp"
      }
     ]
    },
    {
     "eyebrow": "Module 04",
     "title": "Agent Memory",
     "description": "Short-term and long-term memory for agents, plus retrieval that brings the right facts back at the right moment.",
     "lessons": [
      {
       "id": "short-term-vs-long-term-memory",
       "title": "Short-Term vs Long-Term Memory",
       "blurb": "What lives in the context window, what gets stored, and what should be forgotten on purpose.",
       "level": "Beginner",
       "minutes": 9,
       "archetype": "rag"
      },
      {
       "id": "hybrid-search-keywords-vectors",
       "title": "Hybrid Search and Reranking",
       "blurb": "Keywords plus vectors find candidates; a reranker puts the truly relevant passages on top.",
       "level": "Intermediate",
       "minutes": 10,
       "archetype": "rag"
      }
     ]
    },
    {
     "eyebrow": "Module 05",
     "title": "Agentic Patterns",
     "description": "Reusable shapes for reliable agents: planning, stopping conditions, budgets and guardrails for autonomous actions.",
     "lessons": [
      {
       "id": "planning-and-task-decomposition",
       "title": "Planning and Task Decomposition",
       "blurb": "Break a fuzzy goal into steps the agent can execute, check and re-plan when reality disagrees.",
       "level": "Intermediate",
       "minutes": 10,
       "archetype": "agent"
      },
      {
       "id": "stopping-conditions-and-budgets",
       "title": "Stopping Conditions and Budgets",
       "blurb": "Step limits, spend caps and 'good enough' checks that keep agents helpful instead of runaway.",
       "level": "Intermediate",
       "minutes": 8,
       "archetype": "agent"
      },
      {
       "id": "guardrails-for-agent-actions",
       "title": "Guardrails for Autonomous Actions",
       "blurb": "Approvals, allow-lists and spend limits around anything the agent can change in the real world.",
       "level": "Intermediate",
       "minutes": 9,
       "archetype": "security"
      }
     ]
    },
    {
     "eyebrow": "Module 06",
     "title": "Azure AI Services",
     "description": "Hosted models, AI search for grounding, and content safety — the Azure services an agent reaches for first.",
     "lessons": [
      {
       "id": "azure-openai-service-tour",
       "title": "Azure OpenAI Service Tour",
       "blurb": "Deployments, keys vs managed identity, content filters and quotas — the pieces you touch first.",
       "level": "Beginner",
       "minutes": 9,
       "archetype": "azure"
      },
      {
       "id": "azure-ai-search-for-rag",
       "title": "Azure AI Search for RAG",
       "blurb": "Index your documents for keyword, vector and hybrid search, then ground answers in what it finds.",
       "level": "Intermediate",
       "minutes": 10,
       "archetype": "azure"
      },
      {
       "id": "content-safety-filters",
       "title": "Content Safety Filters",
       "blurb": "Classify and block harmful input and output at the service layer, with thresholds you control.",
       "level": "Beginner",
       "minutes": 8,
       "archetype": "azure"
      }
     ]
    },
    {
     "eyebrow": "Module 07",
     "title": "Azure Platform",
     "description": "The platform under the agent: compute choices, data services, messaging, identity and networking, tracing and cost.",
     "lessons": [
      {
       "id": "azure-compute-choices-for-ai-apps",
       "title": "Azure Compute: What Runs Where",
       "blurb": "App Service, Functions, Container Apps and Kubernetes compared for AI workloads — pick by scaling shape, cold starts and operational appetite.",
       "level": "Intermediate",
       "minutes": 10,
       "archetype": "azure"
      },
      {
       "id": "azure-data-services-for-agents",
       "title": "Azure Data Services for Agents",
       "blurb": "Cosmos DB, Blob Storage, SQL and Redis each earn a place in an agent architecture; see which state belongs where and why.",
       "level": "Intermediate",
       "minutes": 10,
       "archetype": "azure"
      },
      {
       "id": "azure-messaging-and-events",
       "title": "Azure Messaging and Events",
       "blurb": "Service Bus, Event Grid and Event Hubs decouple slow agent work from fast user requests, with retries and dead-letter queues as safety nets.",
       "level": "Intermediate",
       "minutes": 10,
       "archetype": "azure"
      },
      {
       "id": "identity-gateways-and-networking-on-azure",
       "title": "Identity, Gateways and Networking on Azure",
       "blurb": "Managed identity instead of keys, API gateways in front of agent endpoints, and private networking that keeps data off the public internet.",
       "level": "Intermediate",
       "minutes": 11,
       "archetype": "azure"
      },
      {
       "id": "tracing-agent-runs",
       "title": "Tracing Agent Runs",
       "blurb": "See every thought, tool call and token in one timeline so debugging stops being guesswork.",
       "level": "Intermediate",
       "minutes": 9,
       "archetype": "observability"
      }
     ]
    },
    {
     "eyebrow": "Module 08",
     "title": "Putting It Together",
     "description": "One production agent followed end to end — every hop from user request to grounded, guarded answer.",
     "lessons": [
      {
       "id": "from-demo-to-dependable",
       "title": "Capstone: A Production Agent, End to End",
       "blurb": "Follow one user request through the whole stack — gateway, agent loop, tools, memory, Azure services and guardrails — and see where each production decision lives.",
       "level": "Intermediate",
       "minutes": 10,
       "archetype": "deploy"
      }
     ]
    }
   ]
  },
  {
   "id": "aiops-and-mlops",
   "name": "AIOps & MLOps",
   "description": "Run intelligent systems without flying blind: telemetry that explains itself, incidents that heal faster, and models that ship, drift-check and retrain like real software.",
   "color": "#0f766e",
   "tile": "teal",
   "icon": "pulse",
   "modules": [
    {
     "eyebrow": "AIOPS 01",
     "title": "AIOPS 01 · Telemetry Foundations",
     "description": "What AIOps gathers — metrics, logs, traces and change data — and how it cleans and correlates them before anything can be diagnosed.",
     "lessons": [
      {
       "id": "signals-metrics-logs-traces",
       "title": "Signals: Metrics, Logs and Traces",
       "blurb": "The three signal types every diagnosis starts from, and how correlating them turns noise into a story.",
       "level": "Beginner",
       "minutes": 9,
       "archetype": "observability"
      },
      {
       "id": "collecting-telemetry-without-drowning",
       "title": "Collecting Telemetry Without Drowning",
       "blurb": "Sampling, cardinality and retention choices that keep observability affordable at production volume.",
       "level": "Intermediate",
       "minutes": 10,
       "archetype": "pipeline"
      },
      {
       "id": "log-intelligence-and-clustering",
       "title": "Preparing Data for Detection Models",
       "blurb": "Clean, label and baseline your telemetry so anomaly models learn normal before they judge abnormal.",
       "level": "Intermediate",
       "minutes": 10,
       "archetype": "pipeline"
      }
     ]
    },
    {
     "eyebrow": "AIOPS 02",
     "title": "AIOPS 02 · Detect and Diagnose",
     "description": "Turn an alert storm into one incident: spot trouble before it breaks and trace it back to the change that caused it.",
     "lessons": [
      {
       "id": "anomaly-detection-on-telemetry",
       "title": "Anomaly Detection on Live Telemetry",
       "blurb": "Learned baselines catch slow degradations that static thresholds sleep through.",
       "level": "Intermediate",
       "minutes": 10,
       "archetype": "observability"
      },
      {
       "id": "alert-fatigue-and-triage",
       "title": "Alert Triage Without the Fatigue",
       "blurb": "Rank alerts by user impact, deduplicate the storm and route each one with context attached.",
       "level": "Intermediate",
       "minutes": 9,
       "archetype": "observability"
      },
      {
       "id": "root-cause-analysis-with-ai",
       "title": "Root-Cause Analysis with AI",
       "blurb": "Walk the dependency graph from symptom to cause, ranking suspects by evidence instead of gut feel.",
       "level": "Advanced",
       "minutes": 11,
       "archetype": "observability"
      }
     ]
    },
    {
     "eyebrow": "AIOPS 03",
     "title": "AIOPS 03 · Predict, Heal, Learn",
     "description": "Forecast failures and capacity, fix problems automatically with a human in the loop, and learn from every incident.",
     "lessons": [
      {
       "id": "predictive-capacity-planning",
       "title": "Predictive Capacity and Failure Signals",
       "blurb": "Forecast saturation and failure risk early enough to act before users notice.",
       "level": "Advanced",
       "minutes": 10,
       "archetype": "observability"
      },
      {
       "id": "auto-remediation-playbooks",
       "title": "Auto-Remediation Playbooks",
       "blurb": "Safe, bounded automation for known failure modes — with approvals, blast-radius limits and undo.",
       "level": "Advanced",
       "minutes": 10,
       "archetype": "deploy"
      },
      {
       "id": "incident-copilots",
       "title": "Incident Copilots and Postmortems",
       "blurb": "An assistant that summarises, suggests and drafts while humans decide — then turns the incident into lessons.",
       "level": "Intermediate",
       "minutes": 9,
       "archetype": "agent"
      }
     ]
    },
    {
     "eyebrow": "MLOPS 01",
     "title": "MLOPS 01 · Build and Track Models",
     "description": "What MLOps is, and how data, features, experiments and model versions are tracked so any result can be reproduced.",
     "lessons": [
      {
       "id": "from-notebook-to-pipeline",
       "title": "From Notebook to Pipeline",
       "blurb": "Turn exploratory code into a reproducible training pipeline with versioned data and parameters.",
       "level": "Intermediate",
       "minutes": 10,
       "archetype": "training"
      },
      {
       "id": "experiment-tracking",
       "title": "Experiment Tracking That Pays Off",
       "blurb": "Log runs, metrics and artifacts so the best model is findable months later, not folklore.",
       "level": "Beginner",
       "minutes": 8,
       "archetype": "training"
      },
      {
       "id": "data-versioning",
       "title": "Data Versioning and Lineage",
       "blurb": "Know exactly which data trained which model, and reproduce any result on demand.",
       "level": "Intermediate",
       "minutes": 9,
       "archetype": "pipeline"
      },
      {
       "id": "model-registry-and-lineage",
       "title": "Model Registry and Promotion Gates",
       "blurb": "Stage, approve and promote model versions with evaluation evidence attached to each one.",
       "level": "Intermediate",
       "minutes": 9,
       "archetype": "training"
      }
     ]
    },
    {
     "eyebrow": "MLOPS 02",
     "title": "MLOPS 02 · Ship and Run Models",
     "description": "Continuous delivery for models: canary and shadow releases, drift detection, retraining triggers and GPU scheduling.",
     "lessons": [
      {
       "id": "canary-and-shadow-deployments",
       "title": "Canary and Shadow Deployments",
       "blurb": "Send a slice of traffic to the new model, compare honestly, and roll back in one move.",
       "level": "Intermediate",
       "minutes": 10,
       "archetype": "deploy"
      },
      {
       "id": "drift-detection-in-production",
       "title": "Drift Detection in Production",
       "blurb": "Watch input distributions and prediction quality so silent decay gets caught early.",
       "level": "Advanced",
       "minutes": 10,
       "archetype": "observability"
      },
      {
       "id": "retraining-triggers",
       "title": "Retraining Triggers and Schedules",
       "blurb": "Decide when fresh data earns a new model — by drift, by calendar or by performance drop.",
       "level": "Intermediate",
       "minutes": 9,
       "archetype": "training"
      },
      {
       "id": "gpu-scheduling-for-training-and-serving",
       "title": "GPU Scheduling for Training and Serving",
       "blurb": "Share accelerators between training jobs and live inference without starving either.",
       "level": "Advanced",
       "minutes": 10,
       "archetype": "system"
      }
     ]
    },
    {
     "eyebrow": "MLOPS 03",
     "title": "MLOPS 03 · Models Driving Decisions",
     "description": "Predictive models as tools for agents, feature stores serving the same features everywhere, and feedback loops that improve the next version.",
     "lessons": [
      {
       "id": "feature-stores",
       "title": "Feature Stores, Online and Offline",
       "blurb": "One definition of each feature, served consistently to training and to live predictions.",
       "level": "Advanced",
       "minutes": 11,
       "archetype": "pipeline"
      },
      {
       "id": "real-time-features-for-ml",
       "title": "Real-Time Features for Live Models",
       "blurb": "Stream events into features with freshness budgets, so decisions use seconds-old data.",
       "level": "Advanced",
       "minutes": 10,
       "archetype": "pipeline"
      },
      {
       "id": "closing-the-loop-feedback-into-training",
       "title": "Closing the Loop: Feedback into Training",
       "blurb": "Capture outcomes of model-driven decisions and feed them back as tomorrow's training signal.",
       "level": "Intermediate",
       "minutes": 9,
       "archetype": "training"
      }
     ]
    }
   ]
  },
  {
   "id": "system-design",
   "name": "System Design",
   "description": "Design systems that stay fast, affordable and available as usage grows — building blocks first, then complete case studies.",
   "color": "#b45309",
   "tile": "amber",
   "icon": "grid",
   "modules": [
    {
     "eyebrow": "System Design 01",
     "title": "Thinking at Scale",
     "description": "How to start any design: requirements, back-of-the-envelope estimates, scaling paths, latency budgets and availability targets.",
     "lessons": [
      {
       "id": "requirements-and-estimation-at-scale",
       "title": "Start With Numbers: Requirements & Estimation",
       "blurb": "Turn a vague brief into traffic, storage and bandwidth estimates, and separate the functional requirements from the qualities the system must hold under load.",
       "level": "Intermediate",
       "minutes": 11,
       "archetype": "sysdesign"
      },
      {
       "id": "scaling-up-vs-scaling-out",
       "title": "Scaling Up vs Scaling Out",
       "blurb": "Bigger machines versus more machines: where vertical scaling runs out, what horizontal scaling demands from your design, and the statelessness it rewards.",
       "level": "Intermediate",
       "minutes": 10,
       "archetype": "sysdesign"
      },
      {
       "id": "latency-throughput-and-percentiles",
       "title": "Latency, Throughput and Percentiles",
       "blurb": "Averages lie. Read p50, p95 and p99, budget latency across hops, and see how queueing turns small slowdowns into tail-latency storms.",
       "level": "Intermediate",
       "minutes": 11,
       "archetype": "sysdesign"
      },
      {
       "id": "availability-redundancy-and-failure-domains",
       "title": "Availability, Redundancy & Failure Domains",
       "blurb": "What 99.9% really allows, how redundancy removes single points of failure, and why replicas in one rack are not a reliability strategy.",
       "level": "Intermediate",
       "minutes": 11,
       "archetype": "sysdesign"
      }
     ]
    },
    {
     "eyebrow": "System Design 02",
     "title": "Getting Requests In",
     "description": "The path of a request: DNS and CDNs, load balancers, reverse proxies, API gateways and the API styles behind them.",
     "lessons": [
      {
       "id": "dns-and-cdns-the-first-hop",
       "title": "DNS and CDNs: The First Hop",
       "blurb": "How a name becomes an address, how edge caches serve content near users, and what TTLs and cache headers really control.",
       "level": "Intermediate",
       "minutes": 10,
       "archetype": "sysdesign"
      },
      {
       "id": "load-balancers-spreading-traffic",
       "title": "Load Balancers: Spreading Traffic",
       "blurb": "Layer 4 versus layer 7 balancing, health checks, connection draining and the algorithms that decide which server gets the next request.",
       "level": "Intermediate",
       "minutes": 11,
       "archetype": "sysdesign"
      },
      {
       "id": "reverse-proxies-and-api-gateways",
       "title": "Reverse Proxies and API Gateways",
       "blurb": "One front door for many services: TLS termination, routing, rate limits, auth and request shaping before traffic reaches your code.",
       "level": "Intermediate",
       "minutes": 10,
       "archetype": "sysdesign"
      },
      {
       "id": "api-styles-rest-grpc-graphql-websockets",
       "title": "API Styles: REST, gRPC, GraphQL, WebSockets",
       "blurb": "Pick an API shape by interaction pattern — request/response, streaming, flexible queries or push — and know the cost each one charges later.",
       "level": "Intermediate",
       "minutes": 11,
       "archetype": "sysdesign"
      }
     ]
    },
    {
     "eyebrow": "System Design 03",
     "title": "Storing Data at Scale",
     "description": "Choosing SQL or NoSQL, how indexes work, replication and quorums, and sharding when one node is no longer enough.",
     "lessons": [
      {
       "id": "sql-vs-nosql-choosing-a-store",
       "title": "SQL vs NoSQL: Choosing a Store",
       "blurb": "Relational guarantees versus flexible scale: model your access patterns first, then let them pick the database — not the other way round.",
       "level": "Intermediate",
       "minutes": 11,
       "archetype": "sysdesign"
      },
      {
       "id": "indexes-btrees-and-lsm-trees",
       "title": "Indexes Inside: B-Trees and LSM Trees",
       "blurb": "Why reads are fast and writes pay: B-tree pages, LSM compaction, and the read/write amplification trade-off every storage engine makes.",
       "level": "Advanced",
       "minutes": 12,
       "archetype": "sysdesign"
      },
      {
       "id": "replication-and-quorums",
       "title": "Replication and Quorums",
       "blurb": "Copies of data on several nodes: leader-based and leaderless replication, quorum reads and writes, and what consistency you actually get.",
       "level": "Advanced",
       "minutes": 12,
       "archetype": "sysdesign"
      },
      {
       "id": "sharding-and-consistent-hashing",
       "title": "Sharding and Consistent Hashing",
       "blurb": "Split data across nodes without a hotspot: shard keys, consistent hashing with virtual nodes, and rebalancing when the cluster grows.",
       "level": "Advanced",
       "minutes": 12,
       "archetype": "sysdesign"
      }
     ]
    },
    {
     "eyebrow": "System Design 04",
     "title": "Caching",
     "description": "Cache-aside, write-through and write-back, eviction and TTLs — and the invalidation problems that make caching hard.",
     "lessons": [
      {
       "id": "caching-strategies-where-copies-live",
       "title": "Caching Strategies: Where Copies Live",
       "blurb": "Browser, CDN, application and database caches compared, plus cache-aside, read-through, write-through and write-back patterns.",
       "level": "Intermediate",
       "minutes": 10,
       "archetype": "sysdesign"
      },
      {
       "id": "cache-invalidation-and-stampedes",
       "title": "Cache Invalidation and Stampedes",
       "blurb": "Stale data, thundering herds and hot keys: TTLs, versioned keys, request coalescing and negative caching that keep caches honest.",
       "level": "Advanced",
       "minutes": 11,
       "archetype": "sysdesign"
      }
     ]
    },
    {
     "eyebrow": "System Design 05",
     "title": "Asynchronous & Event-Driven Systems",
     "description": "Message queues and delivery guarantees, pub/sub and event streams, stream processing, broker mechanics, idempotency, outbox, sagas and backpressure.",
     "lessons": [
      {
       "id": "message-queues-and-delivery-guarantees",
       "title": "Message Queues and Delivery Guarantees",
       "blurb": "At-most-once, at-least-once and the myth of exactly-once: how queues decouple producers from consumers and what acknowledgements really promise.",
       "level": "Intermediate",
       "minutes": 11,
       "archetype": "pipeline"
      },
      {
       "id": "pub-sub-and-event-streams",
       "title": "Pub/Sub and Event Streams",
       "blurb": "Topics, partitions and consumer groups: fan-out to many readers while keeping order where it matters and replay when it counts.",
       "level": "Intermediate",
       "minutes": 11,
       "archetype": "pipeline"
      },
      {
       "id": "batch-vs-stream-processing",
       "title": "Batch vs Stream Processing",
       "blurb": "Process data in windows or as it arrives: latency, correctness with late events, and architectures that combine both without double-counting.",
       "level": "Advanced",
       "minutes": 11,
       "archetype": "pipeline"
      },
      {
       "id": "message-broker-mechanics",
       "title": "Message Broker Mechanics",
       "blurb": "Inside the broker: append-only logs, offsets, retention, compaction and why a partitioned log scales differently from a classic queue.",
       "level": "Advanced",
       "minutes": 12,
       "archetype": "pipeline"
      },
      {
       "id": "idempotency-and-safe-retries",
       "title": "Idempotency and Safe Retries",
       "blurb": "Retries are inevitable, double-charges are not: idempotency keys, deduplication windows and designing operations that can safely run twice.",
       "level": "Advanced",
       "minutes": 10,
       "archetype": "sysdesign"
      },
      {
       "id": "transactional-outbox-pattern",
       "title": "The Transactional Outbox Pattern",
       "blurb": "Write to the database and publish an event without a distributed transaction: the outbox table, relay process and ordering guarantees.",
       "level": "Advanced",
       "minutes": 11,
       "archetype": "pipeline"
      },
      {
       "id": "sagas-coordinating-without-2pc",
       "title": "Sagas: Coordinating Without Two-Phase Commit",
       "blurb": "Long business transactions as a chain of local steps with compensations — choreography versus orchestration, and where sagas get messy.",
       "level": "Advanced",
       "minutes": 12,
       "archetype": "sysdesign"
      },
      {
       "id": "backpressure-and-load-shedding",
       "title": "Backpressure and Load Shedding",
       "blurb": "When consumers fall behind: bounded queues, adaptive concurrency limits, and shedding low-priority load before the whole system tips over.",
       "level": "Advanced",
       "minutes": 11,
       "archetype": "observability"
      }
     ]
    },
    {
     "eyebrow": "System Design 06",
     "title": "Reliability & Resilience",
     "description": "Rate limiting algorithms, timeouts, retries and circuit breakers, backpressure, and multi-region disaster recovery.",
     "lessons": [
      {
       "id": "rate-limiting-algorithms",
       "title": "Rate Limiting Algorithms",
       "blurb": "Token buckets, leaky buckets and sliding windows: protect shared capacity fairly, and decide what clients see when they exceed the limit.",
       "level": "Intermediate",
       "minutes": 10,
       "archetype": "sysdesign"
      },
      {
       "id": "timeouts-retries-and-circuit-breakers",
       "title": "Timeouts, Retries and Circuit Breakers",
       "blurb": "Bound every wait, retry with backoff and jitter, and trip breakers before a sick dependency takes your service down with it.",
       "level": "Intermediate",
       "minutes": 11,
       "archetype": "observability"
      },
      {
       "id": "multi-region-and-disaster-recovery",
       "title": "Multi-Region and Disaster Recovery",
       "blurb": "Active-passive versus active-active, RPO and RTO in plain terms, and failover drills that prove recovery before you need it.",
       "level": "Advanced",
       "minutes": 12,
       "archetype": "sysdesign"
      }
     ]
    },
    {
     "eyebrow": "System Design 07",
     "title": "Distributed Systems Core",
     "description": "Consistency models, consensus and leader election, distributed transactions, and clocks, ordering and unique IDs.",
     "lessons": [
      {
       "id": "consistency-models-strong-to-eventual",
       "title": "Consistency Models: Strong to Eventual",
       "blurb": "Linearizability, causal consistency and eventual consistency explained through what a reader can observe — and what each level costs in latency.",
       "level": "Advanced",
       "minutes": 12,
       "archetype": "sysdesign"
      },
      {
       "id": "consensus-and-leader-election-raft",
       "title": "Consensus and Leader Election (Raft)",
       "blurb": "How a cluster agrees on one leader and one log: terms, elections, log replication and why majority quorums keep split-brain away.",
       "level": "Advanced",
       "minutes": 13,
       "archetype": "sysdesign"
      },
      {
       "id": "distributed-transactions-2pc-and-beyond",
       "title": "Distributed Transactions: 2PC and Beyond",
       "blurb": "Two-phase commit, its blocking failure mode, and the pragmatic alternatives — sagas, outbox and careful invariant design.",
       "level": "Advanced",
       "minutes": 12,
       "archetype": "sysdesign"
      },
      {
       "id": "clocks-ordering-and-unique-ids",
       "title": "Clocks, Ordering and Unique IDs",
       "blurb": "Wall clocks disagree, so distributed systems invent their own order: Lamport timestamps, hybrid clocks and snowflake-style IDs.",
       "level": "Advanced",
       "minutes": 11,
       "archetype": "sysdesign"
      }
     ]
    },
    {
     "eyebrow": "System Design 08",
     "title": "Storage, Search & Security",
     "description": "Object storage and media pipelines, search systems with inverted indexes, and authentication and security across the system.",
     "lessons": [
      {
       "id": "object-storage-and-media-pipelines",
       "title": "Object Storage and Media Pipelines",
       "blurb": "Store blobs cheaply and serve them fast: multipart uploads, pre-signed URLs, transcoding pipelines and CDN delivery for media.",
       "level": "Intermediate",
       "minutes": 11,
       "archetype": "pipeline"
      },
      {
       "id": "search-systems-inverted-indexes",
       "title": "Search Systems and Inverted Indexes",
       "blurb": "How full-text search works inside: tokenization, inverted indexes, ranking signals and keeping the index fresh as documents change.",
       "level": "Advanced",
       "minutes": 12,
       "archetype": "rag"
      },
      {
       "id": "authentication-and-security-at-scale",
       "title": "Authentication and Security at Scale",
       "blurb": "Sessions, tokens and OAuth flows, password storage done right, and defence in depth from the edge to the database.",
       "level": "Intermediate",
       "minutes": 11,
       "archetype": "security"
      }
     ]
    },
    {
     "eyebrow": "System Design 09",
     "title": "Design Case Studies",
     "description": "Complete designs, step by step, with estimates and trade-offs: short links, chat, feeds, video, dispatch and notifications.",
     "lessons": [
      {
       "id": "design-a-url-shortener",
       "title": "Design a URL Shortener",
       "blurb": "Short codes, redirect latency and click analytics: ID generation, cache-heavy reads and the storage maths behind billions of links.",
       "level": "Advanced",
       "minutes": 13,
       "archetype": "sysdesign"
      },
      {
       "id": "design-a-real-time-chat-system",
       "title": "Design a Real-Time Chat System",
       "blurb": "Persistent connections, message ordering, presence and offline delivery — the moving parts behind chat that feels instant.",
       "level": "Advanced",
       "minutes": 14,
       "archetype": "sysdesign"
      },
      {
       "id": "design-a-news-feed",
       "title": "Design a News Feed",
       "blurb": "Fan-out on write versus fan-out on read, ranking, and the celebrity problem that breaks naive feed designs.",
       "level": "Advanced",
       "minutes": 13,
       "archetype": "sysdesign"
      },
      {
       "id": "design-a-video-streaming-platform",
       "title": "Design a Video Streaming Platform",
       "blurb": "Upload, transcode, store and stream: adaptive bitrates, CDN strategy and the pipeline that turns one file into every resolution.",
       "level": "Advanced",
       "minutes": 14,
       "archetype": "pipeline"
      },
      {
       "id": "design-ride-hailing-dispatch",
       "title": "Design Ride-Hailing Dispatch",
       "blurb": "Match riders and drivers in seconds: geospatial indexing, location updates at scale, surge pricing and trip state machines.",
       "level": "Advanced",
       "minutes": 14,
       "archetype": "sysdesign"
      },
      {
       "id": "design-a-notification-system",
       "title": "Design a Notification System",
       "blurb": "Email, push and SMS at scale: templates, preferences, rate limits per provider, retries and deduplication so users are never spammed twice.",
       "level": "Advanced",
       "minutes": 13,
       "archetype": "pipeline"
      }
     ]
    }
   ]
  }
 ]
};
