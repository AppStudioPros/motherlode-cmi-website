// The original CMI scan API streams one JSON event per SSE data line.
export async function readReport(mineId, layers, signal, onEvent) {
  const response = await fetch("/api/scan", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ mine_id: mineId, layers }),
    signal,
  });
  if (!response.ok || !response.body)
    throw new Error("The report service is unavailable. Try again.");
  const reader = response.body.getReader(),
    decoder = new TextDecoder();
  let buffer = "",
    completed = false;
  function consume(line) {
    if (!line.startsWith("data:")) return;
    const event = JSON.parse(line.slice(5).trim());
    if (event.type === "error")
      throw new Error(event.message || "The report could not be completed.");
    if (event.type === "done") completed = true;
    onEvent(event);
  }
  try {
    while (true) {
      const { done, value } = await reader.read();
      if (done) break;
      buffer += decoder.decode(value, { stream: true });
      const lines = buffer.split("\n");
      buffer = lines.pop();
      for (const line of lines) consume(line);
    }
    consume(buffer + decoder.decode());
    if (!completed) throw new Error("The report was interrupted. Try again.");
  } finally {
    reader.releaseLock();
  }
}
