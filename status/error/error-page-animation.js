(() => {
  const root = document.querySelector("[data-animation]");
  const wrapper = root?.querySelector(".glitchWrap");
  const text = root?.querySelector(".glitchText");
  const layer = root?.querySelector(".glitchA");

  if (!root || !wrapper || !text || !layer) return;

  const shift = Math.abs(
    Number.parseFloat(layer.style.transform.match(/-?[\d.]+/)?.[0] ?? ""),
  );
  const clipDuration = Number.parseFloat(getComputedStyle(layer).animationDuration);
  const speed = 1.6 / clipDuration;
  const intensity = Math.max(0, (shift - 2) / 6);
  const variant = root.dataset.animation;
  const codeTracks = {
    glitch: {
      x: [0, -shift, shift * 0.6, -shift * 0.35, 0],
      y: [0, shift * 0.12, -shift * 0.12, 0],
    },
    float: { y: [0, -shift * 1.2, 0, shift * 0.8, 0] },
    pulse: { scale: [1, 1 + Math.min(0.08, 0.02 + intensity * 0.03), 1] },
    shake: {
      x: [0, -shift, shift * 0.6, -shift * 0.35, 0],
      y: [0, shift * 0.12, -shift * 0.12, 0],
      rotateZ: [0, -0.25, 0.25, -0.15, 0],
    },
  }[variant];

  if (!codeTracks || !Number.isFinite(shift) || !Number.isFinite(speed) || speed <= 0) return;

  const title = wrapper.previousElementSibling;
  const subtitle = wrapper.nextElementSibling;
  root.style.setProperty("--text-glow-color", "#fff");
  [title, text, subtitle].forEach((element) => element?.classList.add("textGlow"));

  if (variant === "glitch") {
    title?.classList.add("flicker");
    subtitle?.classList.add("flicker");
  }

  const sample = (values, progress) => {
    if (!values) return 0;
    const position = progress * (values.length - 1);
    const index = Math.min(Math.floor(position), values.length - 2);
    const fraction = position - index;
    return values[index] + (values[index + 1] - values[index]) * fraction;
  };
  const framesFor = (tracks) => {
    const offsets = [...new Set(
      Object.values(tracks).flatMap((values) =>
        values.map((_, index) => index / (values.length - 1)),
      ),
    )].sort((a, b) => a - b);

    return offsets.map((offset) => ({
      transform: [
        `translate(${sample(tracks.x, offset)}px, ${sample(tracks.y, offset)}px)`,
        `rotateZ(${sample(tracks.rotateZ, offset)}deg)`,
        `scale(${tracks.scale ? sample(tracks.scale, offset) : 1})`,
      ].join(" "),
      offset,
    }));
  };
  const animateTransform = (element, tracks, duration, easing) => {
    element.animate(framesFor(tracks), {
      duration: duration * 1000,
      iterations: Infinity,
      easing,
    });
  };
  const codeDuration = {
    glitch: Math.max(0.3, 0.75 / speed),
    float: Math.max(0.8, 1.8 / speed),
    pulse: Math.max(0.6, 1.2 / speed),
    shake: Math.max(0.25, 0.55 / speed),
  }[variant];

  animateTransform(text, codeTracks, codeDuration, "linear");

  const groupTracks = {
    float: { y: [0, -10, 0, 6, 0] },
    pulse: { scale: [1, 1.02, 0.995, 1] },
    shake: { rotateZ: [0, -0.35, 0.35, -0.2, 0] },
  }[variant];
  if (groupTracks) {
    const groupDuration = {
      float: Math.max(1.2, 2.4 / speed),
      pulse: Math.max(0.8, 1.6 / speed),
      shake: Math.max(0.35, 0.9 / speed),
    }[variant];
    animateTransform(
      wrapper.parentElement,
      groupTracks,
      groupDuration,
      "ease-in-out",
    );
  }
})();
