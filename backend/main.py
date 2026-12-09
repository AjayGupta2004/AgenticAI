import asyncio
import json
import os
import uuid
from typing import Dict

from dotenv import load_dotenv
from fastapi import FastAPI, HTTPException
from fastapi.middleware.cors import CORSMiddleware
from fastapi.responses import StreamingResponse
from pydantic import BaseModel, Field

from agent_runner import get_execution_mode, run_research_pipeline

load_dotenv()

app = FastAPI(
    title="AI Research Assistant API",
    description="FastAPI + Multi-Agent AI backend with SSE progress streaming.",
    version="1.0.0",
)

raw_origins = os.getenv(
    "ALLOWED_ORIGINS", "http://localhost:5173,http://127.0.0.1:5173"
)
allowed_origins = [o.strip() for o in raw_origins.split(",") if o.strip()]

app.add_middleware(
    CORSMiddleware,
    allow_origins=allowed_origins,
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)


class ResearchRequest(BaseModel):
    topic: str = Field(..., min_length=2, max_length=500)


class JobState:
    def __init__(self) -> None:
        self.queue: asyncio.Queue = asyncio.Queue()
        self.done: bool = False


jobs: Dict[str, JobState] = {}


def _format_sse(event: str, data: dict) -> str:
    return f"event: {event}\ndata: {json.dumps(data)}\n\n"


async def _execute_job(job_id: str, topic: str) -> None:
    job = jobs[job_id]

    async def emit(event: str, payload: dict) -> None:
        await job.queue.put((event, payload))

    try:
        report = await run_research_pipeline(topic, emit)
        await emit("completed", {"report": report})
    except Exception as exc:
        await emit("error_event", {"message": str(exc)})
    finally:
        job.done = True
        await job.queue.put(None)


@app.get("/health")
async def health_check() -> dict:
    return {"status": "ok", "mode": get_execution_mode()}


@app.post("/api/research")
async def start_research(req: ResearchRequest) -> dict:
    topic = req.topic.strip()
    if not topic:
        raise HTTPException(status_code=400, detail="Topic cannot be empty.")

    job_id = str(uuid.uuid4())
    jobs[job_id] = JobState()
    asyncio.create_task(_execute_job(job_id, topic))

    return {
        "job_id": job_id,
        "topic": topic,
        "mode": get_execution_mode(),
    }


@app.get("/api/research/{job_id}/stream")
async def stream_research(job_id: str) -> StreamingResponse:
    if job_id not in jobs:
        raise HTTPException(status_code=404, detail="Research job not found.")

    job = jobs[job_id]

    async def event_generator():
        try:
            while True:
                item = await job.queue.get()
                if item is None:
                    break
                event, payload = item
                yield _format_sse(event, payload)
        finally:
            if job.done:
                jobs.pop(job_id, None)

    return StreamingResponse(
        event_generator(),
        media_type="text/event-stream",
        headers={
            "Cache-Control": "no-cache",
            "Connection": "keep-alive",
        },
    )
