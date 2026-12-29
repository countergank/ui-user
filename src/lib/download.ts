/**
 * @param fileName - the name suggested to the browser for the saved file.
 * @param blob - the already-typed payload; it goes straight to the anchor, so the download never
 * copies the body into an intermediate string.
 * @returns Nothing; the anchor is attached to the document for the click and the object URL is
 * released on the next macrotask so the download navigation can consume it.
 */
export function downloadBlobFile(fileName: string, blob: Blob): void {
  const url = URL.createObjectURL(blob);
  const anchor = document.createElement("a");
  anchor.href = url;
  anchor.download = fileName;
  document.body.appendChild(anchor);
  anchor.click();
  anchor.remove();
  window.setTimeout(() => {
    URL.revokeObjectURL(url);
  }, 0);
}
