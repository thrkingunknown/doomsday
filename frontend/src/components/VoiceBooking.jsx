import React, { useState, useRef, useEffect } from "react";
import { Mic, MicOff, Phone, PhoneOff, Loader2 } from "lucide-react";
import { AudioStreamer, AudioPlayer } from "../utils/audioUtils";

// This component handles the Voice AI booking interface
export default function VoiceBooking() {
  const [isConnected, setIsConnected] = useState(false);
  const [isSpeaking, setIsSpeaking] = useState(false);
  const [error, setError] = useState(null);

  const websocketRef = useRef(null);
  const audioStreamerRef = useRef(null);
  const audioPlayerRef = useRef(null);

  // Initialize Audio Player once
  useEffect(() => {
    audioPlayerRef.current = new AudioPlayer();
    return () => {
      stopCall();
    };
  }, []);

  const startCall = async () => {
    try {
      setError(null);
      setIsConnected(true);

      // Initialize WebSocket
      const ws = new WebSocket(import.meta.env.VITE_WEBSOCKET_URL);
      websocketRef.current = ws;

      ws.onopen = async () => {
        console.log("WebSocket Connected");

        // Start Audio Streaming
        // We pass a callback to send PCM data to the WebSocket
        audioStreamerRef.current = new AudioStreamer(null, (pcmData) => {
          if (ws.readyState === WebSocket.OPEN) {
            // Convert ArrayBuffer to base64
            const bytes = new Uint8Array(pcmData);
            let binary = "";
            const len = bytes.byteLength;
            for (let i = 0; i < len; i++) {
              binary += String.fromCharCode(bytes[i]);
            }
            const b64 = window.btoa(binary);

            ws.send(JSON.stringify({ audio: b64 }));
          }
        });

        await audioStreamerRef.current.start();
        setIsSpeaking(true);
      };

      ws.onmessage = async (event) => {
        try {
          const message = JSON.parse(event.data);

          if (message.audio) {
            // Play received audio
            await audioPlayerRef.current.play(message.audio);
          } else if (message.text) {
            console.log("AI Text:", message.text);
          }
        } catch (e) {
          console.error("Error parsing WS message:", e);
        }
      };

      ws.onclose = () => {
        console.log("WebSocket Disconnected");
        stopCall();
      };

      ws.onerror = (e) => {
        console.error("WebSocket Error:", e);
        setError("Connection failed. attempting to reconnect...");
        stopCall();
      };
    } catch (err) {
      console.error("Failed to start call:", err);
      setError("Could not access microphone or server.");
      stopCall();
    }
  };

  const stopCall = () => {
    setIsConnected(false);
    setIsSpeaking(false);

    // Stop Audio Streamer (Mic)
    if (audioStreamerRef.current) {
      audioStreamerRef.current.stop();
      audioStreamerRef.current = null;
    }

    // Stop and Clear Audio Player (Speaker)
    if (audioPlayerRef.current) {
      audioPlayerRef.current.interrupt();
    }

    // Close WebSocket
    if (websocketRef.current) {
      websocketRef.current.close();
      websocketRef.current = null;
    }
  };

  return (
    <div className="bg-white p-6 rounded-xl shadow-lg border border-indigo-100 flex flex-col items-center justify-center space-y-4 max-w-sm mx-auto">
      <div className="text-center">
        <h3 className="text-xl font-bold text-gray-800">Voice Receptionist</h3>
        <p className="text-sm text-gray-500">Book appointments via voice</p>
      </div>

      <div
        className={`relative p-8 rounded-full transition-all duration-500 ${isConnected ? "bg-indigo-100 animate-pulse" : "bg-gray-100"}`}
      >
        {isConnected ? (
          <Phone className="w-12 h-12 text-indigo-600" />
        ) : (
          <Mic className="w-12 h-12 text-gray-600" />
        )}
      </div>

      {error && (
        <div className="text-red-500 text-xs px-4 text-center">{error}</div>
      )}

      <button
        onClick={isConnected ? stopCall : startCall}
        className={`w-full py-3 px-6 rounded-lg font-semibold text-white transition-colors flex items-center justify-center gap-2
          ${
            isConnected
              ? "bg-red-500 hover:bg-red-600"
              : "bg-indigo-600 hover:bg-indigo-700"
          }`}
      >
        {isConnected ? (
          <>
            <PhoneOff className="w-5 h-5" />
            End Call
          </>
        ) : (
          <>
            <Phone className="w-5 h-5" />
            Talk to AI
          </>
        )}
      </button>

      {isConnected && (
        <p className="text-xs text-indigo-600 animate-pulse">
          Listening & Speaking...
        </p>
      )}
    </div>
  );
}
