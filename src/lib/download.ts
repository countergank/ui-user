/**
 * @param fileName - the name suggested to the browser for the saved file.
 * @param content - the text body written into the download.
 * @param mimeType - the MIME type stamped on the in-memory blob.
 * @returns Nothing; the file is delivered through a clicked detached anchor whose object URL
 * is revoked right after the click.
 */
export function downloadTextFile(fileName: string, content: string, mimeType: string): void {
  const blob = new Blob([content], { type: mimeType });
  const url = URL.createObjectURL(blob);
  const anchor = document.createElement("a");
  anchor.href = url;
  anchor.download = fileName;
  anchor.click();
  URL.revokeObjectURL(url);
}
