# c:\Users\KAILAS\Desktop\doomsday\backend\call\gemini_live.py

import os
import json
import asyncio
import logging
import inspect
from typing import Optional, Dict, Callable
from google import genai
from google.genai import types
from dotenv import load_dotenv

# Load environment variables
load_dotenv(os.path.join(os.path.dirname(__file__), "../.env"))

logger = logging.getLogger(__name__)


class GeminiLive:
    def __init__(
        self,
        project_id: str = None,
        location: str = "us-central1",
        model: str = "gemini-2.5-flash",
    ):
        self.project_id = project_id
        self.location = location
        self.model = model

        api_key = os.environ.get("GEMINI_API_KEY")
        if not api_key:
            logger.error("GEMINI_API_KEY not found in environment")

        # Initialize client
        # Note: The reference used vertexai=True with project_id, but here we might be using API Key.
        # If API KEY is present, we often just use it directly.
        # The user's original backend used `GoogleGenerativeAI(geminiApiKey)`.
        # The reference uses `genai.Client(vertexai=True...)`.
        # We will try to use the standard API key client if project_id is missing.

        if project_id:
            self.client = genai.Client(
                vertexai=True, project=project_id, location=location
            )
        else:
            self.client = genai.Client(
                api_key=api_key, http_options={"api_version": "v1alpha"}
            )

        print(f"🚀 GeminiLive initialized with Model: {model}")
        self.tool_mapping = {}

    def register_tool(self, func: Callable):
        self.tool_mapping[func.__name__] = func
        return func

    async def start_session(
        self,
        audio_input_queue: asyncio.Queue,
        audio_output_callback: Callable,
        setup_config: Optional[Dict] = None,
    ):
        """
        Connects to Gemini Live.
        """

        # Build Tool Config
        tools = []
        if self.tool_mapping:
            # We need to construct function declarations for the tools
            # Ideally, we'd inspect the functions, but for now let's assume setup_config provides the declarations
            # OR we rely on the setup_config passed from the frontend to define the schema,
            # and here we just handle execution.
            pass

        config_args = {"response_modalities": [types.Modality.AUDIO]}

        # Merge setup_config
        if setup_config:
            if (
                "tools" in setup_config
                and "function_declarations" in setup_config["tools"]
            ):
                # Map the JSON schema to types.FunctionDeclaration
                fds = []
                for fd in setup_config["tools"]["function_declarations"]:
                    fds.append(
                        types.FunctionDeclaration(
                            name=fd.get("name"),
                            description=fd.get("description"),
                            parameters=fd.get("parameters"),
                        )
                    )
                config_args["tools"] = [types.Tool(function_declarations=fds)]

            if "system_instruction" in setup_config:
                config_args["system_instruction"] = types.Content(
                    parts=[types.Part(text=setup_config["system_instruction"])]
                )

            if "generation_config" in setup_config:
                # Add voice config if present
                pass

        config = types.LiveConnectConfig(**config_args)

        async with self.client.aio.live.connect(
            model=self.model, config=config
        ) as session:

            async def send_audio():
                chunk_count = 0
                try:
                    while True:
                        chunk = await audio_input_queue.get()
                        if chunk is None:
                            break

                        chunk_count += 1
                        if chunk_count % 50 == 0:
                            print(
                                f"🎤 Sending audio chunk {chunk_count} ({len(chunk)} bytes)"
                            )

                        await session.send_realtime_input(
                            audio=types.Blob(
                                data=chunk, mime_type="audio/pcm;rate=16000"
                            )
                        )
                except asyncio.CancelledError:
                    pass
                except Exception as e:
                    logger.error(f"Send audio error: {e}")

            # Queue for events to be sent back to client
            event_queue = asyncio.Queue()

            async def receive_loop():
                recv_count = 0
                try:
                    while True:
                        async for response in session.receive():
                            server_content = response.server_content
                            tool_call = response.tool_call

                            if server_content:
                                if server_content.model_turn:
                                    for part in server_content.model_turn.parts:
                                        if part.inline_data:
                                            recv_count += 1
                                            if recv_count % 10 == 0:
                                                print(
                                                    f"🔊 Received audio chunk {recv_count}"
                                                )

                                            # Audio
                                            if inspect.iscoroutinefunction(
                                                audio_output_callback
                                            ):
                                                await audio_output_callback(
                                                    part.inline_data.data
                                                )
                                            else:
                                                audio_output_callback(
                                                    part.inline_data.data
                                                )

                                if server_content.turn_complete:
                                    await event_queue.put({"type": "turn_complete"})

                            if tool_call:
                                function_responses = []
                                for fc in tool_call.function_calls:
                                    func_name = fc.name
                                    args = fc.args or {}
                                    print(f"🛠️ Tool Call: {func_name}({args})")

                                    if func_name in self.tool_mapping:
                                        tool_func = self.tool_mapping[func_name]
                                        try:
                                            if inspect.iscoroutinefunction(tool_func):
                                                result = await tool_func(**args)
                                            else:
                                                result = tool_func(**args)
                                        except Exception as e:
                                            result = {"error": str(e)}

                                        print(f"  -> Result: {result}")
                                        function_responses.append(
                                            types.FunctionResponse(
                                                name=func_name,
                                                id=fc.id,
                                                response={"result": result},
                                            )
                                        )
                                    else:
                                        print(f"  -> Unknown tool: {func_name}")
                                        function_responses.append(
                                            types.FunctionResponse(
                                                name=func_name,
                                                id=fc.id,
                                                response={"error": "Tool not found"},
                                            )
                                        )

                                if function_responses:
                                    await session.send_tool_response(
                                        function_responses=function_responses
                                    )

                except Exception as e:
                    logger.error(f"Receive loop error: {e}")
                    await event_queue.put({"type": "error", "message": str(e)})

            send_task = asyncio.create_task(send_audio())
            receive_task = asyncio.create_task(receive_loop())

            try:
                while True:
                    event = await event_queue.get()
                    yield event
            finally:
                send_task.cancel()
                receive_task.cancel()
