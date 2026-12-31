import { sounds as library } from '@/data/sounds';
import { useSoundStore } from '@/stores/sound';
import { useSettingsStore } from '@/stores/settings';

const sources = new Map(library.categories.flatMap(category => category.sounds.map(sound => [sound.id, sound.src] as const)));
const players = new Map<string, HTMLAudioElement>();
let unlocked = false;

function player(id: string) {
  let audio = players.get(id);
  if (!audio) {
    const source = sources.get(id);
    audio = new Audio(source?.endsWith('.mp3') ? source.replace('/sounds/', '/sounds-mobile/') : source);
    audio.loop = true;
    audio.preload = 'none';
    audio.addEventListener('error', () => window.dispatchEvent(new CustomEvent('sleep-audio-error')));
    players.set(id, audio);
  }
  return audio;
}

export function startMobileAudio(ids: string[]) {
  unlocked = true;
  for (const id of ids) {
    const audio = player(id);
    audio.volume = Math.min(1, Math.max(0, useSoundStore.getState().sounds[id].volume * useSettingsStore.getState().globalVolume));
    audio.play().catch(() => window.dispatchEvent(new CustomEvent('sleep-audio-error')));
  }
}

export function syncMobileAudio(fade: number) {
  const sound = useSoundStore.getState();
  const volume = useSettingsStore.getState().globalVolume;
  for (const [id, audio] of players) {
    const selected = sound.sounds[id]?.isSelected;
    if (!selected || !sound.isPlaying) {
      audio.pause();
      continue;
    }
    audio.volume = Math.min(1, Math.max(0, sound.sounds[id].volume * volume * fade));
    if (unlocked && audio.paused) audio.play().catch(() => window.dispatchEvent(new CustomEvent('sleep-audio-error')));
  }
}

export function stopMobileAudio() {
  for (const audio of players.values()) audio.pause();
}

