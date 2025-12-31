import { Audio } from "expo-av";
import { useState } from "react";

export function useVoiceInput() {
  const [recording, setRecording] = useState<Audio.Recording | null>(null);
  const [isRecording, setIsRecording] = useState(false);

  const startRecording = async () => {
    try {
      const { status } = await Audio.requestPermissionsAsync();
      if (status !== "granted") {
        alert("Microphone permission is required");
        return;
      }

      await Audio.setAudioModeAsync({
        allowsRecordingIOS: true,
        playsInSilentModeIOS: true,
      });

      const rec = new Audio.Recording();
      await rec.prepareToRecordAsync(
        Audio.RecordingOptionsPresets.HIGH_QUALITY
      );
      await rec.startAsync();

      setRecording(rec);
      setIsRecording(true);
      console.log("🎙️ Recording started");
    } catch (err) {
      console.warn("Start recording error", err);
    }
  };

  const stopRecording = async () => {
    try {
      if (!recording) return;

      await recording.stopAndUnloadAsync();
      const uri = recording.getURI();

      setRecording(null);
      setIsRecording(false);

      console.log("🎧 Recording saved at:", uri);
      return uri;
    } catch (err) {
      console.warn("Stop recording error", err);
    }
  };

  return {
    isRecording,
    startRecording,
    stopRecording,
  };
}
