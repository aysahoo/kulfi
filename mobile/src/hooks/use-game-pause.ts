import { router, usePreventRemove } from 'expo-router';
import { useState } from 'react';

export function useGamePause(active: boolean, onLeave?: () => void) {
  const [paused, setPaused] = useState(false);
  const [leaving, setLeaving] = useState(false);
  const disablePrevention = usePreventRemove(active && !leaving, () => setPaused(true));

  function leave() {
    onLeave?.();
    setLeaving(true);
    disablePrevention();
    if (router.canGoBack()) router.back();
    else router.replace('/');
  }

  return {
    paused: paused && !leaving,
    back: () => active ? setPaused(true) : leave(),
    resume: () => setPaused(false),
    leave,
  };
}
