type IdleWindow = Window &
  typeof globalThis & {
    requestIdleCallback?: (callback: IdleRequestCallback, options?: IdleRequestOptions) => number;
    cancelIdleCallback?: (handle: number) => void;
  };

export type IdleTaskHandle = number;

function getIdleWindow(): IdleWindow | null {
  if (typeof globalThis === "undefined" || !("window" in globalThis)) {
    return null;
  }

  return globalThis.window as IdleWindow;
}

export function scheduleIdleTask(
  callback: () => void,
  options: {
    timeout?: number;
    fallbackDelay?: number;
  } = {},
): IdleTaskHandle {
  const targetWindow = getIdleWindow();

  if (!targetWindow) {
    callback();
    return 0;
  }

  if (typeof targetWindow.requestIdleCallback === "function") {
    return targetWindow.requestIdleCallback(() => {
      callback();
    }, { timeout: options.timeout ?? 600 });
  }

  return targetWindow.setTimeout(callback, options.fallbackDelay ?? 250);
}

export function cancelIdleTask(handle: IdleTaskHandle) {
  const targetWindow = getIdleWindow();

  if (!targetWindow || handle === 0) {
    return;
  }

  if (typeof targetWindow.cancelIdleCallback === "function") {
    targetWindow.cancelIdleCallback(handle);
    return;
  }

  targetWindow.clearTimeout(handle);
}
