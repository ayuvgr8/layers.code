// Layers curriculum data — original titles and descriptions.
// Fourteen tracks, 419 lessons (Azure Cloud intentionally skipped):
// Advanced AI 10/70, AI Agents & LLMs 8/24, AIOps & MLOps 6/20,
// System Design 9/38, Programming 7/35, DevOps 8/23, DSA 10/35,
// Project Management 5/17, SDLC & ADLC 4/15, Networking/APIs 9/38,
// Cybersecurity 6/23, Data Engineering 13/48, Marketing 6/26,
// Story Concepts 7/7. 28 core lessons stay hand-authored in content.js.
// Steps, takeaways and quizzes are generated in app.js from each
// lesson's archetype + metadata.
window.LAYERS_DATA = {
 "tracks": [
  {
   "id": "advanced-ai-engineering-agents-security",
   "name": "Advanced AI: Engineering, Agents & Security",
   "description": "Train and serve models, build agents with limits and approvals, and test the system before release.",
   "color": "#7c3aed",
   "tile": "lavender",
   "badge": "NEW",
   "icon": "shield",
   "modules": [
    {
     "eyebrow": "Advanced AI 01",
     "title": "Advanced LLM Engineering",
     "description": "Fine-tuning, adapters, preference training, synthetic data, distillation, quantization, and GPU limits.",
     "lessons": [
      {
       "id": "fine-tuning-a-model-end-to-end",
       "title": "Fine-Tuning a Model End to End",
       "blurb": "Follow one tuning run through cleaning, splitting, training, scoring, release gates, and rollback.",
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
       "title": "Synthetic Data Quality Checks",
       "blurb": "Use a strong teacher model to draft training examples, then filter, deduplicate and mix them so quality rises instead of collapsing.",
       "level": "Intermediate",
       "minutes": 10,
       "archetype": "pipeline"
      },
      {
       "id": "distillation-big-teacher-small-student",
       "title": "Distilling a Teacher into a Student",
       "blurb": "Compress a big model's judgement into a smaller one with soft labels, and measure the quality change and speed gain.",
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
     "description": "Vision-language models, speech recognition, voice agents, audio, video, and image generation.",
     "lessons": [
      {
       "id": "multimodal-models-vision-text",
       "title": "Vision-Language Models",
       "blurb": "An image encoder and projector turn image patches into tokens for a text model.",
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
       "blurb": "Speaker diarization, voice verification, and cloned-voice risk.",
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
     "description": "Long context, KV cache, paged attention, speculative decoding, batching, GPU scheduling, routing, and caching.",
     "lessons": [
      {
       "id": "context-windows-and-their-limits",
       "title": "Long Context Costs",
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
     "description": "Coding and browsing agents, long-running jobs, identity, sandboxing, handoffs, and human approval.",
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
       "blurb": "Decide which actions need a person in the loop, design the review queue, and measure reviewer error-catch rates.",
       "level": "Intermediate",
       "minutes": 9,
       "archetype": "agent"
      }
     ]
    },
    {
     "eyebrow": "Advanced AI 05",
     "title": "Enterprise AI Security & Governance",
     "description": "Prompt injection, red teaming, supply-chain checks, privacy, risk registers, provenance, and audit evidence.",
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
       "title": "Regulatory Evidence and Audits",
       "blurb": "Map the system to applicable rules and keep evidence for auditors.",
       "level": "Intermediate",
       "minutes": 10,
       "archetype": "security"
      }
     ]
    },
    {
     "eyebrow": "Advanced AI 06",
     "title": "AI-Native Software Engineering",
     "description": "Structured output, fallbacks, evaluation-led development, and spec-driven coding with a model in the runtime.",
     "lessons": [
      {
       "id": "what-ai-native-really-means",
       "title": "AI-Native Application Design",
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
     "description": "Variance, retrieval scores, LLM judges, grounding checks, agent test harnesses, golden sets, release gates, and observability.",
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
       "title": "LLM-as-Judge Evaluation",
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
       "blurb": "Score tool choice, argument accuracy, step count, and loop detection across the full agent path.",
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
     "description": "Tokenizers, attention maths, position encoding, efficient attention, mixture of experts, state-space models, and scaling.",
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
     "description": "Next-token prediction, verifiable rewards, policy optimization, reward models, and test-time compute budgets.",
     "lessons": [
      {
       "id": "how-reasoning-models-think-longer",
       "title": "Reasoning Models: Thinking Before Answering",
       "blurb": "What changes when a model spends thousands of tokens reasoning before it replies — where extra compute improves answers and where it adds cost without gains.",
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
       "blurb": "The judge is part of the system: process vs outcome rewards, verifier gaming, and how to stop the policy gaming the score.",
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
     "description": "Vector index internals, hybrid search, reranking, chunking, GraphRAG, agent search, and context budgets.",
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
       "blurb": "Extract entities and relationships from documents, then retrieve connected passages from the graph.",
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
   "description": "How language models work, how to write prompts, and how to add tools, memory, and production checks to agents.",
   "color": "#2563eb",
   "tile": "green",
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
       "blurb": "The model scores possible next tokens, picks one, and repeats.",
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
     "description": "Agent loops, tool schemas, planning, and action limits.",
     "lessons": [
      {
       "id": "what-makes-a-system-an-agent",
       "title": "Why Models Need Tools",
       "blurb": "Tools let a model check facts, run code, and update external systems.",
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
       "blurb": "Tool names, descriptions, and typed parameters that reduce invalid calls.",
       "level": "Intermediate",
       "minutes": 9,
       "archetype": "mcp"
      }
     ]
    },
    {
     "eyebrow": "Module 03",
     "title": "Model Context Protocol",
     "description": "Hosts, clients, and servers that expose tools, resources, and prompts through MCP.",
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
     "description": "Short-term and long-term agent memory, plus retrieval of stored facts.",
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
     "description": "Planning, stopping conditions, budgets, and limits for agent actions.",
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
       "blurb": "Approvals, allow-lists, and spend limits for agent actions in external systems.",
       "level": "Intermediate",
       "minutes": 9,
       "archetype": "security"
      }
     ]
    },
    {
     "eyebrow": "Module 06",
     "title": "Azure AI Services",
     "description": "Azure hosted models, AI search, and content safety services.",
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
     "description": "Azure compute, data, messaging, identity, networking, tracing, and cost controls.",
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
       "blurb": "Inspect tool calls, tokens, timing, and errors in one timeline.",
       "level": "Intermediate",
       "minutes": 9,
       "archetype": "observability"
      }
     ]
    },
    {
     "eyebrow": "Module 08",
     "title": "Putting It Together",
     "description": "One agent request traced from user input to a cited answer with checks.",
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
   "description": "Telemetry, incident response, model release, drift checks, and retraining.",
   "color": "#0f766e",
   "tile": "sky",
   "icon": "pulse",
   "modules": [
    {
     "eyebrow": "AIOPS 01",
     "title": "AIOPS 01 · Telemetry Foundations",
     "description": "Metrics, logs, traces, and change data. Cleaning and correlation before diagnosis.",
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
       "title": "Telemetry Volume and Retention",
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
     "description": "Group related alerts into one incident and trace it to the change that caused it.",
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
       "title": "Alert Triage and Routing",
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
     "description": "Failure and capacity forecasts, approved automatic fixes, and incident follow-up.",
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
     "description": "Track data, features, experiments, and model versions so results can be reproduced.",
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
       "blurb": "Record the dataset and settings for each model so training can be reproduced.",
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
     "description": "Canary and shadow releases, drift detection, retraining triggers, and GPU scheduling.",
     "lessons": [
      {
       "id": "canary-and-shadow-deployments",
       "title": "Canary and Shadow Deployments",
       "blurb": "Send a traffic slice to the new model, compare metrics, and roll back if they worsen.",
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
     "description": "Predictive models as agent tools, feature stores, and feedback data for the next version.",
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
   "description": "Latency, cost, and availability as usage grows. Building blocks first, then case studies.",
   "color": "#b45309",
   "tile": "peach",
   "icon": "grid",
   "modules": [
    {
     "eyebrow": "System Design 01",
     "title": "Thinking at Scale",
     "description": "Requirements, capacity estimates, scaling paths, latency budgets, and availability targets.",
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
       "blurb": "Calculate downtime for 99.9% availability. Place replicas across failure domains.",
       "level": "Intermediate",
       "minutes": 11,
       "archetype": "sysdesign"
      }
     ]
    },
    {
     "eyebrow": "System Design 02",
     "title": "Getting Requests In",
     "description": "DNS, CDNs, load balancers, reverse proxies, API gateways, and API styles.",
     "lessons": [
      {
       "id": "dns-and-cdns-the-first-hop",
       "title": "DNS and CDNs: The First Hop",
       "blurb": "How a name becomes an address, how edge caches serve content near users, and how TTLs and cache headers set expiry.",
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
     "description": "SQL and NoSQL choices, indexes, replication, quorums, and sharding.",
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
       "blurb": "Copies of data on several nodes: leader-based and leaderless replication, quorum reads and writes, and which consistency level each read and write gets.",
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
     "description": "Cache-aside, write-through, write-back, eviction, TTLs, and invalidation.",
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
       "blurb": "Stale data, thundering herds and hot keys: TTLs, versioned keys, request coalescing and negative caching for missing keys.",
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
       "blurb": "At-most-once, at-least-once and the myth of exactly-once: how queues decouple producers from consumers and what each acknowledgement guarantees.",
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
     "description": "Worked designs with estimates and trade-offs. Short links, chat, feeds, video, dispatch, and notifications.",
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
       "blurb": "Match riders and drivers with geospatial indexes, location updates, surge pricing, and trip state machines.",
       "level": "Advanced",
       "minutes": 14,
       "archetype": "sysdesign"
      },
      {
       "id": "design-a-notification-system",
       "title": "Design a Notification System",
       "blurb": "Email, push, and SMS with templates, preferences, provider rate limits, retries, and deduplication.",
       "level": "Advanced",
       "minutes": 13,
       "archetype": "pipeline"
      }
     ]
    }
   ]
  },
  {
   "id": "programming-dotnet-java-python",
   "name": "Programming: .NET, Java & Python",
   "description": "Write code that stays readable as it grows: language foundations, object design, and the .NET, Java, and Python stacks.",
   "color": "#2563eb",
   "tile": "pink",
   "icon": "code",
   "modules": [
    {
     "eyebrow": "Programming 01",
     "title": "Language Foundations",
     "description": "Types, control flow, collections, and errors in .NET, Java, and Python.",
     "lessons": [
      {
       "id": "types-values-and-memory",
       "title": "Types, Values and Memory",
       "blurb": "Work through types, values and memory in one example. The lesson ends with limits and checks.",
       "level": "Beginner",
       "minutes": 8,
       "archetype": "system"
      },
      {
       "id": "control-flow-and-functions",
       "title": "Control Flow and Functions",
       "blurb": "Use control flow and functions in a small example, then compare the main trade-off and the checks around it.",
       "level": "Intermediate",
       "minutes": 10,
       "archetype": "system"
      },
      {
       "id": "strings-and-collections",
       "title": "Strings and Collections",
       "blurb": "Strings and Collections. Inputs, decisions, outputs, and failure cases are labelled in the diagram.",
       "level": "Intermediate",
       "minutes": 12,
       "archetype": "system"
      },
      {
       "id": "errors-and-exceptions",
       "title": "Errors and Exceptions",
       "blurb": "Work through errors and exceptions in one example. The lesson ends with limits and checks.",
       "level": "Advanced",
       "minutes": 9,
       "archetype": "system"
      },
      {
       "id": "modules-and-packages",
       "title": "Modules and Packages",
       "blurb": "Modules and Packages. Follow the flow, test the edge cases, and check the result.",
       "level": "Advanced",
       "minutes": 11,
       "archetype": "system"
      }
     ]
    },
    {
     "eyebrow": "Programming 02",
     "title": "Object-Oriented Design",
     "description": "Classes, interfaces, and patterns that limit the cost of change.",
     "lessons": [
      {
       "id": "classes-and-objects",
       "title": "Classes and Objects",
       "blurb": "Use classes and objects in a small example, then compare the main trade-off and the checks around it.",
       "level": "Beginner",
       "minutes": 11,
       "archetype": "system"
      },
      {
       "id": "inheritance-vs-composition",
       "title": "Inheritance vs Composition",
       "blurb": "A diagram of inheritance vs composition, with inputs, outputs, and common errors labelled.",
       "level": "Intermediate",
       "minutes": 8,
       "archetype": "system"
      },
      {
       "id": "interfaces-and-polymorphism",
       "title": "Interfaces and Polymorphism",
       "blurb": "Interfaces and Polymorphism, from input to result. Each scene names the part that can fail.",
       "level": "Intermediate",
       "minutes": 10,
       "archetype": "system"
      },
      {
       "id": "solid-in-practice",
       "title": "SOLID in Practice",
       "blurb": "SOLID in Practice. One example carries the idea. The quiz checks the details.",
       "level": "Advanced",
       "minutes": 12,
       "archetype": "system"
      },
      {
       "id": "design-patterns-that-earn-their-keep",
       "title": "Design Patterns in Practice",
       "blurb": "Design Patterns in Practice in practice. The scenes cover the main path first, then failures and limits.",
       "level": "Advanced",
       "minutes": 9,
       "archetype": "system"
      }
     ]
    },
    {
     "eyebrow": "Programming 03",
     "title": ".NET in Practice",
     "description": "C# and ASP.NET Core: the request pipeline, dependency injection and data access.",
     "lessons": [
      {
       "id": "c-essentials",
       "title": "C# Essentials",
       "blurb": "Apply c# essentials to a concrete case. The final scenes cover checks and trade-offs.",
       "level": "Beginner",
       "minutes": 9,
       "archetype": "system"
      },
      {
       "id": "aspdotnet-core-request-pipeline",
       "title": "ASP.NET Core Request Pipeline",
       "blurb": "ASP.NET Core Request Pipeline. Inputs, decisions, outputs, and failure cases are labelled in the diagram.",
       "level": "Intermediate",
       "minutes": 11,
       "archetype": "system"
      },
      {
       "id": "dependency-injection-in-dotnet",
       "title": "Dependency Injection in .NET",
       "blurb": "Use dependency injection in .NET in a small example, then compare the main trade-off and the checks around it.",
       "level": "Intermediate",
       "minutes": 8,
       "archetype": "system"
      },
      {
       "id": "entity-framework-core-basics",
       "title": "Entity Framework Core Basics",
       "blurb": "Entity Framework Core Basics in practice. The scenes cover the main path first, then failures and limits.",
       "level": "Advanced",
       "minutes": 10,
       "archetype": "system"
      },
      {
       "id": "async-and-await-in-c",
       "title": "Async and Await in C#",
       "blurb": "Async and Await in C#, from input to result. Each scene names the part that can fail.",
       "level": "Advanced",
       "minutes": 12,
       "archetype": "system"
      }
     ]
    },
    {
     "eyebrow": "Programming 04",
     "title": "Java in Practice",
     "description": "Java and Spring Boot: collections, services, the JVM and concurrency.",
     "lessons": [
      {
       "id": "java-essentials",
       "title": "Java Essentials",
       "blurb": "Java Essentials, from input to result. Each scene names the part that can fail.",
       "level": "Beginner",
       "minutes": 12,
       "archetype": "system"
      },
      {
       "id": "collections-and-generics",
       "title": "Collections and Generics",
       "blurb": "Collections and Generics. The diagram shows each step, then the failure cases and checks.",
       "level": "Intermediate",
       "minutes": 9,
       "archetype": "system"
      },
      {
       "id": "spring-boot-services",
       "title": "Spring Boot Services",
       "blurb": "A diagram of Spring boot services, with inputs, outputs, and common errors labelled.",
       "level": "Intermediate",
       "minutes": 11,
       "archetype": "system"
      },
      {
       "id": "jvm-memory-and-garbage-collection",
       "title": "JVM Memory and Garbage Collection",
       "blurb": "JVM Memory and Garbage Collection. Follow the flow, test the edge cases, and check the result.",
       "level": "Advanced",
       "minutes": 8,
       "archetype": "system"
      },
      {
       "id": "concurrency-in-java",
       "title": "Concurrency in Java",
       "blurb": "Concurrency in Java. Inputs, decisions, outputs, and failure cases are labelled in the diagram.",
       "level": "Advanced",
       "minutes": 10,
       "archetype": "system"
      }
     ]
    },
    {
     "eyebrow": "Programming 05",
     "title": "Python in Practice",
     "description": "Python services with typing, packaging, FastAPI and tests that run fast.",
     "lessons": [
      {
       "id": "python-essentials",
       "title": "Python Essentials",
       "blurb": "Python Essentials. Inputs, decisions, outputs, and failure cases are labelled in the diagram.",
       "level": "Beginner",
       "minutes": 10,
       "archetype": "system"
      },
      {
       "id": "virtual-environments-and-packaging",
       "title": "Virtual Environments and Packaging",
       "blurb": "Virtual Environments and Packaging in practice. The scenes cover the main path first, then failures and limits.",
       "level": "Intermediate",
       "minutes": 12,
       "archetype": "system"
      },
      {
       "id": "fastapi-services",
       "title": "FastAPI Services",
       "blurb": "FastAPI Services. The scenes separate the main path from errors, limits, and recovery steps.",
       "level": "Intermediate",
       "minutes": 9,
       "archetype": "system"
      },
      {
       "id": "data-classes-and-typing",
       "title": "Data Classes and Typing",
       "blurb": "Data Classes and Typing. Inputs, decisions, outputs, and failure cases are labelled in the diagram.",
       "level": "Advanced",
       "minutes": 11,
       "archetype": "system"
      },
      {
       "id": "testing-python-code",
       "title": "Testing Python Code",
       "blurb": "Apply testing Python code to a concrete case. The final scenes cover checks and trade-offs.",
       "level": "Advanced",
       "minutes": 8,
       "archetype": "system"
      }
     ]
    },
    {
     "eyebrow": "Programming 06",
     "title": "APIs and Data Access",
     "description": "REST design, SQL, ORMs, caching and background work from the application side.",
     "lessons": [
      {
       "id": "rest-api-design-for-developers",
       "title": "REST API Design for Developers",
       "blurb": "A diagram of REST API design for developers, with inputs, outputs, and common errors labelled.",
       "level": "Beginner",
       "minutes": 8,
       "archetype": "system"
      },
      {
       "id": "sql-for-developers",
       "title": "SQL for Developers",
       "blurb": "SQL for Developers. The scenes separate the main path from errors, limits, and recovery steps.",
       "level": "Intermediate",
       "minutes": 10,
       "archetype": "system"
      },
      {
       "id": "orms-and-query-performance",
       "title": "ORMs and Query Performance",
       "blurb": "ORMs and Query Performance. One example carries the idea. The quiz checks the details.",
       "level": "Intermediate",
       "minutes": 12,
       "archetype": "system"
      },
      {
       "id": "caching-in-application-code",
       "title": "Caching in Application Code",
       "blurb": "Caching in Application Code, from input to result. Each scene names the part that can fail.",
       "level": "Advanced",
       "minutes": 9,
       "archetype": "system"
      },
      {
       "id": "background-jobs-and-queues",
       "title": "Background Jobs and Queues",
       "blurb": "Background Jobs and Queues. Inputs, decisions, outputs, and failure cases are labelled in the diagram.",
       "level": "Advanced",
       "minutes": 11,
       "archetype": "system"
      }
     ]
    },
    {
     "eyebrow": "Programming 07",
     "title": "Quality and Tooling",
     "description": "Testing, debugging, Git and review habits that keep a codebase healthy.",
     "lessons": [
      {
       "id": "unit-testing-that-catches-bugs",
       "title": "Unit Testing for Regressions",
       "blurb": "Unit Testing for Regressions, from input to result. Each scene names the part that can fail.",
       "level": "Beginner",
       "minutes": 11,
       "archetype": "system"
      },
      {
       "id": "debugging-systematically",
       "title": "Debugging Systematically",
       "blurb": "Debugging Systematically, from input to result. Each scene names the part that can fail.",
       "level": "Intermediate",
       "minutes": 8,
       "archetype": "system"
      },
      {
       "id": "git-workflows-for-teams",
       "title": "Git Workflows for Teams",
       "blurb": "Work through Git workflows for teams in one example. The lesson ends with limits and checks.",
       "level": "Intermediate",
       "minutes": 10,
       "archetype": "system"
      },
      {
       "id": "code-review-habits",
       "title": "Code Review Habits",
       "blurb": "Code Review Habits. Inputs, decisions, outputs, and failure cases are labelled in the diagram.",
       "level": "Advanced",
       "minutes": 12,
       "archetype": "system"
      },
      {
       "id": "refactoring-safely",
       "title": "Refactoring Safely",
       "blurb": "Use refactoring safely in a small example, then compare the main trade-off and the checks around it.",
       "level": "Advanced",
       "minutes": 9,
       "archetype": "system"
      }
     ]
    }
   ]
  },
  {
   "id": "devops-and-devsecops",
   "name": "DevOps & DevSecOps",
   "description": "Pipelines, containers, Kubernetes, infrastructure as code, and reliability checks.",
   "color": "#0f766e",
   "tile": "mint",
   "icon": "gear",
   "modules": [
    {
     "eyebrow": "DevOps 01",
     "title": "Version Control and CI",
     "description": "Branching, continuous integration, and versioned build artifacts.",
     "lessons": [
      {
       "id": "git-branching-strategies",
       "title": "Git Branching Strategies",
       "blurb": "Git Branching Strategies. The scenes separate the main path from errors, limits, and recovery steps.",
       "level": "Beginner",
       "minutes": 8,
       "archetype": "deploy"
      },
      {
       "id": "continuous-integration-pipelines",
       "title": "Continuous Integration Pipelines",
       "blurb": "Continuous Integration Pipelines, from input to result. Each scene names the part that can fail.",
       "level": "Intermediate",
       "minutes": 10,
       "archetype": "deploy"
      },
      {
       "id": "build-caching-and-artifacts",
       "title": "Build Caching and Artifacts",
       "blurb": "Work through build caching and artifacts in one example. The lesson ends with limits and checks.",
       "level": "Intermediate",
       "minutes": 12,
       "archetype": "deploy"
      }
     ]
    },
    {
     "eyebrow": "DevOps 02",
     "title": "Containers",
     "description": "Docker image layers, container networking, and registry security.",
     "lessons": [
      {
       "id": "docker-images-layer-by-layer",
       "title": "Docker Image Layers",
       "blurb": "Docker Image Layers. Follow the flow, test the edge cases, and check the result.",
       "level": "Beginner",
       "minutes": 11,
       "archetype": "deploy"
      },
      {
       "id": "container-networking-basics",
       "title": "Container Networking Basics",
       "blurb": "Container Networking Basics, from input to result. Each scene names the part that can fail.",
       "level": "Intermediate",
       "minutes": 8,
       "archetype": "deploy"
      },
      {
       "id": "registries-and-image-security",
       "title": "Registries and Image Security",
       "blurb": "Apply registries and image security to a concrete case. The final scenes cover checks and trade-offs.",
       "level": "Intermediate",
       "minutes": 10,
       "archetype": "deploy"
      }
     ]
    },
    {
     "eyebrow": "DevOps 03",
     "title": "Kubernetes",
     "description": "Pods, services, config and scaling: running containers as a system.",
     "lessons": [
      {
       "id": "pods-deployments-and-services",
       "title": "Pods, Deployments and Services",
       "blurb": "Apply pods, deployments and services to a concrete case. The final scenes cover checks and trade-offs.",
       "level": "Beginner",
       "minutes": 9,
       "archetype": "deploy"
      },
      {
       "id": "config-secrets-and-storage",
       "title": "Config, Secrets and Storage",
       "blurb": "Config, Secrets and Storage, from input to result. Each scene names the part that can fail.",
       "level": "Intermediate",
       "minutes": 11,
       "archetype": "deploy"
      },
      {
       "id": "scaling-and-self-healing",
       "title": "Scaling and Self-Healing",
       "blurb": "Use scaling and self-Healing in a small example, then compare the main trade-off and the checks around it.",
       "level": "Intermediate",
       "minutes": 8,
       "archetype": "deploy"
      }
     ]
    },
    {
     "eyebrow": "DevOps 04",
     "title": "Infrastructure as Code",
     "description": "Declarative infrastructure, state, drift and policy checks.",
     "lessons": [
      {
       "id": "terraform-state-and-modules",
       "title": "Terraform State and Modules",
       "blurb": "Start with Terraform state and modules. The lesson shows the flow and the points where it breaks.",
       "level": "Beginner",
       "minutes": 12,
       "archetype": "deploy"
      },
      {
       "id": "declarative-vs-imperative-ops",
       "title": "Declarative vs Imperative Ops",
       "blurb": "Declarative vs Imperative Ops, from input to result. Each scene names the part that can fail.",
       "level": "Intermediate",
       "minutes": 9,
       "archetype": "deploy"
      },
      {
       "id": "drift-detection-and-policy",
       "title": "Drift Detection and Policy",
       "blurb": "Drift Detection and Policy. Follow the flow, test the edge cases, and check the result.",
       "level": "Intermediate",
       "minutes": 11,
       "archetype": "deploy"
      }
     ]
    },
    {
     "eyebrow": "DevOps 05",
     "title": "Cloud Foundations",
     "description": "Compute, storage, networks, identity and cost controls.",
     "lessons": [
      {
       "id": "compute-storage-and-networks",
       "title": "Compute, Storage and Networks",
       "blurb": "Compute, Storage and Networks. The scenes separate the main path from errors, limits, and recovery steps.",
       "level": "Beginner",
       "minutes": 10,
       "archetype": "deploy"
      },
      {
       "id": "identity-and-access-basics",
       "title": "Identity and Access Basics",
       "blurb": "Use identity and access basics in a small example, then compare the main trade-off and the checks around it.",
       "level": "Intermediate",
       "minutes": 12,
       "archetype": "deploy"
      },
      {
       "id": "cost-controls-and-budgets",
       "title": "Cost Controls and Budgets",
       "blurb": "Cost Controls and Budgets, from input to result. Each scene names the part that can fail.",
       "level": "Intermediate",
       "minutes": 9,
       "archetype": "deploy"
      }
     ]
    },
    {
     "eyebrow": "DevOps 06",
     "title": "Release Engineering",
     "description": "Canary releases, feature flags, and rollback steps.",
     "lessons": [
      {
       "id": "blue-green-and-canary-releases",
       "title": "Blue-Green and Canary Releases",
       "blurb": "Work through blue-Green and canary releases in one example. The lesson ends with limits and checks.",
       "level": "Beginner",
       "minutes": 8,
       "archetype": "deploy"
      },
      {
       "id": "feature-flags-in-production",
       "title": "Feature Flags in Production",
       "blurb": "Use feature flags in production in a small example, then compare the main trade-off and the checks around it.",
       "level": "Intermediate",
       "minutes": 10,
       "archetype": "deploy"
      },
      {
       "id": "rollbacks-without-panic",
       "title": "Rollback Procedures",
       "blurb": "Rollback Procedures. The diagram shows each step, then the failure cases and checks.",
       "level": "Intermediate",
       "minutes": 12,
       "archetype": "deploy"
      }
     ]
    },
    {
     "eyebrow": "DevOps 07",
     "title": "Observability and Incidents",
     "description": "Metrics, logs, traces, alerts, and incident response.",
     "lessons": [
      {
       "id": "metrics-logs-and-traces-for-ops",
       "title": "Metrics, Logs and Traces for Ops",
       "blurb": "A diagram of metrics, logs and traces for ops, with inputs, outputs, and common errors labelled.",
       "level": "Beginner",
       "minutes": 11,
       "archetype": "deploy"
      },
      {
       "id": "alerting-on-symptoms",
       "title": "Alerting on Symptoms",
       "blurb": "Work through alerting on symptoms in one example. The lesson ends with limits and checks.",
       "level": "Intermediate",
       "minutes": 8,
       "archetype": "deploy"
      },
      {
       "id": "incident-response-basics",
       "title": "Incident Response Basics",
       "blurb": "Apply incident response basics to a concrete case. The final scenes cover checks and trade-offs.",
       "level": "Intermediate",
       "minutes": 10,
       "archetype": "deploy"
      }
     ]
    },
    {
     "eyebrow": "DevOps 08",
     "title": "Reliability",
     "description": "Error budgets and capacity planning for systems people depend on.",
     "lessons": [
      {
       "id": "slis-slos-and-error-budgets",
       "title": "SLIs, SLOs and Error Budgets",
       "blurb": "SLIs, SLOs and Error Budgets. The diagram shows each step, then the failure cases and checks.",
       "level": "Beginner",
       "minutes": 9,
       "archetype": "deploy"
      },
      {
       "id": "capacity-planning",
       "title": "Capacity Planning",
       "blurb": "Apply capacity planning to a concrete case. The final scenes cover checks and trade-offs.",
       "level": "Intermediate",
       "minutes": 11,
       "archetype": "deploy"
      }
     ]
    }
   ]
  },
  {
   "id": "data-structures-and-algorithms",
   "name": "Data Structures & Algorithms",
   "description": "Arrays, graphs, sorting, and dynamic programming, with time and space trade-offs.",
   "color": "#b45309",
   "tile": "lilac",
   "icon": "tree",
   "modules": [
    {
     "eyebrow": "DSA 01",
     "title": "Arrays and Strings",
     "description": "Pointers, windows and prefix sums over the simplest structure there is.",
     "lessons": [
      {
       "id": "two-pointers",
       "title": "Two Pointers",
       "blurb": "Start with two pointers. The lesson shows the flow and the points where it breaks.",
       "level": "Beginner",
       "minutes": 8,
       "archetype": "system"
      },
      {
       "id": "sliding-windows",
       "title": "Sliding Windows",
       "blurb": "Use sliding Windows in a small example, then compare the main trade-off and the checks around it.",
       "level": "Intermediate",
       "minutes": 10,
       "archetype": "system"
      },
      {
       "id": "prefix-sums",
       "title": "Prefix Sums",
       "blurb": "Prefix Sums. The scenes separate the main path from errors, limits, and recovery steps.",
       "level": "Intermediate",
       "minutes": 12,
       "archetype": "system"
      },
      {
       "id": "string-matching-basics",
       "title": "String Matching Basics",
       "blurb": "String Matching Basics. The scenes separate the main path from errors, limits, and recovery steps.",
       "level": "Advanced",
       "minutes": 9,
       "archetype": "system"
      }
     ]
    },
    {
     "eyebrow": "DSA 02",
     "title": "Hashing",
     "description": "Hash maps inside: buckets, collisions and frequency counting.",
     "lessons": [
      {
       "id": "hash-maps-inside",
       "title": "Hash Maps Inside",
       "blurb": "Work through hash maps inside in one example. The lesson ends with limits and checks.",
       "level": "Beginner",
       "minutes": 11,
       "archetype": "system"
      },
      {
       "id": "sets-and-frequency-counting",
       "title": "Sets and Frequency Counting",
       "blurb": "Sets and Frequency Counting in practice. The scenes cover the main path first, then failures and limits.",
       "level": "Intermediate",
       "minutes": 8,
       "archetype": "system"
      },
      {
       "id": "collision-handling",
       "title": "Collision Handling",
       "blurb": "Collision Handling. The scenes separate the main path from errors, limits, and recovery steps.",
       "level": "Intermediate",
       "minutes": 10,
       "archetype": "system"
      },
      {
       "id": "hashing-for-caching",
       "title": "Hashing for Caching",
       "blurb": "Apply hashing for caching to a concrete case. The final scenes cover checks and trade-offs.",
       "level": "Advanced",
       "minutes": 12,
       "archetype": "system"
      }
     ]
    },
    {
     "eyebrow": "DSA 03",
     "title": "Linked Lists and Stacks",
     "description": "Pointer chasing, fast-slow tricks and monotonic stacks.",
     "lessons": [
      {
       "id": "linked-list-operations",
       "title": "Linked List Operations",
       "blurb": "Use linked list operations in a small example, then compare the main trade-off and the checks around it.",
       "level": "Beginner",
       "minutes": 9,
       "archetype": "system"
      },
      {
       "id": "fast-and-slow-pointers",
       "title": "Fast and Slow Pointers",
       "blurb": "Work through fast and slow pointers in one example. The lesson ends with limits and checks.",
       "level": "Intermediate",
       "minutes": 11,
       "archetype": "system"
      },
      {
       "id": "stacks-and-queues",
       "title": "Stacks and Queues",
       "blurb": "Use stacks and queues in a small example, then compare the main trade-off and the checks around it.",
       "level": "Intermediate",
       "minutes": 8,
       "archetype": "system"
      },
      {
       "id": "monotonic-stacks",
       "title": "Monotonic Stacks",
       "blurb": "Apply monotonic stacks to a concrete case. The final scenes cover checks and trade-offs.",
       "level": "Advanced",
       "minutes": 10,
       "archetype": "system"
      }
     ]
    },
    {
     "eyebrow": "DSA 04",
     "title": "Trees",
     "description": "Traversals, search trees, heaps and tries.",
     "lessons": [
      {
       "id": "binary-tree-traversals",
       "title": "Binary Tree Traversals",
       "blurb": "Binary Tree Traversals. One example carries the idea. The quiz checks the details.",
       "level": "Beginner",
       "minutes": 12,
       "archetype": "system"
      },
      {
       "id": "binary-search-trees",
       "title": "Binary Search Trees",
       "blurb": "Binary Search Trees. One example carries the idea. The quiz checks the details.",
       "level": "Intermediate",
       "minutes": 9,
       "archetype": "system"
      },
      {
       "id": "heaps-and-priority-queues",
       "title": "Heaps and Priority Queues",
       "blurb": "Heaps and Priority Queues. One example carries the idea. The quiz checks the details.",
       "level": "Intermediate",
       "minutes": 11,
       "archetype": "system"
      },
      {
       "id": "tries",
       "title": "Tries",
       "blurb": "Tries. The scenes separate the main path from errors, limits, and recovery steps.",
       "level": "Advanced",
       "minutes": 8,
       "archetype": "system"
      }
     ]
    },
    {
     "eyebrow": "DSA 05",
     "title": "Graphs",
     "description": "Search, shortest paths, union-find and ordering by dependency.",
     "lessons": [
      {
       "id": "bfs-and-dfs",
       "title": "BFS and DFS",
       "blurb": "BFS and DFS, from input to result. Each scene names the part that can fail.",
       "level": "Beginner",
       "minutes": 10,
       "archetype": "system"
      },
      {
       "id": "shortest-paths",
       "title": "Shortest Paths",
       "blurb": "Shortest Paths. Follow the flow, test the edge cases, and check the result.",
       "level": "Intermediate",
       "minutes": 12,
       "archetype": "system"
      },
      {
       "id": "union-find",
       "title": "Union-Find",
       "blurb": "Union-Find. Follow the flow, test the edge cases, and check the result.",
       "level": "Intermediate",
       "minutes": 9,
       "archetype": "system"
      },
      {
       "id": "topological-sort",
       "title": "Topological Sort",
       "blurb": "Topological Sort. One example carries the idea. The quiz checks the details.",
       "level": "Advanced",
       "minutes": 11,
       "archetype": "system"
      }
     ]
    },
    {
     "eyebrow": "DSA 06",
     "title": "Sorting and Searching",
     "description": "Binary search variants and the sorts worth knowing cold.",
     "lessons": [
      {
       "id": "binary-search-variants",
       "title": "Binary Search Variants",
       "blurb": "Work through binary search variants in one example. The lesson ends with limits and checks.",
       "level": "Beginner",
       "minutes": 8,
       "archetype": "system"
      },
      {
       "id": "merge-sort-and-quick-sort",
       "title": "Merge Sort and Quick Sort",
       "blurb": "Start with merge sort and quick sort. The lesson shows the flow and the points where it breaks.",
       "level": "Intermediate",
       "minutes": 10,
       "archetype": "system"
      },
      {
       "id": "counting-sort-and-radix-sort",
       "title": "Counting Sort and Radix Sort",
       "blurb": "Counting Sort and Radix Sort. The scenes separate the main path from errors, limits, and recovery steps.",
       "level": "Intermediate",
       "minutes": 12,
       "archetype": "system"
      }
     ]
    },
    {
     "eyebrow": "DSA 07",
     "title": "Recursion and Backtracking",
     "description": "Recursion trees, subsets, permutations and constraint search.",
     "lessons": [
      {
       "id": "recursion-trees",
       "title": "Recursion Trees",
       "blurb": "Recursion Trees. One example carries the idea. The quiz checks the details.",
       "level": "Beginner",
       "minutes": 11,
       "archetype": "system"
      },
      {
       "id": "subsets-and-permutations",
       "title": "Subsets and Permutations",
       "blurb": "Start with subsets and permutations. The lesson shows the flow and the points where it breaks.",
       "level": "Intermediate",
       "minutes": 8,
       "archetype": "system"
      },
      {
       "id": "constraint-backtracking",
       "title": "Constraint Backtracking",
       "blurb": "Constraint Backtracking. Follow the flow, test the edge cases, and check the result.",
       "level": "Intermediate",
       "minutes": 10,
       "archetype": "system"
      }
     ]
    },
    {
     "eyebrow": "DSA 08",
     "title": "Dynamic Programming",
     "description": "Overlapping subproblems: memoisation, knapsack and sequence DP.",
     "lessons": [
      {
       "id": "memoisation-vs-tabulation",
       "title": "Memoisation vs Tabulation",
       "blurb": "Work through memoisation vs tabulation in one example. The lesson ends with limits and checks.",
       "level": "Beginner",
       "minutes": 9,
       "archetype": "system"
      },
      {
       "id": "knapsack-patterns",
       "title": "Knapsack Patterns",
       "blurb": "Start with knapsack patterns. The lesson shows the flow and the points where it breaks.",
       "level": "Intermediate",
       "minutes": 11,
       "archetype": "system"
      },
      {
       "id": "sequence-dp",
       "title": "Sequence DP",
       "blurb": "Sequence DP. Follow the flow, test the edge cases, and check the result.",
       "level": "Intermediate",
       "minutes": 8,
       "archetype": "system"
      }
     ]
    },
    {
     "eyebrow": "DSA 09",
     "title": "Greedy and Intervals",
     "description": "Interval scheduling, exchange arguments and Huffman coding.",
     "lessons": [
      {
       "id": "interval-scheduling",
       "title": "Interval Scheduling",
       "blurb": "Work through interval scheduling in one example. The lesson ends with limits and checks.",
       "level": "Beginner",
       "minutes": 12,
       "archetype": "system"
      },
      {
       "id": "greedy-proofs-by-exchange",
       "title": "Greedy Proofs by Exchange",
       "blurb": "Greedy Proofs by Exchange. Follow the flow, test the edge cases, and check the result.",
       "level": "Intermediate",
       "minutes": 9,
       "archetype": "system"
      },
      {
       "id": "huffman-coding",
       "title": "Huffman Coding",
       "blurb": "Work through huffman coding in one example. The lesson ends with limits and checks.",
       "level": "Intermediate",
       "minutes": 11,
       "archetype": "system"
      }
     ]
    },
    {
     "eyebrow": "DSA 10",
     "title": "Advanced Structures",
     "description": "Segment trees, Fenwick trees and graph algorithms at scale.",
     "lessons": [
      {
       "id": "segment-trees",
       "title": "Segment Trees",
       "blurb": "A diagram of segment trees, with inputs, outputs, and common errors labelled.",
       "level": "Beginner",
       "minutes": 10,
       "archetype": "system"
      },
      {
       "id": "fenwick-trees",
       "title": "Fenwick Trees",
       "blurb": "Fenwick Trees. Follow the flow, test the edge cases, and check the result.",
       "level": "Intermediate",
       "minutes": 12,
       "archetype": "system"
      },
      {
       "id": "graph-algorithms-at-scale",
       "title": "Graph Algorithms at Scale",
       "blurb": "Graph Algorithms at Scale. Inputs, decisions, outputs, and failure cases are labelled in the diagram.",
       "level": "Intermediate",
       "minutes": 9,
       "archetype": "system"
      }
     ]
    }
   ]
  },
  {
   "id": "project-management",
   "name": "Project Management",
   "description": "Planning, estimates, status updates, risks, and project closure.",
   "color": "#be185d",
   "tile": "tan",
   "icon": "chart",
   "modules": [
    {
     "eyebrow": "Project Mgmt 01",
     "title": "Foundations",
     "description": "Scope, stakeholders, and project charters.",
     "lessons": [
      {
       "id": "what-project-managers-actually-do",
       "title": "Project Manager Responsibilities",
       "blurb": "Project Manager Responsibilities. One example carries the idea. The quiz checks the details.",
       "level": "Beginner",
       "minutes": 8,
       "archetype": "pipeline"
      },
      {
       "id": "scope-time-and-cost",
       "title": "Scope, Time and Cost",
       "blurb": "Start with scope, time and cost. The lesson shows the flow and the points where it breaks.",
       "level": "Intermediate",
       "minutes": 10,
       "archetype": "pipeline"
      },
      {
       "id": "stakeholders-and-sponsors",
       "title": "Stakeholders and Sponsors",
       "blurb": "Use stakeholders and sponsors in a small example, then compare the main trade-off and the checks around it.",
       "level": "Intermediate",
       "minutes": 12,
       "archetype": "pipeline"
      },
      {
       "id": "project-charters",
       "title": "Project Charters",
       "blurb": "Project Charters in practice. The scenes cover the main path first, then failures and limits.",
       "level": "Advanced",
       "minutes": 9,
       "archetype": "pipeline"
      }
     ]
    },
    {
     "eyebrow": "Project Mgmt 02",
     "title": "Planning",
     "description": "Breakdown structures, estimates, schedules and risk registers.",
     "lessons": [
      {
       "id": "work-breakdown-structures",
       "title": "Work Breakdown Structures",
       "blurb": "Work Breakdown Structures. One example carries the idea. The quiz checks the details.",
       "level": "Beginner",
       "minutes": 11,
       "archetype": "pipeline"
      },
      {
       "id": "estimation-techniques",
       "title": "Estimation Techniques",
       "blurb": "Estimation Techniques. The diagram shows each step, then the failure cases and checks.",
       "level": "Intermediate",
       "minutes": 8,
       "archetype": "pipeline"
      },
      {
       "id": "schedules-and-critical-path",
       "title": "Schedules and Critical Path",
       "blurb": "Schedules and Critical Path. One example carries the idea. The quiz checks the details.",
       "level": "Intermediate",
       "minutes": 10,
       "archetype": "pipeline"
      },
      {
       "id": "risk-registers",
       "title": "Risk Registers",
       "blurb": "Start with risk registers. The lesson shows the flow and the points where it breaks.",
       "level": "Advanced",
       "minutes": 12,
       "archetype": "pipeline"
      }
     ]
    },
    {
     "eyebrow": "Project Mgmt 03",
     "title": "Agile Delivery",
     "description": "Scrum, Kanban and backlog refinement in real teams.",
     "lessons": [
      {
       "id": "scrum-roles-and-events",
       "title": "Scrum Roles and Events",
       "blurb": "Scrum Roles and Events. The diagram shows each step, then the failure cases and checks.",
       "level": "Beginner",
       "minutes": 9,
       "archetype": "pipeline"
      },
      {
       "id": "kanban-flow",
       "title": "Kanban Flow",
       "blurb": "Kanban Flow. Follow the flow, test the edge cases, and check the result.",
       "level": "Intermediate",
       "minutes": 11,
       "archetype": "pipeline"
      },
      {
       "id": "backlog-refinement",
       "title": "Backlog Refinement",
       "blurb": "Backlog Refinement, from input to result. Each scene names the part that can fail.",
       "level": "Intermediate",
       "minutes": 8,
       "archetype": "pipeline"
      }
     ]
    },
    {
     "eyebrow": "Project Mgmt 04",
     "title": "Communication",
     "description": "Status reports, difficult conversations, and decision logs.",
     "lessons": [
      {
       "id": "status-reporting-that-works",
       "title": "Status Reports",
       "blurb": "Start with status reports. The lesson shows the flow and the points where it breaks.",
       "level": "Beginner",
       "minutes": 12,
       "archetype": "pipeline"
      },
      {
       "id": "difficult-conversations",
       "title": "Difficult Conversations",
       "blurb": "Difficult Conversations. Follow the flow, test the edge cases, and check the result.",
       "level": "Intermediate",
       "minutes": 9,
       "archetype": "pipeline"
      },
      {
       "id": "decision-logs",
       "title": "Decision Logs",
       "blurb": "Decision Logs. The scenes separate the main path from errors, limits, and recovery steps.",
       "level": "Intermediate",
       "minutes": 11,
       "archetype": "pipeline"
      }
     ]
    },
    {
     "eyebrow": "Project Mgmt 05",
     "title": "Closing and Improvement",
     "description": "Retrospectives, benefits tracking, and follow-up actions.",
     "lessons": [
      {
       "id": "retrospectives-that-change-things",
       "title": "Retrospectives and Action Items",
       "blurb": "Retrospectives and Action Items. One example carries the idea. The quiz checks the details.",
       "level": "Beginner",
       "minutes": 10,
       "archetype": "pipeline"
      },
      {
       "id": "benefits-tracking",
       "title": "Benefits Tracking",
       "blurb": "A diagram of benefits tracking, with inputs, outputs, and common errors labelled.",
       "level": "Intermediate",
       "minutes": 12,
       "archetype": "pipeline"
      },
      {
       "id": "lessons-learned",
       "title": "Lessons Learned",
       "blurb": "Lessons Learned, from input to result. Each scene names the part that can fail.",
       "level": "Intermediate",
       "minutes": 9,
       "archetype": "pipeline"
      }
     ]
    }
   ]
  },
  {
   "id": "sdlc-and-adlc",
   "name": "SDLC & ADLC",
   "description": "The software lifecycle, including AI assistants in development work.",
   "color": "#4f46e5",
   "tile": "blue",
   "icon": "cycle",
   "modules": [
    {
     "eyebrow": "SDLC & ADLC 01",
     "title": "Requirements and Design",
     "description": "Requirements, stories, decision records and prototypes.",
     "lessons": [
      {
       "id": "gathering-requirements",
       "title": "Gathering Requirements",
       "blurb": "Gathering Requirements. Follow the flow, test the edge cases, and check the result.",
       "level": "Beginner",
       "minutes": 8,
       "archetype": "pipeline"
      },
      {
       "id": "user-stories-and-acceptance-criteria",
       "title": "User Stories and Acceptance Criteria",
       "blurb": "User Stories and Acceptance Criteria, from input to result. Each scene names the part that can fail.",
       "level": "Intermediate",
       "minutes": 10,
       "archetype": "pipeline"
      },
      {
       "id": "architecture-decision-records",
       "title": "Architecture Decision Records",
       "blurb": "Use architecture decision records in a small example, then compare the main trade-off and the checks around it.",
       "level": "Intermediate",
       "minutes": 12,
       "archetype": "pipeline"
      },
      {
       "id": "prototyping-to-learn",
       "title": "Prototyping to Learn",
       "blurb": "A diagram of prototyping to learn, with inputs, outputs, and common errors labelled.",
       "level": "Advanced",
       "minutes": 9,
       "archetype": "pipeline"
      }
     ]
    },
    {
     "eyebrow": "SDLC & ADLC 02",
     "title": "Build and Review",
     "description": "Branching, standards, technical debt and pairing.",
     "lessons": [
      {
       "id": "branching-and-code-review",
       "title": "Branching and Code Review",
       "blurb": "Apply branching and code review to a concrete case. The final scenes cover checks and trade-offs.",
       "level": "Beginner",
       "minutes": 11,
       "archetype": "pipeline"
      },
      {
       "id": "coding-standards",
       "title": "Coding Standards",
       "blurb": "Coding Standards. The scenes separate the main path from errors, limits, and recovery steps.",
       "level": "Intermediate",
       "minutes": 8,
       "archetype": "pipeline"
      },
      {
       "id": "technical-debt-management",
       "title": "Technical Debt Management",
       "blurb": "Work through technical debt management in one example. The lesson ends with limits and checks.",
       "level": "Intermediate",
       "minutes": 10,
       "archetype": "pipeline"
      },
      {
       "id": "pairing-and-mentoring",
       "title": "Pairing and Mentoring",
       "blurb": "Apply pairing and mentoring to a concrete case. The final scenes cover checks and trade-offs.",
       "level": "Advanced",
       "minutes": 12,
       "archetype": "pipeline"
      }
     ]
    },
    {
     "eyebrow": "SDLC & ADLC 03",
     "title": "Test and Release",
     "description": "Test strategy, release checklists and documentation that stays current.",
     "lessons": [
      {
       "id": "the-test-strategy-pyramid",
       "title": "The Test Strategy Pyramid",
       "blurb": "The Test Strategy Pyramid. Inputs, decisions, outputs, and failure cases are labelled in the diagram.",
       "level": "Beginner",
       "minutes": 9,
       "archetype": "pipeline"
      },
      {
       "id": "release-checklists",
       "title": "Release Checklists",
       "blurb": "Release Checklists. The diagram shows each step, then the failure cases and checks.",
       "level": "Intermediate",
       "minutes": 11,
       "archetype": "pipeline"
      },
      {
       "id": "deployment-approvals",
       "title": "Deployment Approvals",
       "blurb": "Work through deployment approvals in one example. The lesson ends with limits and checks.",
       "level": "Intermediate",
       "minutes": 8,
       "archetype": "pipeline"
      },
      {
       "id": "documentation-that-stays-current",
       "title": "Maintaining Documentation",
       "blurb": "Maintaining Documentation in practice. The scenes cover the main path first, then failures and limits.",
       "level": "Advanced",
       "minutes": 10,
       "archetype": "pipeline"
      }
     ]
    },
    {
     "eyebrow": "SDLC & ADLC 04",
     "title": "AI-Assisted Delivery",
     "description": "AI in the development loop, with review and guardrails.",
     "lessons": [
      {
       "id": "ai-in-the-development-loop",
       "title": "AI in the Development Loop",
       "blurb": "AI in the Development Loop, from input to result. Each scene names the part that can fail.",
       "level": "Beginner",
       "minutes": 12,
       "archetype": "pipeline"
      },
      {
       "id": "reviewing-ai-generated-code",
       "title": "Reviewing AI-Generated Code",
       "blurb": "Use reviewing AI-Generated code in a small example, then compare the main trade-off and the checks around it.",
       "level": "Intermediate",
       "minutes": 9,
       "archetype": "pipeline"
      },
      {
       "id": "guardrails-for-coding-agents",
       "title": "Guardrails for Coding Agents",
       "blurb": "Guardrails for Coding Agents. Inputs, decisions, outputs, and failure cases are labelled in the diagram.",
       "level": "Intermediate",
       "minutes": 11,
       "archetype": "pipeline"
      }
     ]
    }
   ]
  },
  {
   "id": "networking-apis-and-architecture",
   "name": "Networking, APIs & Architecture",
   "description": "How requests travel and systems connect: packets, HTTP, API design and architecture patterns.",
   "color": "#0369a1",
   "tile": "teal",
   "icon": "globe",
   "modules": [
    {
     "eyebrow": "Networking & APIs 01",
     "title": "Network Foundations",
     "description": "Packets, addressing, DNS, TCP, UDP and sockets.",
     "lessons": [
      {
       "id": "how-packets-travel",
       "title": "How Packets Travel",
       "blurb": "How Packets Travel in practice. The scenes cover the main path first, then failures and limits.",
       "level": "Beginner",
       "minutes": 8,
       "archetype": "sysdesign"
      },
      {
       "id": "ip-addressing-and-subnets",
       "title": "IP Addressing and Subnets",
       "blurb": "IP Addressing and Subnets. Follow the flow, test the edge cases, and check the result.",
       "level": "Intermediate",
       "minutes": 10,
       "archetype": "sysdesign"
      },
      {
       "id": "dns-resolution-step-by-step",
       "title": "DNS Resolution Step by Step",
       "blurb": "Work through DNS resolution step by step in one example. The lesson ends with limits and checks.",
       "level": "Intermediate",
       "minutes": 12,
       "archetype": "sysdesign"
      },
      {
       "id": "tcp-vs-udp",
       "title": "TCP vs UDP",
       "blurb": "TCP vs UDP in practice. The scenes cover the main path first, then failures and limits.",
       "level": "Advanced",
       "minutes": 9,
       "archetype": "sysdesign"
      },
      {
       "id": "ports-and-sockets",
       "title": "Ports and Sockets",
       "blurb": "Ports and Sockets in practice. The scenes cover the main path first, then failures and limits.",
       "level": "Advanced",
       "minutes": 11,
       "archetype": "sysdesign"
      }
     ]
    },
    {
     "eyebrow": "Networking & APIs 02",
     "title": "HTTP and Web APIs",
     "description": "The request lifecycle, headers, tokens and rate limits.",
     "lessons": [
      {
       "id": "http-request-lifecycle",
       "title": "HTTP Request Lifecycle",
       "blurb": "Start with HTTP request lifecycle. The lesson shows the flow and the points where it breaks.",
       "level": "Beginner",
       "minutes": 11,
       "archetype": "sysdesign"
      },
      {
       "id": "status-codes-and-headers",
       "title": "Status Codes and Headers",
       "blurb": "Status Codes and Headers. The diagram shows each step, then the failure cases and checks.",
       "level": "Intermediate",
       "minutes": 8,
       "archetype": "sysdesign"
      },
      {
       "id": "rest-resource-design",
       "title": "REST Resource Design",
       "blurb": "Use REST resource design in a small example, then compare the main trade-off and the checks around it.",
       "level": "Intermediate",
       "minutes": 10,
       "archetype": "sysdesign"
      },
      {
       "id": "authentication-tokens",
       "title": "Authentication Tokens",
       "blurb": "Authentication Tokens in practice. The scenes cover the main path first, then failures and limits.",
       "level": "Advanced",
       "minutes": 12,
       "archetype": "sysdesign"
      },
      {
       "id": "rate-limiting-apis",
       "title": "Rate Limiting APIs",
       "blurb": "Rate Limiting APIs. Follow the flow, test the edge cases, and check the result.",
       "level": "Advanced",
       "minutes": 9,
       "archetype": "sysdesign"
      }
     ]
    },
    {
     "eyebrow": "Networking & APIs 03",
     "title": "API Design Patterns",
     "description": "Pagination, versioning, idempotency, webhooks and GraphQL.",
     "lessons": [
      {
       "id": "pagination-and-filtering",
       "title": "Pagination and Filtering",
       "blurb": "Pagination and Filtering in practice. The scenes cover the main path first, then failures and limits.",
       "level": "Beginner",
       "minutes": 9,
       "archetype": "sysdesign"
      },
      {
       "id": "versioning-apis",
       "title": "Versioning APIs",
       "blurb": "Versioning APIs. Inputs, decisions, outputs, and failure cases are labelled in the diagram.",
       "level": "Intermediate",
       "minutes": 11,
       "archetype": "sysdesign"
      },
      {
       "id": "idempotency-keys",
       "title": "Idempotency Keys",
       "blurb": "Idempotency Keys. The scenes separate the main path from errors, limits, and recovery steps.",
       "level": "Intermediate",
       "minutes": 8,
       "archetype": "sysdesign"
      },
      {
       "id": "webhooks",
       "title": "Webhooks",
       "blurb": "A diagram of webhooks, with inputs, outputs, and common errors labelled.",
       "level": "Advanced",
       "minutes": 10,
       "archetype": "sysdesign"
      },
      {
       "id": "graphql-vs-rest",
       "title": "GraphQL vs REST",
       "blurb": "GraphQL vs REST. One example carries the idea. The quiz checks the details.",
       "level": "Advanced",
       "minutes": 12,
       "archetype": "sysdesign"
      }
     ]
    },
    {
     "eyebrow": "Networking & APIs 04",
     "title": "Architecture Styles",
     "description": "Monoliths, services, events, CQRS and gateways.",
     "lessons": [
      {
       "id": "monolith-to-services",
       "title": "Monolith to Services",
       "blurb": "Monolith to Services, from input to result. Each scene names the part that can fail.",
       "level": "Beginner",
       "minutes": 12,
       "archetype": "sysdesign"
      },
      {
       "id": "microservice-boundaries",
       "title": "Microservice Boundaries",
       "blurb": "Use microservice boundaries in a small example, then compare the main trade-off and the checks around it.",
       "level": "Intermediate",
       "minutes": 9,
       "archetype": "sysdesign"
      },
      {
       "id": "event-driven-architecture",
       "title": "Event-Driven Architecture",
       "blurb": "Event-Driven Architecture in practice. The scenes cover the main path first, then failures and limits.",
       "level": "Intermediate",
       "minutes": 11,
       "archetype": "sysdesign"
      },
      {
       "id": "cqrs-and-event-sourcing",
       "title": "CQRS and Event Sourcing",
       "blurb": "CQRS and Event Sourcing. The scenes separate the main path from errors, limits, and recovery steps.",
       "level": "Advanced",
       "minutes": 8,
       "archetype": "sysdesign"
      },
      {
       "id": "api-gateways",
       "title": "API Gateways",
       "blurb": "Start with API gateways. The lesson shows the flow and the points where it breaks.",
       "level": "Advanced",
       "minutes": 10,
       "archetype": "sysdesign"
      }
     ]
    },
    {
     "eyebrow": "Networking & APIs 05",
     "title": "Data and Consistency",
     "description": "Transactions, replication, sharding and consistency models.",
     "lessons": [
      {
       "id": "transactions-and-isolation",
       "title": "Transactions and Isolation",
       "blurb": "Transactions and Isolation. One example carries the idea. The quiz checks the details.",
       "level": "Beginner",
       "minutes": 10,
       "archetype": "sysdesign"
      },
      {
       "id": "replication-strategies",
       "title": "Replication Strategies",
       "blurb": "Work through replication strategies in one example. The lesson ends with limits and checks.",
       "level": "Intermediate",
       "minutes": 12,
       "archetype": "sysdesign"
      },
      {
       "id": "sharding-keys",
       "title": "Sharding Keys",
       "blurb": "Sharding Keys. One example carries the idea. The quiz checks the details.",
       "level": "Intermediate",
       "minutes": 9,
       "archetype": "sysdesign"
      },
      {
       "id": "consistency-models",
       "title": "Consistency Models",
       "blurb": "Apply consistency models to a concrete case. The final scenes cover checks and trade-offs.",
       "level": "Advanced",
       "minutes": 11,
       "archetype": "sysdesign"
      }
     ]
    },
    {
     "eyebrow": "Networking & APIs 06",
     "title": "Messaging",
     "description": "Queues, streams, delivery guarantees and schema evolution.",
     "lessons": [
      {
       "id": "queues-vs-streams",
       "title": "Queues vs Streams",
       "blurb": "Queues vs Streams. Inputs, decisions, outputs, and failure cases are labelled in the diagram.",
       "level": "Beginner",
       "minutes": 8,
       "archetype": "sysdesign"
      },
      {
       "id": "delivery-guarantees-in-messaging",
       "title": "Delivery Guarantees in Messaging",
       "blurb": "Use delivery guarantees in messaging in a small example, then compare the main trade-off and the checks around it.",
       "level": "Intermediate",
       "minutes": 10,
       "archetype": "sysdesign"
      },
      {
       "id": "schema-evolution",
       "title": "Schema Evolution",
       "blurb": "Apply schema evolution to a concrete case. The final scenes cover checks and trade-offs.",
       "level": "Intermediate",
       "minutes": 12,
       "archetype": "sysdesign"
      },
      {
       "id": "dead-letter-queues",
       "title": "Dead Letter Queues",
       "blurb": "Dead Letter Queues, from input to result. Each scene names the part that can fail.",
       "level": "Advanced",
       "minutes": 9,
       "archetype": "sysdesign"
      }
     ]
    },
    {
     "eyebrow": "Networking & APIs 07",
     "title": "Security at the Edge",
     "description": "TLS, OAuth, CORS, CSRF and secrets.",
     "lessons": [
      {
       "id": "the-tls-handshake",
       "title": "The TLS Handshake",
       "blurb": "Work through the TLS handshake in one example. The lesson ends with limits and checks.",
       "level": "Beginner",
       "minutes": 11,
       "archetype": "sysdesign"
      },
      {
       "id": "oauth-and-openid-connect",
       "title": "OAuth and OpenID Connect",
       "blurb": "Start with OAuth and OpenID connect. The lesson shows the flow and the points where it breaks.",
       "level": "Intermediate",
       "minutes": 8,
       "archetype": "sysdesign"
      },
      {
       "id": "cors-and-csrf",
       "title": "CORS and CSRF",
       "blurb": "CORS and CSRF. The diagram shows each step, then the failure cases and checks.",
       "level": "Intermediate",
       "minutes": 10,
       "archetype": "sysdesign"
      },
      {
       "id": "secrets-management",
       "title": "Secrets Management",
       "blurb": "Secrets Management. Inputs, decisions, outputs, and failure cases are labelled in the diagram.",
       "level": "Advanced",
       "minutes": 12,
       "archetype": "sysdesign"
      }
     ]
    },
    {
     "eyebrow": "Networking & APIs 08",
     "title": "Performance",
     "description": "Caching layers, CDNs and connection pooling.",
     "lessons": [
      {
       "id": "caching-layers",
       "title": "Caching Layers",
       "blurb": "Caching Layers. Inputs, decisions, outputs, and failure cases are labelled in the diagram.",
       "level": "Beginner",
       "minutes": 9,
       "archetype": "sysdesign"
      },
      {
       "id": "cdns-and-edge-caching",
       "title": "CDNs and Edge Caching",
       "blurb": "Apply cDNs and edge caching to a concrete case. The final scenes cover checks and trade-offs.",
       "level": "Intermediate",
       "minutes": 11,
       "archetype": "sysdesign"
      },
      {
       "id": "connection-pooling",
       "title": "Connection Pooling",
       "blurb": "Connection Pooling. The diagram shows each step, then the failure cases and checks.",
       "level": "Intermediate",
       "minutes": 8,
       "archetype": "sysdesign"
      }
     ]
    },
    {
     "eyebrow": "Networking & APIs 09",
     "title": "Reliability Patterns",
     "description": "Timeouts, retries, circuit breakers and load balancing.",
     "lessons": [
      {
       "id": "timeouts-and-retries",
       "title": "Timeouts and Retries",
       "blurb": "Work through timeouts and retries in one example. The lesson ends with limits and checks.",
       "level": "Beginner",
       "minutes": 12,
       "archetype": "sysdesign"
      },
      {
       "id": "circuit-breakers",
       "title": "Circuit Breakers",
       "blurb": "A diagram of circuit breakers, with inputs, outputs, and common errors labelled.",
       "level": "Intermediate",
       "minutes": 9,
       "archetype": "sysdesign"
      },
      {
       "id": "load-balancing",
       "title": "Load Balancing",
       "blurb": "Load Balancing. The diagram shows each step, then the failure cases and checks.",
       "level": "Intermediate",
       "minutes": 11,
       "archetype": "sysdesign"
      }
     ]
    }
   ]
  },
  {
   "id": "cybersecurity",
   "name": "Cybersecurity",
   "description": "Identity, application security, network controls, and security operations.",
   "color": "#dc2626",
   "tile": "amber",
   "icon": "shield",
   "modules": [
    {
     "eyebrow": "Cybersecurity 01",
     "title": "Security Foundations",
     "description": "Threat modelling, attack surface and least privilege.",
     "lessons": [
      {
       "id": "threat-modelling",
       "title": "Threat Modelling",
       "blurb": "Threat Modelling. Inputs, decisions, outputs, and failure cases are labelled in the diagram.",
       "level": "Beginner",
       "minutes": 8,
       "archetype": "security"
      },
      {
       "id": "attack-surface-mapping",
       "title": "Attack Surface Mapping",
       "blurb": "Work through attack surface mapping in one example. The lesson ends with limits and checks.",
       "level": "Intermediate",
       "minutes": 10,
       "archetype": "security"
      },
      {
       "id": "least-privilege",
       "title": "Least Privilege",
       "blurb": "Least Privilege. The scenes separate the main path from errors, limits, and recovery steps.",
       "level": "Intermediate",
       "minutes": 12,
       "archetype": "security"
      },
      {
       "id": "security-controls",
       "title": "Security Controls",
       "blurb": "Security Controls. The diagram shows each step, then the failure cases and checks.",
       "level": "Advanced",
       "minutes": 9,
       "archetype": "security"
      }
     ]
    },
    {
     "eyebrow": "Cybersecurity 02",
     "title": "Identity and Access",
     "description": "Passwords, MFA, SSO, roles and privileged access.",
     "lessons": [
      {
       "id": "passwords-and-mfa",
       "title": "Passwords and MFA",
       "blurb": "Passwords and MFA. Follow the flow, test the edge cases, and check the result.",
       "level": "Beginner",
       "minutes": 11,
       "archetype": "security"
      },
      {
       "id": "sso-and-federation",
       "title": "SSO and Federation",
       "blurb": "SSO and Federation. The scenes separate the main path from errors, limits, and recovery steps.",
       "level": "Intermediate",
       "minutes": 8,
       "archetype": "security"
      },
      {
       "id": "role-based-access",
       "title": "Role-Based Access",
       "blurb": "Start with role-Based access. The lesson shows the flow and the points where it breaks.",
       "level": "Intermediate",
       "minutes": 10,
       "archetype": "security"
      },
      {
       "id": "privileged-access-management",
       "title": "Privileged Access Management",
       "blurb": "Privileged Access Management, from input to result. Each scene names the part that can fail.",
       "level": "Advanced",
       "minutes": 12,
       "archetype": "security"
      }
     ]
    },
    {
     "eyebrow": "Cybersecurity 03",
     "title": "Application Security",
     "description": "Injection, XSS, sessions and dependency risk.",
     "lessons": [
      {
       "id": "injection-attacks",
       "title": "Injection Attacks",
       "blurb": "Injection Attacks. One example carries the idea. The quiz checks the details.",
       "level": "Beginner",
       "minutes": 9,
       "archetype": "security"
      },
      {
       "id": "xss-and-csrf",
       "title": "XSS and CSRF",
       "blurb": "Work through XSS and CSRF in one example. The lesson ends with limits and checks.",
       "level": "Intermediate",
       "minutes": 11,
       "archetype": "security"
      },
      {
       "id": "secure-session-handling",
       "title": "Secure Session Handling",
       "blurb": "Work through secure session handling in one example. The lesson ends with limits and checks.",
       "level": "Intermediate",
       "minutes": 8,
       "archetype": "security"
      },
      {
       "id": "dependency-vulnerabilities",
       "title": "Dependency Vulnerabilities",
       "blurb": "Dependency Vulnerabilities. One example carries the idea. The quiz checks the details.",
       "level": "Advanced",
       "minutes": 10,
       "archetype": "security"
      }
     ]
    },
    {
     "eyebrow": "Cybersecurity 04",
     "title": "Network Security",
     "description": "Segmentation, zero trust, detection and DDoS defence.",
     "lessons": [
      {
       "id": "firewalls-and-segmentation",
       "title": "Firewalls and Segmentation",
       "blurb": "Use firewalls and segmentation in a small example, then compare the main trade-off and the checks around it.",
       "level": "Beginner",
       "minutes": 12,
       "archetype": "security"
      },
      {
       "id": "vpns-and-zero-trust",
       "title": "VPNs and Zero Trust",
       "blurb": "Apply vPNs and zero trust to a concrete case. The final scenes cover checks and trade-offs.",
       "level": "Intermediate",
       "minutes": 9,
       "archetype": "security"
      },
      {
       "id": "intrusion-detection",
       "title": "Intrusion Detection",
       "blurb": "Intrusion Detection. Follow the flow, test the edge cases, and check the result.",
       "level": "Intermediate",
       "minutes": 11,
       "archetype": "security"
      },
      {
       "id": "ddos-mitigation",
       "title": "DDoS Mitigation",
       "blurb": "Apply DDoS mitigation to a concrete case. The final scenes cover checks and trade-offs.",
       "level": "Advanced",
       "minutes": 8,
       "archetype": "security"
      }
     ]
    },
    {
     "eyebrow": "Cybersecurity 05",
     "title": "Data Protection",
     "description": "Encryption, keys, backups, ransomware and privacy.",
     "lessons": [
      {
       "id": "encryption-at-rest-and-in-transit",
       "title": "Encryption at Rest and in Transit",
       "blurb": "Use encryption at rest and in transit in a small example, then compare the main trade-off and the checks around it.",
       "level": "Beginner",
       "minutes": 10,
       "archetype": "security"
      },
      {
       "id": "key-management",
       "title": "Key Management",
       "blurb": "Key Management. One example carries the idea. The quiz checks the details.",
       "level": "Intermediate",
       "minutes": 12,
       "archetype": "security"
      },
      {
       "id": "backups-and-ransomware",
       "title": "Backups and Ransomware",
       "blurb": "Backups and Ransomware in practice. The scenes cover the main path first, then failures and limits.",
       "level": "Intermediate",
       "minutes": 9,
       "archetype": "security"
      },
      {
       "id": "privacy-by-design",
       "title": "Privacy by Design",
       "blurb": "Apply privacy by design to a concrete case. The final scenes cover checks and trade-offs.",
       "level": "Advanced",
       "minutes": 11,
       "archetype": "security"
      }
     ]
    },
    {
     "eyebrow": "Cybersecurity 06",
     "title": "Security Operations",
     "description": "Monitoring, incident playbooks and vulnerability management.",
     "lessons": [
      {
       "id": "security-monitoring-and-siem",
       "title": "Security Monitoring and SIEM",
       "blurb": "Security Monitoring and SIEM. Follow the flow, test the edge cases, and check the result.",
       "level": "Beginner",
       "minutes": 8,
       "archetype": "security"
      },
      {
       "id": "incident-response-playbooks",
       "title": "Incident Response Playbooks",
       "blurb": "Use incident response playbooks in a small example, then compare the main trade-off and the checks around it.",
       "level": "Intermediate",
       "minutes": 10,
       "archetype": "security"
      },
      {
       "id": "vulnerability-management",
       "title": "Vulnerability Management",
       "blurb": "Vulnerability Management in practice. The scenes cover the main path first, then failures and limits.",
       "level": "Intermediate",
       "minutes": 12,
       "archetype": "security"
      }
     ]
    }
   ]
  },
  {
   "id": "data-engineering-and-big-data",
   "name": "Data Engineering & Big Data",
   "description": "Ingestion, storage, transforms, streaming, quality checks, and governance.",
   "color": "#0e7490",
   "tile": "rose",
   "icon": "database",
   "modules": [
    {
     "eyebrow": "Data Engineering 01",
     "title": "Data Foundations",
     "description": "OLTP vs OLAP, batch vs streaming, modelling and contracts.",
     "lessons": [
      {
       "id": "oltp-vs-olap",
       "title": "OLTP vs OLAP",
       "blurb": "Work through OLTP vs OLAP in one example. The lesson ends with limits and checks.",
       "level": "Beginner",
       "minutes": 8,
       "archetype": "pipeline"
      },
      {
       "id": "batch-vs-streaming",
       "title": "Batch vs Streaming",
       "blurb": "Batch vs Streaming. The diagram shows each step, then the failure cases and checks.",
       "level": "Intermediate",
       "minutes": 10,
       "archetype": "pipeline"
      },
      {
       "id": "data-modelling-basics",
       "title": "Data Modelling Basics",
       "blurb": "Work through data modelling basics in one example. The lesson ends with limits and checks.",
       "level": "Intermediate",
       "minutes": 12,
       "archetype": "pipeline"
      },
      {
       "id": "schemas-and-contracts",
       "title": "Schemas and Contracts",
       "blurb": "Use schemas and contracts in a small example, then compare the main trade-off and the checks around it.",
       "level": "Advanced",
       "minutes": 9,
       "archetype": "pipeline"
      }
     ]
    },
    {
     "eyebrow": "Data Engineering 02",
     "title": "Ingestion",
     "description": "APIs, files, change data capture and event streams.",
     "lessons": [
      {
       "id": "apis-and-file-ingestion",
       "title": "APIs and File Ingestion",
       "blurb": "Work through aPIs and file ingestion in one example. The lesson ends with limits and checks.",
       "level": "Beginner",
       "minutes": 11,
       "archetype": "pipeline"
      },
      {
       "id": "change-data-capture",
       "title": "Change Data Capture",
       "blurb": "Change Data Capture in practice. The scenes cover the main path first, then failures and limits.",
       "level": "Intermediate",
       "minutes": 8,
       "archetype": "pipeline"
      },
      {
       "id": "event-streaming-with-kafka",
       "title": "Event Streaming with Kafka",
       "blurb": "Use event streaming with Kafka in a small example, then compare the main trade-off and the checks around it.",
       "level": "Intermediate",
       "minutes": 10,
       "archetype": "pipeline"
      },
      {
       "id": "webhooks-as-sources",
       "title": "Webhooks as Sources",
       "blurb": "Webhooks as Sources, from input to result. Each scene names the part that can fail.",
       "level": "Advanced",
       "minutes": 12,
       "archetype": "pipeline"
      }
     ]
    },
    {
     "eyebrow": "Data Engineering 03",
     "title": "Storage",
     "description": "Lakes, warehouses, lakehouse formats and partitioning.",
     "lessons": [
      {
       "id": "data-lakes-and-warehouses",
       "title": "Data Lakes and Warehouses",
       "blurb": "Use data lakes and warehouses in a small example, then compare the main trade-off and the checks around it.",
       "level": "Beginner",
       "minutes": 9,
       "archetype": "pipeline"
      },
      {
       "id": "lakehouse-table-formats",
       "title": "Lakehouse Table Formats",
       "blurb": "Lakehouse Table Formats, from input to result. Each scene names the part that can fail.",
       "level": "Intermediate",
       "minutes": 11,
       "archetype": "pipeline"
      },
      {
       "id": "partitioning-and-clustering",
       "title": "Partitioning and Clustering",
       "blurb": "Partitioning and Clustering. Inputs, decisions, outputs, and failure cases are labelled in the diagram.",
       "level": "Intermediate",
       "minutes": 8,
       "archetype": "pipeline"
      },
      {
       "id": "object-storage-patterns",
       "title": "Object Storage Patterns",
       "blurb": "Object Storage Patterns. Inputs, decisions, outputs, and failure cases are labelled in the diagram.",
       "level": "Advanced",
       "minutes": 10,
       "archetype": "pipeline"
      }
     ]
    },
    {
     "eyebrow": "Data Engineering 04",
     "title": "Transformation",
     "description": "ETL vs ELT, SQL transforms, quality checks and incremental models.",
     "lessons": [
      {
       "id": "etl-vs-elt",
       "title": "ETL vs ELT",
       "blurb": "A diagram of ETL vs ELT, with inputs, outputs, and common errors labelled.",
       "level": "Beginner",
       "minutes": 12,
       "archetype": "pipeline"
      },
      {
       "id": "sql-transforms-with-dbt-style-models",
       "title": "SQL Transforms with dbt-Style Models",
       "blurb": "SQL Transforms with dbt-Style Models. The scenes separate the main path from errors, limits, and recovery steps.",
       "level": "Intermediate",
       "minutes": 9,
       "archetype": "pipeline"
      },
      {
       "id": "data-quality-checks",
       "title": "Data Quality Checks",
       "blurb": "Apply data quality checks to a concrete case. The final scenes cover checks and trade-offs.",
       "level": "Intermediate",
       "minutes": 11,
       "archetype": "pipeline"
      },
      {
       "id": "incremental-models",
       "title": "Incremental Models",
       "blurb": "Start with incremental models. The lesson shows the flow and the points where it breaks.",
       "level": "Advanced",
       "minutes": 8,
       "archetype": "pipeline"
      }
     ]
    },
    {
     "eyebrow": "Data Engineering 05",
     "title": "Orchestration",
     "description": "DAGs, retries, backfills, idempotency and observability.",
     "lessons": [
      {
       "id": "dags-and-schedulers",
       "title": "DAGs and Schedulers",
       "blurb": "Apply dAGs and schedulers to a concrete case. The final scenes cover checks and trade-offs.",
       "level": "Beginner",
       "minutes": 10,
       "archetype": "pipeline"
      },
      {
       "id": "retries-and-backfills",
       "title": "Retries and Backfills",
       "blurb": "Retries and Backfills in practice. The scenes cover the main path first, then failures and limits.",
       "level": "Intermediate",
       "minutes": 12,
       "archetype": "pipeline"
      },
      {
       "id": "idempotent-pipelines",
       "title": "Idempotent Pipelines",
       "blurb": "Work through idempotent pipelines in one example. The lesson ends with limits and checks.",
       "level": "Intermediate",
       "minutes": 9,
       "archetype": "pipeline"
      },
      {
       "id": "pipeline-observability",
       "title": "Pipeline Observability",
       "blurb": "Pipeline Observability in practice. The scenes cover the main path first, then failures and limits.",
       "level": "Advanced",
       "minutes": 11,
       "archetype": "pipeline"
      }
     ]
    },
    {
     "eyebrow": "Data Engineering 06",
     "title": "Streaming",
     "description": "Windows, exactly-once, schema registries and real-time aggregates.",
     "lessons": [
      {
       "id": "stream-processing-windows",
       "title": "Stream Processing Windows",
       "blurb": "Work through stream processing Windows in one example. The lesson ends with limits and checks.",
       "level": "Beginner",
       "minutes": 8,
       "archetype": "pipeline"
      },
      {
       "id": "exactly-once-semantics",
       "title": "Exactly-Once Semantics",
       "blurb": "Work through exactly-Once semantics in one example. The lesson ends with limits and checks.",
       "level": "Intermediate",
       "minutes": 10,
       "archetype": "pipeline"
      },
      {
       "id": "schema-registries",
       "title": "Schema Registries",
       "blurb": "A diagram of schema registries, with inputs, outputs, and common errors labelled.",
       "level": "Intermediate",
       "minutes": 12,
       "archetype": "pipeline"
      },
      {
       "id": "real-time-aggregations",
       "title": "Real-Time Aggregations",
       "blurb": "Real-Time Aggregations. The diagram shows each step, then the failure cases and checks.",
       "level": "Advanced",
       "minutes": 9,
       "archetype": "pipeline"
      }
     ]
    },
    {
     "eyebrow": "Data Engineering 07",
     "title": "Analytics Engineering",
     "description": "Metrics layers, dimensional models and semantic layers.",
     "lessons": [
      {
       "id": "metrics-layers",
       "title": "Metrics Layers",
       "blurb": "Apply metrics layers to a concrete case. The final scenes cover checks and trade-offs.",
       "level": "Beginner",
       "minutes": 11,
       "archetype": "pipeline"
      },
      {
       "id": "dimensional-modelling",
       "title": "Dimensional Modelling",
       "blurb": "Start with dimensional modelling. The lesson shows the flow and the points where it breaks.",
       "level": "Intermediate",
       "minutes": 8,
       "archetype": "pipeline"
      },
      {
       "id": "slowly-changing-dimensions",
       "title": "Slowly Changing Dimensions",
       "blurb": "Use slowly changing dimensions in a small example, then compare the main trade-off and the checks around it.",
       "level": "Intermediate",
       "minutes": 10,
       "archetype": "pipeline"
      },
      {
       "id": "semantic-models",
       "title": "Semantic Models",
       "blurb": "Apply semantic models to a concrete case. The final scenes cover checks and trade-offs.",
       "level": "Advanced",
       "minutes": 12,
       "archetype": "pipeline"
      }
     ]
    },
    {
     "eyebrow": "Data Engineering 08",
     "title": "Data Quality",
     "description": "Freshness, completeness, anomalies, lineage and contracts.",
     "lessons": [
      {
       "id": "freshness-and-completeness",
       "title": "Freshness and Completeness",
       "blurb": "Apply freshness and completeness to a concrete case. The final scenes cover checks and trade-offs.",
       "level": "Beginner",
       "minutes": 9,
       "archetype": "pipeline"
      },
      {
       "id": "anomaly-detection-in-data",
       "title": "Anomaly Detection in Data",
       "blurb": "Work through anomaly detection in data in one example. The lesson ends with limits and checks.",
       "level": "Intermediate",
       "minutes": 11,
       "archetype": "pipeline"
      },
      {
       "id": "lineage-tracking",
       "title": "Lineage Tracking",
       "blurb": "Lineage Tracking, from input to result. Each scene names the part that can fail.",
       "level": "Intermediate",
       "minutes": 8,
       "archetype": "pipeline"
      },
      {
       "id": "data-contracts-in-practice",
       "title": "Data Contracts in Practice",
       "blurb": "Data Contracts in Practice. The scenes separate the main path from errors, limits, and recovery steps.",
       "level": "Advanced",
       "minutes": 10,
       "archetype": "pipeline"
      }
     ]
    },
    {
     "eyebrow": "Data Engineering 09",
     "title": "Governance",
     "description": "Catalogs, access control, PII and retention.",
     "lessons": [
      {
       "id": "catalogs-and-discovery",
       "title": "Catalogs and Discovery",
       "blurb": "Catalogs and Discovery in practice. The scenes cover the main path first, then failures and limits.",
       "level": "Beginner",
       "minutes": 12,
       "archetype": "pipeline"
      },
      {
       "id": "access-control-for-data",
       "title": "Access Control for Data",
       "blurb": "Access Control for Data, from input to result. Each scene names the part that can fail.",
       "level": "Intermediate",
       "minutes": 9,
       "archetype": "pipeline"
      },
      {
       "id": "pii-handling",
       "title": "PII Handling",
       "blurb": "Use PII handling in a small example, then compare the main trade-off and the checks around it.",
       "level": "Intermediate",
       "minutes": 11,
       "archetype": "pipeline"
      },
      {
       "id": "retention-policies",
       "title": "Retention Policies",
       "blurb": "Retention Policies. One example carries the idea. The quiz checks the details.",
       "level": "Advanced",
       "minutes": 8,
       "archetype": "pipeline"
      }
     ]
    },
    {
     "eyebrow": "Data Engineering 10",
     "title": "Big Data Engines",
     "description": "Spark execution, shuffle, skew and query optimisation.",
     "lessons": [
      {
       "id": "spark-execution-model",
       "title": "Spark Execution Model",
       "blurb": "Work through Spark execution model in one example. The lesson ends with limits and checks.",
       "level": "Beginner",
       "minutes": 10,
       "archetype": "pipeline"
      },
      {
       "id": "shuffle-and-skew",
       "title": "Shuffle and Skew",
       "blurb": "Use shuffle and skew in a small example, then compare the main trade-off and the checks around it.",
       "level": "Intermediate",
       "minutes": 12,
       "archetype": "pipeline"
      },
      {
       "id": "query-optimisation",
       "title": "Query Optimisation",
       "blurb": "Query Optimisation in practice. The scenes cover the main path first, then failures and limits.",
       "level": "Intermediate",
       "minutes": 9,
       "archetype": "pipeline"
      }
     ]
    },
    {
     "eyebrow": "Data Engineering 11",
     "title": "Serving Data",
     "description": "Reverse ETL, feature stores and query caching.",
     "lessons": [
      {
       "id": "reverse-etl",
       "title": "Reverse ETL",
       "blurb": "Work through reverse ETL in one example. The lesson ends with limits and checks.",
       "level": "Beginner",
       "minutes": 8,
       "archetype": "pipeline"
      },
      {
       "id": "data-engineering-feature-stores",
       "title": "Feature Stores",
       "blurb": "Use feature stores in a small example, then compare the main trade-off and the checks around it.",
       "level": "Intermediate",
       "minutes": 10,
       "archetype": "pipeline"
      },
      {
       "id": "caching-query-results",
       "title": "Caching Query Results",
       "blurb": "Caching Query Results. The diagram shows each step, then the failure cases and checks.",
       "level": "Intermediate",
       "minutes": 12,
       "archetype": "pipeline"
      }
     ]
    },
    {
     "eyebrow": "Data Engineering 12",
     "title": "ML Data",
     "description": "Training pipelines, labelling and dataset versioning.",
     "lessons": [
      {
       "id": "training-data-pipelines",
       "title": "Training Data Pipelines",
       "blurb": "Training Data Pipelines. Inputs, decisions, outputs, and failure cases are labelled in the diagram.",
       "level": "Beginner",
       "minutes": 11,
       "archetype": "pipeline"
      },
      {
       "id": "labelling-workflows",
       "title": "Labelling Workflows",
       "blurb": "Labelling Workflows. Follow the flow, test the edge cases, and check the result.",
       "level": "Intermediate",
       "minutes": 8,
       "archetype": "pipeline"
      },
      {
       "id": "dataset-versioning",
       "title": "Dataset Versioning",
       "blurb": "Dataset Versioning in practice. The scenes cover the main path first, then failures and limits.",
       "level": "Intermediate",
       "minutes": 10,
       "archetype": "pipeline"
      }
     ]
    },
    {
     "eyebrow": "Data Engineering 13",
     "title": "Cost and Reliability",
     "description": "Warehouse costs, pipeline SLAs and disaster recovery.",
     "lessons": [
      {
       "id": "warehouse-cost-controls",
       "title": "Warehouse Cost Controls",
       "blurb": "Warehouse Cost Controls. The scenes separate the main path from errors, limits, and recovery steps.",
       "level": "Beginner",
       "minutes": 9,
       "archetype": "pipeline"
      },
      {
       "id": "pipeline-slas",
       "title": "Pipeline SLAs",
       "blurb": "Pipeline SLAs. The scenes separate the main path from errors, limits, and recovery steps.",
       "level": "Intermediate",
       "minutes": 11,
       "archetype": "pipeline"
      },
      {
       "id": "disaster-recovery-for-data",
       "title": "Disaster Recovery for Data",
       "blurb": "Start with disaster recovery for data. The lesson shows the flow and the points where it breaks.",
       "level": "Intermediate",
       "minutes": 8,
       "archetype": "pipeline"
      }
     ]
    }
   ]
  },
  {
   "id": "marketing-and-web-growth",
   "name": "Marketing & Web Growth",
   "description": "Positioning, content, paid acquisition, retention, and experiments.",
   "color": "#ea580c",
   "tile": "cyan",
   "icon": "megaphone",
   "modules": [
    {
     "eyebrow": "Marketing 01",
     "title": "Marketing Foundations",
     "description": "Positioning, audiences, funnels, brand and metrics.",
     "lessons": [
      {
       "id": "positioning-and-messaging",
       "title": "Positioning and Messaging",
       "blurb": "A diagram of positioning and messaging, with inputs, outputs, and common errors labelled.",
       "level": "Beginner",
       "minutes": 8,
       "archetype": "pipeline"
      },
      {
       "id": "audience-research",
       "title": "Audience Research",
       "blurb": "Audience Research. Inputs, decisions, outputs, and failure cases are labelled in the diagram.",
       "level": "Intermediate",
       "minutes": 10,
       "archetype": "pipeline"
      },
      {
       "id": "funnels-and-journeys",
       "title": "Funnels and Journeys",
       "blurb": "Funnels and Journeys in practice. The scenes cover the main path first, then failures and limits.",
       "level": "Intermediate",
       "minutes": 12,
       "archetype": "pipeline"
      },
      {
       "id": "brand-basics",
       "title": "Brand Basics",
       "blurb": "Brand Basics. One example carries the idea. The quiz checks the details.",
       "level": "Advanced",
       "minutes": 9,
       "archetype": "pipeline"
      },
      {
       "id": "marketing-metrics",
       "title": "Marketing Metrics",
       "blurb": "Apply marketing metrics to a concrete case. The final scenes cover checks and trade-offs.",
       "level": "Advanced",
       "minutes": 11,
       "archetype": "pipeline"
      }
     ]
    },
    {
     "eyebrow": "Marketing 02",
     "title": "Content and SEO",
     "description": "Keywords, content planning, on-page SEO and distribution.",
     "lessons": [
      {
       "id": "keyword-research",
       "title": "Keyword Research",
       "blurb": "Start with keyword research. The lesson shows the flow and the points where it breaks.",
       "level": "Beginner",
       "minutes": 11,
       "archetype": "pipeline"
      },
      {
       "id": "content-planning",
       "title": "Content Planning",
       "blurb": "Content Planning. One example carries the idea. The quiz checks the details.",
       "level": "Intermediate",
       "minutes": 8,
       "archetype": "pipeline"
      },
      {
       "id": "on-page-seo",
       "title": "On-Page SEO",
       "blurb": "On-Page SEO. Inputs, decisions, outputs, and failure cases are labelled in the diagram.",
       "level": "Intermediate",
       "minutes": 10,
       "archetype": "pipeline"
      },
      {
       "id": "link-building-basics",
       "title": "Link Building Basics",
       "blurb": "Link Building Basics. Follow the flow, test the edge cases, and check the result.",
       "level": "Advanced",
       "minutes": 12,
       "archetype": "pipeline"
      },
      {
       "id": "content-distribution",
       "title": "Content Distribution",
       "blurb": "A diagram of content distribution, with inputs, outputs, and common errors labelled.",
       "level": "Advanced",
       "minutes": 9,
       "archetype": "pipeline"
      }
     ]
    },
    {
     "eyebrow": "Marketing 03",
     "title": "Paid Acquisition",
     "description": "Search and social ads, landing pages and attribution.",
     "lessons": [
      {
       "id": "search-ads-basics",
       "title": "Search Ads Basics",
       "blurb": "Search Ads Basics. The scenes separate the main path from errors, limits, and recovery steps.",
       "level": "Beginner",
       "minutes": 9,
       "archetype": "pipeline"
      },
      {
       "id": "social-ads-targeting",
       "title": "Social Ads Targeting",
       "blurb": "Social Ads Targeting. The scenes separate the main path from errors, limits, and recovery steps.",
       "level": "Intermediate",
       "minutes": 11,
       "archetype": "pipeline"
      },
      {
       "id": "landing-page-conversion",
       "title": "Landing Page Conversion",
       "blurb": "Apply landing page conversion to a concrete case. The final scenes cover checks and trade-offs.",
       "level": "Intermediate",
       "minutes": 8,
       "archetype": "pipeline"
      },
      {
       "id": "attribution-models",
       "title": "Attribution Models",
       "blurb": "Attribution Models. Inputs, decisions, outputs, and failure cases are labelled in the diagram.",
       "level": "Advanced",
       "minutes": 10,
       "archetype": "pipeline"
      }
     ]
    },
    {
     "eyebrow": "Marketing 04",
     "title": "Lifecycle and Retention",
     "description": "Email, onboarding, churn and loyalty.",
     "lessons": [
      {
       "id": "email-campaigns",
       "title": "Email Campaigns",
       "blurb": "Work through email campaigns in one example. The lesson ends with limits and checks.",
       "level": "Beginner",
       "minutes": 12,
       "archetype": "pipeline"
      },
      {
       "id": "onboarding-journeys",
       "title": "Onboarding Journeys",
       "blurb": "Work through onboarding journeys in one example. The lesson ends with limits and checks.",
       "level": "Intermediate",
       "minutes": 9,
       "archetype": "pipeline"
      },
      {
       "id": "churn-reduction",
       "title": "Churn Reduction",
       "blurb": "Churn Reduction. Follow the flow, test the edge cases, and check the result.",
       "level": "Intermediate",
       "minutes": 11,
       "archetype": "pipeline"
      },
      {
       "id": "loyalty-programmes",
       "title": "Loyalty Programmes",
       "blurb": "Loyalty Programmes in practice. The scenes cover the main path first, then failures and limits.",
       "level": "Advanced",
       "minutes": 8,
       "archetype": "pipeline"
      }
     ]
    },
    {
     "eyebrow": "Marketing 05",
     "title": "Social and Community",
     "description": "Content systems, community, creators and user content.",
     "lessons": [
      {
       "id": "social-content-systems",
       "title": "Social Content Systems",
       "blurb": "Social Content Systems. Follow the flow, test the edge cases, and check the result.",
       "level": "Beginner",
       "minutes": 10,
       "archetype": "pipeline"
      },
      {
       "id": "community-building",
       "title": "Community Building",
       "blurb": "Work through community building in one example. The lesson ends with limits and checks.",
       "level": "Intermediate",
       "minutes": 12,
       "archetype": "pipeline"
      },
      {
       "id": "influencer-partnerships",
       "title": "Influencer Partnerships",
       "blurb": "Influencer Partnerships. Inputs, decisions, outputs, and failure cases are labelled in the diagram.",
       "level": "Intermediate",
       "minutes": 9,
       "archetype": "pipeline"
      },
      {
       "id": "user-generated-content",
       "title": "User-Generated Content",
       "blurb": "User-Generated Content. One example carries the idea. The quiz checks the details.",
       "level": "Advanced",
       "minutes": 11,
       "archetype": "pipeline"
      }
     ]
    },
    {
     "eyebrow": "Marketing 06",
     "title": "Growth Analytics",
     "description": "Experiments, A/B pitfalls, cohorts and growth loops.",
     "lessons": [
      {
       "id": "experiment-design",
       "title": "Experiment Design",
       "blurb": "Experiment Design. One example carries the idea. The quiz checks the details.",
       "level": "Beginner",
       "minutes": 8,
       "archetype": "pipeline"
      },
      {
       "id": "a-b-testing-pitfalls",
       "title": "A/B Testing Pitfalls",
       "blurb": "Start with A/B testing pitfalls. The lesson shows the flow and the points where it breaks.",
       "level": "Intermediate",
       "minutes": 10,
       "archetype": "pipeline"
      },
      {
       "id": "cohort-analysis",
       "title": "Cohort Analysis",
       "blurb": "Start with cohort analysis. The lesson shows the flow and the points where it breaks.",
       "level": "Intermediate",
       "minutes": 12,
       "archetype": "pipeline"
      },
      {
       "id": "growth-loops",
       "title": "Growth Loops",
       "blurb": "Apply growth loops to a concrete case. The final scenes cover checks and trade-offs.",
       "level": "Advanced",
       "minutes": 9,
       "archetype": "pipeline"
      }
     ]
    }
   ]
  },
  {
   "id": "story-concepts",
   "name": "Story Concepts",
   "description": "Story structure, character, conflict, dialogue, world rules, pacing, and endings.",
   "color": "#9333ea",
   "tile": "violet",
   "icon": "book",
   "modules": [
    {
     "eyebrow": "Story Concepts 01",
     "title": "Story Structure",
     "description": "Act structure, turning points, and endings.",
     "lessons": [
      {
       "id": "three-act-structure",
       "title": "Three-Act Structure",
       "blurb": "Three-Act Structure. The scenes separate the main path from errors, limits, and recovery steps.",
       "level": "Beginner",
       "minutes": 8,
       "archetype": "prompt"
      }
     ]
    },
    {
     "eyebrow": "Story Concepts 02",
     "title": "Character",
     "description": "Character goals, choices, and change across scenes.",
     "lessons": [
      {
       "id": "building-a-character-arc",
       "title": "Building a Character Arc",
       "blurb": "Building a Character Arc. The scenes separate the main path from errors, limits, and recovery steps.",
       "level": "Beginner",
       "minutes": 11,
       "archetype": "prompt"
      }
     ]
    },
    {
     "eyebrow": "Story Concepts 03",
     "title": "Conflict",
     "description": "Stakes, obstacles and escalation.",
     "lessons": [
      {
       "id": "stakes-and-obstacles",
       "title": "Stakes and Obstacles",
       "blurb": "Work through stakes and obstacles in one example. The lesson ends with limits and checks.",
       "level": "Beginner",
       "minutes": 9,
       "archetype": "prompt"
      }
     ]
    },
    {
     "eyebrow": "Story Concepts 04",
     "title": "Dialogue",
     "description": "Dialogue that shows character and changes the scene.",
     "lessons": [
      {
       "id": "dialogue-that-moves-scenes",
       "title": "Dialogue That Moves Scenes",
       "blurb": "A diagram of dialogue that moves scenes, with inputs, outputs, and common errors labelled.",
       "level": "Beginner",
       "minutes": 12,
       "archetype": "prompt"
      }
     ]
    },
    {
     "eyebrow": "Story Concepts 05",
     "title": "Worldbuilding",
     "description": "World rules, costs, and consistency checks.",
     "lessons": [
      {
       "id": "rules-of-a-fictional-world",
       "title": "Rules of a Fictional World",
       "blurb": "Start with rules of a fictional world. The lesson shows the flow and the points where it breaks.",
       "level": "Beginner",
       "minutes": 10,
       "archetype": "prompt"
      }
     ]
    },
    {
     "eyebrow": "Story Concepts 06",
     "title": "Pacing",
     "description": "Tension, release and scene rhythm.",
     "lessons": [
      {
       "id": "tension-and-release",
       "title": "Tension and Release",
       "blurb": "Use tension and release in a small example, then compare the main trade-off and the checks around it.",
       "level": "Beginner",
       "minutes": 8,
       "archetype": "prompt"
      }
     ]
    },
    {
     "eyebrow": "Story Concepts 07",
     "title": "Endings",
     "description": "Setups, callbacks, and conclusions that follow from earlier scenes.",
     "lessons": [
      {
       "id": "payoffs-and-callbacks",
       "title": "Payoffs and Callbacks",
       "blurb": "Payoffs and Callbacks. One example carries the idea. The quiz checks the details.",
       "level": "Beginner",
       "minutes": 11,
       "archetype": "prompt"
      }
     ]
    }
   ]
  }
 ]
};
