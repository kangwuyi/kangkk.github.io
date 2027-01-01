(() => {
  const readingSequence = document.querySelector("[data-reading-sequence]");
  if (!readingSequence) return;

  fetch("./gifs/manifest.json")
    .then((response) => {
      if (!response.ok) throw new Error(`Manifest request failed: ${response.status}`);
      return response.json();
    })
    .then((manifest) => {
      const candidates = Array.isArray(manifest.gifs)
        ? manifest.gifs.map((entry) => entry.file).filter((file) => typeof file === "string")
        : [];

      if (!candidates.length) throw new Error("Manifest contains no GIF candidates");

      const selected = candidates[Math.floor(Math.random() * candidates.length)];
      readingSequence.src = `./gifs/${encodeURIComponent(selected)}`;
    })
    .catch(() => {
      readingSequence.src = "./gifs/Reading-V2.gif";
    });

  readingSequence.addEventListener("error", () => {
    readingSequence.hidden = true;
  }, { once: true });
})();
