/**
 * @param fileName - the name suggested to the browser for the saved file.
 * @param blob - the already-typed payload; it goes straight to the anchor, so the download never
 * copies the body into an intermediate string.
 * @returns Nothing; the file is delivered through a clicked detached anchor whose object URL
 * is revoked right after the click.
 */
export function downloadBlobFile(fileName: string, blob: Blob): void {
  const url = URL.createObjectURL(blob);
  const anchor = document.createElement("a");
  anchor.href = url;
  anchor.download = fileName;
  anchor.click();
  URL.revokeObjectURL(url);
}
