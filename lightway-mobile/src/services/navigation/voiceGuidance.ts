import * as Speech from 'expo-speech';
import { Platform } from 'react-native';

let enabled = true;

export function isVoiceEnabled(): boolean {
  return enabled;
}

export function setVoiceEnabled(value: boolean): void {
  enabled = value;
  if (!value) stopVoice();
}

export function stopVoice(): void {
  try {
    Speech.stop();
  } catch {
    // no-op
  }
}

export function speakInstruction(text: string): void {
  if (!enabled || !text.trim()) return;
  try {
    // stop any previous instruction to keep the latest relevant one.
    Speech.stop();
    Speech.speak(text, {
      language: 'fr-FR',
      rate: Platform.OS === 'ios' ? 0.5 : 0.95,
      pitch: 1.0,
    });
  } catch {
    // La voix est une aide : l'échec ne doit pas bloquer la navigation.
  }
}
