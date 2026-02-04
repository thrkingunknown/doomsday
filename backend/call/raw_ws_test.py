import asyncio
import os
import websockets
import json
import socket
from dotenv import load_dotenv

# Force IPv4
old_getaddrinfo = socket.getaddrinfo


def new_getaddrinfo(*args, **kwargs):
    responses = old_getaddrinfo(*args, **kwargs)
    return [response for response in responses if response[0] == socket.AF_INET]


socket.getaddrinfo = new_getaddrinfo

load_dotenv(os.path.join(os.path.dirname(__file__), "../.env"))
api_key = os.environ.get("GEMINI_API_KEY")


async def test_raw_ws():
    # Construct URL
    # v1alpha is what I've seen in docs for live
    host = "generativelanguage.googleapis.com"
    path = (
        "/ws/google.ai.generativelanguage.v1alpha.GenerativeService/BidiGenerateContent"
    )
    uri = f"wss://{host}{path}?key={api_key}"

    print(f"Connecting to: {uri.split('?')[0]}?key=HIDDEN")

    try:
        # Add headers if needed, but usually just key in query param
        async with websockets.connect(uri) as ws:
            print("Connected!")

            # Send initial setup message
            setup_msg = {
                "setup": {
                    "model": "models/gemini-2.0-flash-exp",
                    "generation_config": {"response_modalities": ["AUDIO"]},
                }
            }
            await ws.send(json.dumps(setup_msg))
            print("Sent setup message")

            response = await ws.recv()
            print(f"Received: {response}")

    except Exception as e:
        print(f"Raw WS Error: {e}")


if __name__ == "__main__":
    asyncio.run(test_raw_ws())
