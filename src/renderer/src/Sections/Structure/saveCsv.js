const toArrayBuffer = (str) => {
  const bytes = new TextEncoder().encode(str);
  return bytes.buffer.slice(bytes.byteOffset, bytes.byteOffset + bytes.byteLength);
};

/**
 * Saves CSV text. Uses the Electron save dialog when the app provides one
 * (window.electronAPI.showSaveCsvDialog); otherwise falls back to a normal
 * browser download. Returns true if a file was written or a download started.
 */
export const saveCsv = async (csv, filename) => {
  const api = typeof window !== 'undefined' ? window.electronAPI : undefined;

  if (api?.showSaveCsvDialog && api?.saveSVG) {
    const filepath = await api.showSaveCsvDialog(filename);
    if (!filepath) return false;
    // saveSVG just writes an ArrayBuffer to disk, as it already does for the .drawio export
    await api.saveSVG(toArrayBuffer(csv), filepath);
    return true;
  }

  const blob = new Blob([csv], { type: 'text/csv;charset=utf-8' });
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.download = filename;
  document.body.appendChild(link);
  link.click();
  link.remove();
  URL.revokeObjectURL(url);
  return true;
};
