export class AudioStreamer {
  constructor(context, onAudioData) {
    this.context = context;
    this.audioContext = null;
    this.audioWorklet = null;
    this.mediaStream = null;
    this.isStreaming = false;
    this.sampleRate = 16000; // Gemini requires 16kHz
    this.onAudioData = onAudioData; // Callback to send data
  }

  async start() {
    try {
      this.mediaStream = await navigator.mediaDevices.getUserMedia({
        audio: {
          sampleRate: this.sampleRate,
          echoCancellation: true,
          noiseSuppression: true,
          autoGainControl: true,
        },
      });

      this.audioContext = new (
        window.AudioContext || window.webkitAudioContext
      )({
        sampleRate: this.sampleRate,
      });

      await this.audioContext.audioWorklet.addModule(
        "/audio-processors/capture.worklet.js",
      );

      this.audioWorklet = new AudioWorkletNode(
        this.audioContext,
        "audio-capture-processor",
      );

      this.audioWorklet.port.onmessage = (event) => {
        if (!this.isStreaming) return;
        if (event.data.type === "audio") {
          const pcmData = this.convertToPCM16(event.data.data);
          this.onAudioData(pcmData);
        }
      };

      this.source = this.audioContext.createMediaStreamSource(this.mediaStream);
      this.source.connect(this.audioWorklet);
      this.isStreaming = true;
    } catch (error) {
      console.error("AudioStreamer start error:", error);
      throw error;
    }
  }

  stop() {
    this.isStreaming = false;
    if (this.audioWorklet) {
      this.audioWorklet.disconnect();
      this.audioWorklet.port.close();
      this.audioWorklet = null;
    }
    if (this.audioContext) {
      this.audioContext.close();
      this.audioContext = null;
    }
    if (this.mediaStream) {
      this.mediaStream.getTracks().forEach((track) => track.stop());
      this.mediaStream = null;
    }
  }

  convertToPCM16(float32Array) {
    const int16Array = new Int16Array(float32Array.length);
    for (let i = 0; i < float32Array.length; i++) {
      const sample = Math.max(-1, Math.min(1, float32Array[i]));
      int16Array[i] = sample * 0x7fff;
    }
    return int16Array.buffer;
  }
}

export class AudioPlayer {
  constructor() {
    this.audioContext = null;
    this.workletNode = null;
    this.isInitialized = false;
    this.initPromise = null;
    this.sampleRate = 24000; // Gemini response rate
    this.queue = [];
  }

  async init() {
    if (this.isInitialized) return;

    if (!this.initPromise) {
      this.initPromise = (async () => {
        try {
          this.audioContext = new (
            window.AudioContext || window.webkitAudioContext
          )({
            sampleRate: this.sampleRate,
          });

          await this.audioContext.audioWorklet.addModule(
            "/audio-processors/playback.worklet.js",
          );

          this.workletNode = new AudioWorkletNode(
            this.audioContext,
            "pcm-processor",
          );
          this.workletNode.connect(this.audioContext.destination);
          this.isInitialized = true;
        } catch (error) {
          console.error("AudioPlayer init failed:", error);
          this.initPromise = null; // Allow retry
          throw error;
        }
      })();
    }

    await this.initPromise;
  }

  async play(base64Audio) {
    await this.init();
    if (this.audioContext.state === "suspended")
      await this.audioContext.resume();

    const binaryString = atob(base64Audio);
    const bytes = new Uint8Array(binaryString.length);
    for (let i = 0; i < binaryString.length; i++) {
      bytes[i] = binaryString.charCodeAt(i);
    }

    const inputArray = new Int16Array(bytes.buffer);
    const float32Data = new Float32Array(inputArray.length);
    for (let i = 0; i < inputArray.length; i++) {
      float32Data[i] = inputArray[i] / 32768;
    }

    this.workletNode.port.postMessage(float32Data);
  }

  interrupt() {
    if (this.workletNode) {
      this.workletNode.port.postMessage("interrupt");
    }
  }

  stop() {
    if (this.audioContext) {
      this.audioContext.close();
      this.audioContext = null;
    }
    this.isInitialized = false;
  }
}
