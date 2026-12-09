import asyncio
import os
from typing import Awaitable, Callable

import httpx

EmitFn = Callable[[str, dict], Awaitable[None]]


def has_llm_key() -> bool:
    return bool(os.getenv("OPENAI_API_KEY") or os.getenv("GEMINI_API_KEY"))


def get_execution_mode() -> str:
    if os.getenv("OPENAI_API_KEY"):
        return "Live (OpenAI)"
    if os.getenv("GEMINI_API_KEY"):
        return "Live (Gemini)"
    return "Demo Mode"


async def _call_llm(system_prompt: str, user_prompt: str) -> str:
    """Calls OpenAI or Gemini REST API using httpx."""
    openai_key = os.getenv("OPENAI_API_KEY")
    gemini_key = os.getenv("GEMINI_API_KEY")

    async with httpx.AsyncClient(timeout=60.0) as client:
        if openai_key:
            model = os.getenv("OPENAI_MODEL", "gpt-4o-mini")
            resp = await client.post(
                "https://api.openai.com/v1/chat/completions",
                headers={"Authorization": f"Bearer {openai_key}"},
                json={
                    "model": model,
                    "messages": [
                        {"role": "system", "content": system_prompt},
                        {"role": "user", "content": user_prompt},
                    ],
                    "temperature": 0.5,
                },
            )
            resp.raise_for_status()
            return resp.json()["choices"][0]["message"]["content"]

        if gemini_key:
            model = os.getenv("GEMINI_MODEL", "gemini-2.5-flash")
            resp = await client.post(
                f"https://generativelanguage.googleapis.com/v1beta/models/{model}:generateContent",
                params={"key": gemini_key},
                json={
                    "systemInstruction": {"parts": [{"text": system_prompt}]},
                    "contents": [{"parts": [{"text": user_prompt}]}],
                },
            )
            resp.raise_for_status()
            return resp.json()["candidates"][0]["content"]["parts"][0]["text"]

    raise RuntimeError("No LLM API key configured.")


async def _run_demo_pipeline(topic: str, emit: EmitFn) -> str:
    """Simulates the 3-agent pipeline when no LLM API key is configured."""
    await emit(
        "agent_update",
        {
            "agent_id": "researcher",
            "status": "running",
            "message": f"Gathering key facts and recent developments on '{topic}'...",
        },
    )
    await asyncio.sleep(1.2)
    await emit(
        "agent_update",
        {
            "agent_id": "researcher",
            "status": "completed",
            "message": "Collected background context, trends, and primary themes.",
        },
    )

    await emit(
        "agent_update",
        {
            "agent_id": "analyst",
            "status": "running",
            "message": "Evaluating opportunities, challenges, and real-world impact...",
        },
    )
    await asyncio.sleep(1.2)
    await emit(
        "agent_update",
        {
            "agent_id": "analyst",
            "status": "completed",
            "message": "Synthesized key takeaways and strategic insights.",
        },
    )

    await emit(
        "agent_update",
        {
            "agent_id": "writer",
            "status": "running",
            "message": "Drafting formatted Markdown research report...",
        },
    )
    await asyncio.sleep(1.0)
    await emit(
        "agent_update",
        {
            "agent_id": "writer",
            "status": "completed",
            "message": "Final report is ready.",
        },
    )

    return f"""# Research Report: {topic}

> **Note:** Generated in **Demo Mode** (no `OPENAI_API_KEY` or `GEMINI_API_KEY` found in `backend/.env`). Add an API key to run live AI agents.

## 1. Executive Summary
**{topic}** is rapidly reshaping modern workflows by combining automation, structured reasoning, and scalable tooling. Teams adopting these practices see faster iteration cycles, better decision quality, and clearer operational visibility.

## 2. Key Findings
- **Core Drivers:** Increasing demand for real-time insights, modular architectures, and human-in-the-loop oversight.
- **Technical Foundation:** Decoupled backends (FastAPI + Server-Sent Events) paired with responsive React frontends enable transparent, observable AI execution.
- **Adoption Pattern:** Teams start with focused, high-value use cases before expanding to multi-step autonomous workflows.

## 3. Opportunities & Challenges
| Dimension | Opportunity | Challenge |
| :--- | :--- | :--- |
| **Productivity** | Automates repetitive research & synthesis | Requires clear prompt & task boundaries |
| **Observability** | Live SSE progress builds user trust | Streaming state needs careful error handling |
| **Deployment** | Cloud platforms like Render simplify hosting | API keys & CORS must be configured securely |

## 4. Conclusion & Next Steps
1. Add `OPENAI_API_KEY` or `GEMINI_API_KEY` in `backend/.env` to enable live AI agent calls.
2. Test the workflow locally with different research topics.
3. Push to GitHub and deploy the backend and frontend on Render.
"""


async def run_research_pipeline(topic: str, emit: EmitFn) -> str:
    """Runs the 3-agent research workflow (Researcher -> Analyst -> Writer)."""
    if not has_llm_key():
        return await _run_demo_pipeline(topic, emit)

    # Agent 1: Senior Researcher
    await emit(
        "agent_update",
        {
            "agent_id": "researcher",
            "status": "running",
            "message": f"Researching '{topic}'...",
        },
    )
    research_notes = await _call_llm(
        system_prompt=(
            "You are a Senior Research Specialist. Gather accurate, concise facts, "
            "key concepts, current trends, and real-world applications."
        ),
        user_prompt=f"Research the following topic in detail: {topic}",
    )
    await emit(
        "agent_update",
        {
            "agent_id": "researcher",
            "status": "completed",
            "message": "Research notes gathered.",
        },
    )

    # Agent 2: Strategic Data Analyst
    await emit(
        "agent_update",
        {
            "agent_id": "analyst",
            "status": "running",
            "message": "Analyzing findings and trade-offs...",
        },
    )
    analysis = await _call_llm(
        system_prompt=(
            "You are a Strategic Data Analyst. Given research notes, extract the most "
            "important insights, opportunities, challenges, and future outlook."
        ),
        user_prompt=(
            f"Topic: {topic}\n\nResearch Notes:\n{research_notes}\n\n"
            "Provide a structured analytical breakdown."
        ),
    )
    await emit(
        "agent_update",
        {
            "agent_id": "analyst",
            "status": "completed",
            "message": "Analysis complete.",
        },
    )

    # Agent 3: Technical Report Writer
    await emit(
        "agent_update",
        {
            "agent_id": "writer",
            "status": "running",
            "message": "Writing final Markdown report...",
        },
    )
    report = await _call_llm(
        system_prompt=(
            "You are a Technical Report Writer. Produce a clean, well-structured "
            "Markdown report with: Title, Executive Summary, Key Findings, "
            "Opportunities & Challenges, and Conclusion."
        ),
        user_prompt=(
            f"Topic: {topic}\n\nResearch Notes:\n{research_notes}\n\n"
            f"Analysis:\n{analysis}\n\nWrite the final Markdown report."
        ),
    )
    await emit(
        "agent_update",
        {
            "agent_id": "writer",
            "status": "completed",
            "message": "Final report drafted.",
        },
    )

    return report
