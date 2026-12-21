import { useCallback, useEffect, useRef, useState } from "react";
import "./SoundController.css";
import { useSlotsStore } from "../../Store/slotsStore";

type SoundName = "start" | "spin" | "stop" | "win" | "lose";

const soundSources: Record<SoundName, string> = {
  start: "/audio/start.wav",
  spin: "/audio/spin.wav",
  stop: "/audio/stop.wav",
  win: "/audio/win.wav",
  lose: "/audio/lose.wav",
};

export function SoundController() {
  const isSpinning = useSlotsStore((state) => state.isReelsSpinning);
  const result = useSlotsStore((state) => state.result?.type ?? null);
  const isMuted = useSlotsStore((state) => state.isMuted);
  const toggleMuteAction = useSlotsStore((state) => state.toggleMute);
  const [isPlaybackBlocked, setIsPlaybackBlocked] = useState(false);
  const startAudio = useRef<HTMLAudioElement>(null);
  const spinAudio = useRef<HTMLAudioElement>(null);
  const stopAudio = useRef<HTMLAudioElement>(null);
  const winAudio = useRef<HTMLAudioElement>(null);
  const loseAudio = useRef<HTMLAudioElement>(null);
  const wasSpinning = useRef(false);
  const previousResult = useRef<typeof result>(null);

  const reportPlaybackError = useCallback((error: unknown) => {
    if (error instanceof DOMException && error.name === "NotAllowedError") {
      setIsPlaybackBlocked(true);
      return;
    }

    console.error("Unable to play game sound.", error);
  }, []);

  const play = useCallback(
    (audio: HTMLAudioElement | null) => {
      if (!audio) {
        return;
      }

      audio.currentTime = 0;
      void audio.play().catch(reportPlaybackError);
    },
    [reportPlaybackError],
  );

  useEffect(() => {
    const sounds = [
      startAudio.current,
      spinAudio.current,
      stopAudio.current,
      winAudio.current,
      loseAudio.current,
    ];

    if (isMuted) {
      sounds.forEach(pauseAudio);
      wasSpinning.current = isSpinning;
      return;
    }

    if (isSpinning) {
      if (!wasSpinning.current) {
        play(startAudio.current);
      }
      play(spinAudio.current);
    } else if (wasSpinning.current) {
      pauseAudio(spinAudio.current);
      play(stopAudio.current);
    }

    wasSpinning.current = isSpinning;
  }, [isMuted, isSpinning, play]);

  useEffect(() => {
    if (isMuted || !result || previousResult.current === result) {
      previousResult.current = result;
      return;
    }

    play(result === "win" ? winAudio.current : loseAudio.current);
    previousResult.current = result;
  }, [isMuted, play, result]);

  useEffect(
    () => () => {
      [
        startAudio.current,
        spinAudio.current,
        stopAudio.current,
        winAudio.current,
        loseAudio.current,
      ].forEach(pauseAudio);
    },
    [],
  );

  function toggleMute() {
    setIsPlaybackBlocked(false);
    toggleMuteAction();
  }

  return (
    <div className="sound-controller">
      <button
        className="sound-controller__toggle"
        type="button"
        aria-label={isMuted ? "Unmute sound" : "Mute sound"}
        aria-pressed={isMuted}
        title={
          isPlaybackBlocked
            ? "Sound playback was blocked by the browser"
            : isMuted
              ? "Unmute sound"
              : "Mute sound"
        }
        onClick={toggleMute}
      >
        <svg viewBox="0 0 24 24" aria-hidden="true">
          <path d="M4 9v6h4l5 4V5L8 9H4Z" />
          {isMuted ? (
            <path d="m16 9 5 6m0-6-5 6" />
          ) : (
            <>
              <path d="M16 9a4 4 0 0 1 0 6" />
              <path d="M18 6a8 8 0 0 1 0 12" />
            </>
          )}
        </svg>
      </button>
      {(
        [
          ["start", startAudio],
          ["spin", spinAudio],
          ["stop", stopAudio],
          ["win", winAudio],
          ["lose", loseAudio],
        ] as const
      ).map(([name, audioRef]) => (
        <audio
          key={name}
          ref={audioRef}
          src={soundSources[name]}
          loop={name === "spin"}
          preload="auto"
        />
      ))}
    </div>
  );
}

function pauseAudio(audio: HTMLAudioElement | null) {
  if (!audio) {
    return;
  }

  audio.pause();
  audio.currentTime = 0;
}
