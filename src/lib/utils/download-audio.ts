export function downloadAudioFile(url: string, filename: string) {
  try {
    const link = document.createElement("a");

    link.href = url;
    link.setAttribute("download", filename);

    document.body.appendChild(link);

    link.click();

    document.body.removeChild(link);
  } catch {
    throw new Error("Could not download file");
  }
}