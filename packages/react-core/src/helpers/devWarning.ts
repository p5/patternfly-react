let warningsEnabled = true;

/** Set whether this copy of PatternFly reports development warnings. */
export function setWarningsEnabled(enabled: boolean) {
  warningsEnabled = enabled;
}

export function devWarning(message: string) {
  if (!warningsEnabled) {
    return;
  }

  try {
    if (process.env.NODE_ENV === 'production') {
      return;
    }
  } catch {
    // A browser without a bundler can run without a process global.
  }

  // eslint-disable-next-line no-console
  console.warn(message);
}
