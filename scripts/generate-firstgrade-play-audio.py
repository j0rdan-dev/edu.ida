"""Author local playroom narration using the existing edge-tts authoring environment."""
import asyncio
import json
from pathlib import Path
import sys
import edge_tts

ROOT = Path(__file__).resolve().parent.parent
OUTPUT = ROOT / 'public/audio/firstgrade-play'

async def main():
    plan = json.loads(Path(sys.argv[1]).read_text(encoding='utf-8'))
    OUTPUT.mkdir(parents=True, exist_ok=True)
    semaphore = asyncio.Semaphore(3)
    async def record(entry):
        target = (ROOT / 'public' / entry['file']).resolve()
        if target.parent != OUTPUT.resolve() or target.suffix != '.mp3':
            raise ValueError('Playroom narration must stay in public/audio/firstgrade-play')
        if target.exists() and target.stat().st_size > 1000 and '--force' not in sys.argv:
            return
        async with semaphore:
            partial = target.with_suffix('.mp3.part')
            for attempt in range(3):
                try:
                    await edge_tts.Communicate(entry['text'], plan['voice'], rate=plan['rate'], connect_timeout=15, receive_timeout=25).save(str(partial))
                    if partial.stat().st_size < 1000:
                        raise ValueError('Empty recording')
                    partial.replace(target)
                    print(target.name, flush=True)
                    return
                except Exception:
                    partial.unlink(missing_ok=True)
                    if attempt == 2:
                        raise
                    await asyncio.sleep(2 ** attempt)
    await asyncio.gather(*(record(entry) for entry in plan['recordings']))
    print(f"Ready: {len(plan['recordings'])} recordings", flush=True)

if __name__ == '__main__':
    asyncio.run(main())
