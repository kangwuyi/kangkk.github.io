(() => {
  const canvas = document.getElementById("scene-three");
  const gl = canvas.getContext("webgl", {
    alpha: true,
    antialias: false,
    depth: false,
    stencil: false,
    powerPreference: "low-power",
  });

  if (!gl) {
    throw new Error("WebGL is required to display the canvas animation.");
  }

  const vertexSource = `
    attribute vec2 position;
    attribute vec2 uv;
    varying vec2 vUv;

    void main() {
      vUv = uv;
      gl_Position = vec4(position, 0.0, 1.0);
    }
  `;

  const fragmentSource = `
    precision highp float;

    uniform vec4 resolution;
    uniform float x;
    uniform float y;
    uniform float alpha;
    uniform float blur;
    uniform float time;
    uniform float radius;
    uniform float power;
    uniform float timeLight;
    varying vec2 vUv;

    float fade(float t) {
      return t * t * t * (t * (t * 6.0 - 15.0) + 10.0);
    }

    float random(vec2 st) {
      return fract(sin(dot(st.xy, vec2(12.9898, 78.233))) * 43758.5453123);
    }

    float perlinNoise(vec2 p) {
      vec2 i = floor(p);
      vec2 f = fract(p);
      float a = random(i);
      float b = random(i + vec2(1.0, 0.0));
      float c = random(i + vec2(0.0, 1.0));
      float d = random(i + vec2(1.0, 1.0));
      vec2 u = vec2(fade(f.x), fade(f.y));
      return mix(mix(a, b, u.x), mix(c, d, u.x), u.y);
    }

    float fractalNoise(vec2 p) {
      float total = 0.0;
      float amplitude = 0.5;
      float frequency = 1.0;

      for (int i = 0; i < 4; i++) {
        total += perlinNoise(p * frequency) * amplitude;
        frequency *= 2.0;
        amplitude *= 0.5;
      }

      return total;
    }

    float getBlurSize(float currentTime) {
      float noiseValue = fractalNoise(vec2(currentTime * 0.1));
      return blur + 0.005 * noiseValue;
    }

    void main() {
      float aspectRatio = resolution.x / resolution.y;
      vec2 center = vec2(x, y);
      vec2 scaledUv = (vUv - center) * vec2(aspectRatio, 1.0) + center;
      float dist = distance(scaledUv, center);

      vec4 color1 = vec4(1.0, 0.0, 0.0, 1.0) * 1.5;
      float brightnessFactor = 1.0 - smoothstep(0.0, radius, dist * 0.8);
      brightnessFactor += fractalNoise(vec2(timeLight * 0.1)) * power;
      vec4 color2 = vec4(
        brightnessFactor,
        brightnessFactor * 0.7,
        brightnessFactor * 0.4,
        1.0
      );
      vec4 color = mix(color1, color2, 0.4);
      float edgeThickness = getBlurSize(timeLight);
      float alphaSmooth = smoothstep(radius, radius - edgeThickness, dist);
      vec4 finalColor = mix(
        vec4(0.0),
        color,
        alphaSmooth * alpha
      );

      if (dist < radius) {
        float grain = fractalNoise(vUv * resolution.xy * 0.7 + time * 5.0);
        finalColor.rgb -= grain * 0.2;
      }

      gl_FragColor = finalColor;
    }
  `;

  function createShader(type, source) {
    const shader = gl.createShader(type);
    gl.shaderSource(shader, source);
    gl.compileShader(shader);

    if (!gl.getShaderParameter(shader, gl.COMPILE_STATUS)) {
      const message = gl.getShaderInfoLog(shader);
      gl.deleteShader(shader);
      throw new Error(`Canvas shader compilation failed: ${message}`);
    }

    return shader;
  }

  const vertexShader = createShader(gl.VERTEX_SHADER, vertexSource);
  const fragmentShader = createShader(gl.FRAGMENT_SHADER, fragmentSource);
  const program = gl.createProgram();
  gl.attachShader(program, vertexShader);
  gl.attachShader(program, fragmentShader);
  gl.linkProgram(program);

  if (!gl.getProgramParameter(program, gl.LINK_STATUS)) {
    const message = gl.getProgramInfoLog(program);
    gl.deleteProgram(program);
    throw new Error(`Canvas shader linking failed: ${message}`);
  }

  gl.deleteShader(vertexShader);
  gl.deleteShader(fragmentShader);
  gl.useProgram(program);

  const vertices = new Float32Array([
    -1, -1, 0, 0,
     1, -1, 1, 0,
    -1,  1, 0, 1,
    -1,  1, 0, 1,
     1, -1, 1, 0,
     1,  1, 1, 1,
  ]);
  const buffer = gl.createBuffer();
  gl.bindBuffer(gl.ARRAY_BUFFER, buffer);
  gl.bufferData(gl.ARRAY_BUFFER, vertices, gl.STATIC_DRAW);

  const positionLocation = gl.getAttribLocation(program, "position");
  const uvLocation = gl.getAttribLocation(program, "uv");
  const attributeStride = 4 * Float32Array.BYTES_PER_ELEMENT;
  gl.enableVertexAttribArray(positionLocation);
  gl.vertexAttribPointer(positionLocation, 2, gl.FLOAT, false, attributeStride, 0);
  gl.enableVertexAttribArray(uvLocation);
  gl.vertexAttribPointer(
    uvLocation,
    2,
    gl.FLOAT,
    false,
    attributeStride,
    2 * Float32Array.BYTES_PER_ELEMENT
  );

  const uniforms = Object.fromEntries(
    ["resolution", "x", "y", "alpha", "blur", "time", "radius", "power", "timeLight"]
      .map((name) => [name, gl.getUniformLocation(program, name)])
  );

  let width = 0;
  let height = 0;
  let tick = 0;
  let timeLight = 0;
  let time = 0;
  let radius = 0.05;
  let alpha = 0;
  let shaderPower = 1;
  let targetPower = 1;
  let frameId = 0;
  const startedAt = performance.now();

  function resize() {
    width = window.innerWidth;
    height = window.innerHeight;
    const deviceRatio = window.devicePixelRatio || 1;
    const ratio = Math.min(
      deviceRatio,
      Math.max(1, Math.round((1_260_000 * deviceRatio) / (width * height) * 10) / 10)
    );
    const pixelWidth = Math.round(width * ratio);
    const pixelHeight = Math.round(height * ratio);

    if (canvas.width !== pixelWidth || canvas.height !== pixelHeight) {
      canvas.width = pixelWidth;
      canvas.height = pixelHeight;
      gl.viewport(0, 0, pixelWidth, pixelHeight);
    }

    gl.uniform4f(uniforms.resolution, width, height, 1, 1);
  }

  function render(now) {
    frameId = 0;
    if (document.hidden) return;

    const progress = Math.min((now - startedAt) / 2000, 1);
    const easeOut = 1 - Math.pow(1 - progress, 4);
    radius = 0.05 + 0.15 * easeOut;
    alpha = 2 * easeOut;

    tick += 1;
    if (tick % 2 === 0) {
      gl.uniform1f(uniforms.alpha, alpha);
      gl.uniform1f(uniforms.blur, 0.1);
      gl.uniform1f(uniforms.x, 0.5);
      gl.uniform1f(uniforms.y, 0.5);
      gl.uniform1f(uniforms.radius, radius);
    }
    if (tick % 4 === 0) {
      timeLight += 1;
      gl.uniform1f(uniforms.timeLight, timeLight);
    }
    if (tick % 7 === 0) {
      time = Math.random() * 100;
      gl.uniform1f(uniforms.time, time);
    }

    targetPower = (Math.random() * 700 - 200) / 10;
    shaderPower += 0.06 * (targetPower - shaderPower);
    gl.uniform1f(uniforms.power, shaderPower);
    gl.drawArrays(gl.TRIANGLES, 0, 6);
    frameId = requestAnimationFrame(render);
  }

  function start() {
    resize();
    if (!frameId) frameId = requestAnimationFrame(render);
  }

  function stop() {
    if (frameId) cancelAnimationFrame(frameId);
    frameId = 0;
  }

  window.addEventListener("resize", resize);
  document.addEventListener("visibilitychange", () => {
    if (document.hidden) stop();
    else start();
  });
  window.addEventListener("pagehide", stop);
  window.addEventListener("pageshow", (event) => {
    if (event.persisted) start();
  });

  start();
})();
