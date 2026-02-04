import os
import asyncio
import logging
from dotenv import load_dotenv
import net_utils

net_utils.force_ipv4()
from google import genai
from google.genai import types

load_dotenv(os.path.join(os.path.dirname(__file__), "../.env"))
api_key = os.environ.get("GEMINI_API_KEY")

logging.basicConfig(level=logging.INFO)


async def try_connect(model_name, api_version=None):
    print(f"\n--- Testing {model_name} (version={api_version}) ---")
    try:
        if api_version:
            client = genai.Client(
                api_key=api_key, http_options={"api_version": api_version}
            )
        else:
            client = genai.Client(api_key=api_key)

        config = types.LiveConnectConfig(response_modalities=[types.Modality.AUDIO])

        # Wrapped in wait_for to catch hanging timeouts faster if needed,
        # though the library has its own timeout usually.
        async with client.aio.live.connect(model=model_name, config=config) as session:
            print(f"SUCCESS: Connected to {model_name}")
            return True
    except Exception as e:
        print(f"FAILED: {e}")
        return False


async def main():
    # Collect all flash models
    candidates = []
    try:
        from google import genai

        client = genai.Client(api_key=api_key)
        for m in client.models.list():
            if (
                "gemini" in m.name
                and "vision" not in m.name
                and "embedding" not in m.name
            ):
                # Strip 'models/' prefix if present for testing
                candidates.append(m.name.replace("models/", ""))
    except Exception as e:
        print(f"Listing failed: {e}")

    # Prioritize 2.0+
    candidates = [c for c in candidates if "2.0" in c or "2.5" in c or "exp" in c]

    print(f"Testing candidates: {candidates}")

    versions = ["v1alpha"]

    for m in candidates:
        for v in versions:
            success = await try_connect(m, v)
            if success:
                print(f"\n!!! FOUND WORKING CONFIGURATION: Model={m}, Version={v} !!!")
                return


if __name__ == "__main__":
    asyncio.run(main())
