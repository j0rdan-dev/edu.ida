"""Offline authoring tool: synthesize the plan once; ship local MP3s to browsers.

Requires Python 3.9+ and edge-tts (https://github.com/rany2/edge-tts).
Only the public quiz prompts are sent to the voice provider. Existing recordings
are reused; a failed synthesis never replaces an existing complete recording.
"""
import asyncio
import json
from pathlib import Path
import sys

import edge_tts

ROOT = Path(__file__).resolve().parent.parent
OUTPUT = (ROOT / "public/audio/grade1").resolve()


async def main():
    plan = json.loads(Path(sys.argv[1]).read_text(encoding="utf-8"))
    records = plan["recordings"]
    if "--sample" in sys.argv:
        records = records[:1]
    OUTPUT.mkdir(parents=True, exist_ok=True)
    semaphore = asyncio.Semaphore(4)
    completed = 0

    async def record(entry):
        nonlocal completed
        target = (ROOT / "public" / entry["file"]).resolve()
        if target.parent != OUTPUT or target.suffix != ".mp3":
            raise ValueError("Audio target must stay inside public/audio/grade1")
        if target.exists() and target.stat().st_size > 1000:
            completed += 1
            return
        async with semaphore:
            partial = target.with_suffix(".mp3.part")
            for attempt in range(4):
                try:
                    await edge_tts.Communicate(
                        entry["text"], plan["voice"], rate=plan["rate"],
                        connect_timeout=20, receive_timeout=30,
                    ).save(str(partial))
                    if partial.stat().st_size < 1000:
                        raise ValueError("Recording is empty")
                    partial.replace(target)
                    completed += 1
                    if completed % 25 == 0 or completed == len(records):
                        print(f"Recorded {completed}/{len(records)}", flush=True)
                    return
                except Exception:
                    partial.unlink(missing_ok=True)
                    if attempt == 3:
                        raise
                    await asyncio.sleep(2 ** attempt)

    await asyncio.gather(*(record(entry) for entry in records))
    print(f"Ready: {len(records)} Macedonian recordings", flush=True)


if __name__ == "__main__":
    asyncio.run(main())
