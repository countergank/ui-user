/**
 * @param writeText - the fake `navigator.clipboard.writeText`; omit it to simulate a context
 * where the async Clipboard API is unavailable.
 * @returns A restore function that puts the original `navigator.clipboard` back.
 */
export function stubNavigatorClipboard(writeText?: (text: string) => Promise<void>): () => void {
  const originalClipboard = navigator.clipboard;
  Object.defineProperty(navigator, "clipboard", {
    value: writeText === undefined ? undefined : { writeText },
    configurable: true,
  });

  return () => {
    Object.defineProperty(navigator, "clipboard", {
      value: originalClipboard,
      configurable: true,
    });
  };
}
