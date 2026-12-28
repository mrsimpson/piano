// Saves the recording and the shown notes as one file on the device, for comparing methods later.
export async function saveRecording(recording: Blob, notes: object): Promise<void> {
  const audio = await new Promise<string>((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => resolve(String(reader.result));
    reader.onerror = () => reject(reader.error ?? new Error("the recording cannot be read"));
    reader.readAsDataURL(recording);
  });
  const url = URL.createObjectURL(new Blob([JSON.stringify({ ...notes, device: navigator.userAgent, audio })], { type: "application/json" }));
  const link = document.createElement("a");
  link.href = url;
  link.download = "akustik-test.json";
  link.click();
  setTimeout(() => URL.revokeObjectURL(url), 10_000);
}
