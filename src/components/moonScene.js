const vertex = `
  precision mediump float;
  attribute vec2 point;
  varying vec2 plane;
  void main() {
    plane = point;
    gl_Position = vec4(point, 0.0, 1.0);
  }
`;

const fragment = `
  precision mediump float;
  uniform sampler2D albedo;
  uniform sampler2D relief;
  uniform vec2 disk;
  uniform vec2 scale;
  uniform float yaw;
  uniform float terrain;
  varying vec2 plane;

  void main() {
    vec2 xy = (plane - disk) * scale;
    float radius = dot(xy, xy);
    if (radius >= 1.0) {
      float rimGlow = (1.0 - smoothstep(1.0, 1.095, radius)) * smoothstep(.1, .85, xy.y) * .12;
      if (rimGlow < .001) discard;
      gl_FragColor = vec4(vec3(.85), rimGlow);
      return;
    }
    vec3 normal = vec3(xy, sqrt(1.0 - radius));
    vec2 uv = vec2(
      fract(0.5 + (atan(normal.x, normal.z) + yaw) / 6.283185),
      0.5 - asin(normal.y) / 3.141593
    );
    vec3 surface = texture2D(albedo, uv).rgb;
    float ground = dot(surface, vec3(0.229, 0.587, 0.184));
    float dx = texture2D(relief, uv + vec2(.002, 0.)).r - texture2D(relief, uv - vec2(.002, 0.)).r;
    float dy = texture2D(relief, uv + vec2(0., .003)).r - texture2D(relief, uv - vec2(0., .003)).r;
    vec3 slope = normalize(normal + vec3(-dx, dy, 0.0) * terrain);
    vec3 sun = normalize(vec3(.09, .62, -.80));
    float light = max(dot(slope, sun), 0.0);
    float edge = pow(1.0 - normal.z, 4.0) * max(dot(normal, sun), 0.0);
    float shade = ground * (.058 + 2.45 * pow(light, .66)) + edge * .29;
    gl_FragColor = vec4(vec3(shade), 1.0 - smoothstep(.985, 1.0, radius));
  }
`;

const terrainVertex = `
  precision mediump float;
  attribute vec3 position;
  attribute vec3 normal;
  uniform vec2 camera;
  uniform float aspect;
  varying vec3 ground;
  varying vec3 slope;

  void main() {
    ground = position;
    slope = normal;
    float depth = position.z;
    gl_Position = vec4(
      (position.x - camera.x) * 1.43 / aspect,
      (position.y - 1.36 + camera.y) * 1.47 - .235 * depth,
      depth * 1.02 - 2.05,
      depth
    );
  }
`;

const terrainFragment = `
  precision mediump float;
  uniform sampler2D albedo;
  varying vec3 ground;
  varying vec3 slope;

  void main() {
    vec3 sunlight = normalize(vec3(.57, .23, .79));
    vec2 uv = fract(ground.xz * vec2(.13, .085) + vec2(.52, .31));
    float dust = texture2D(albedo, uv).r;
    float grain = texture2D(albedo, fract(uv * 12.2)).r;
    float sun = max(dot(normalize(slope), sunlight), 0.0);
    float facing = smoothstep(.035, .65, sun);
    float distanceFog = smoothstep(8.0, 53.0, ground.z);
    float color = (.009 + facing * (.15 + dust * .48 + grain * .24)) * (1.0 - distanceFog * .31);
    gl_FragColor = vec4(vec3(color), 1.0);
  }
`;

const craters = [
  [-1.25, 4.7, 1.42, .47], [2, 5.6, 1.15, .4], [.25, 7.3, .84, .29],
  [-4.9, 10.1, 2.5, .65], [3.9, 13.8, 2.1, .52], [-.9, 17.0, 1.5, .53],
  [8.5, 21, 2.9, .85], [-7.6, 23.7, 3.8, .96], [1.4, 27, 3.5, .83],
  [7.3, 36, 4.6, 1.08], [-12.2, 39, 5.4, 1.53], [-3.3, 44.3, 3.0, 1.27],
];

function groundHeight(x, z) {
  let height = Math.sin(x * 1.4 + z * .59) * Math.cos(z * .72 - x * .62) * .29;
  height += Math.cos(x * .44 - z * .72) * Math.sin(x * .96 + z * .31) * .35;
  height += Math.sin(x * 3.1 - z * 2.3) * Math.cos(z * 2.0 + x * 1.9) * .10;
  height += Math.sin(x * 7.4 + z * 5.8) * Math.cos(z * 5.4 - x * 6.6) * .035;
  for (const [cx, cz, radius, depth] of craters) {
    const squaredDistance = ((x - cx) ** 2 + (z - cz) ** 2) / (radius ** 2);
    if (squaredDistance >= 1.6) continue;
    const distance = Math.sqrt(squaredDistance);
    const bowl = Math.max(1 - squaredDistance, 0) ** 1.55;
    const rim = Math.max(1 - Math.abs(distance - .96) * 3.35, 0) ** 2;
    height += depth * (rim * .58 - bowl);
  }
  return height;
}

function terrainGeometry() {
  const columns = 155;
  const rows = 106;
  const vertices = new Float32Array(columns * rows * 6);
  const faces = new Uint16Array((columns - 1) * (rows - 1) * 6);
  const sample = .035;
  let offset = 0;
  let index = 0;
  for (let row = 0; row < rows; row += 1) {
    const z = 1.65 + 53 * (row / (rows - 1)) ** 1.84;
    for (let column = 0; column < columns; column += 1) {
      const x = (2 * column / (columns - 1) - 1) * (z * 1.95 + 1.4);
      const height = groundHeight(x, z);
      const dx = (groundHeight(x + sample, z) - groundHeight(x - sample, z)) / (2 * sample);
      const dz = (groundHeight(x, z + sample) - groundHeight(x, z - sample)) / (2 * sample);
      vertices.set([x, height, z, -dx, 1, -dz], offset);
      offset += 6;
      if (row >= rows - 1 || column >= columns - 1) continue;
      const vertex = row * columns + column;
      faces.set([vertex, vertex + 1, vertex + columns, vertex + 1, vertex + columns + 1, vertex + columns], index);
      index += 6;
    }
  }
  return { vertices, faces };
}

function compile(gl, type, source) {
  const shader = gl.createShader(type);
  gl.shaderSource(shader, source);
  gl.compileShader(shader);
  return shader;
}

function texture(gl, image, slot) {
  const handle = gl.createTexture();
  gl.activeTexture(gl.TEXTURE0 + slot);
  gl.bindTexture(gl.TEXTURE_2D, handle);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
  gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGB, gl.RGB, gl.UNSIGNED_BYTE, image);
  return handle;
}

function link(gl, vertexSource, fragmentSource) {
  const program = gl.createProgram();
  const shaders = [compile(gl, gl.VERTEX_SHADER, vertexSource), compile(gl, gl.FRAGMENT_SHADER, fragmentSource)];

  shaders.forEach((shader) => gl.attachShader(program, shader));
  gl.linkProgram(program);
  shaders.forEach((shader) => gl.deleteShader(shader));
  if (!gl.getProgramParameter(program, gl.LINK_STATUS)) {
    gl.deleteProgram(program);
    return null;
  }

  return program;
}

export function createMoonScene(gl, surface, elevation) {
  const program = link(gl, vertex, fragment);
  const groundProgram = link(gl, terrainVertex, terrainFragment);
  if (!program || !groundProgram) {
    if (program) gl.deleteProgram(program);
    if (groundProgram) gl.deleteProgram(groundProgram);
    return null;
  }

  const mesh = gl.createBuffer();
  const ground = gl.createBuffer();
  const indices = gl.createBuffer();
  const color = texture(gl, surface, 0);
  const height = texture(gl, elevation ?? surface, 1);
  const point = gl.getAttribLocation(program, 'point');
  const position = gl.getAttribLocation(groundProgram, 'position');
  const normal = gl.getAttribLocation(groundProgram, 'normal');
  const yaw = gl.getUniformLocation(program, 'yaw');
  const disk = gl.getUniformLocation(program, 'disk');
  const scale = gl.getUniformLocation(program, 'scale');
  const camera = gl.getUniformLocation(groundProgram, 'camera');
  const aspectUniform = gl.getUniformLocation(groundProgram, 'aspect');
  gl.useProgram(program);
  gl.uniform1i(gl.getUniformLocation(program, 'albedo'), 0);
  gl.uniform1i(gl.getUniformLocation(program, 'relief'), 1);
  gl.uniform1f(gl.getUniformLocation(program, 'terrain'), elevation ? .48 : 0);
  gl.bindBuffer(gl.ARRAY_BUFFER, mesh);
  gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 1, -1, -1, 1, 1, 1]), gl.STATIC_DRAW);
  const { vertices, faces } = terrainGeometry();
  gl.bindBuffer(gl.ARRAY_BUFFER, ground);
  gl.bufferData(gl.ARRAY_BUFFER, vertices, gl.STATIC_DRAW);
  gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, indices);
  gl.bufferData(gl.ELEMENT_ARRAY_BUFFER, faces, gl.STATIC_DRAW);
  gl.useProgram(groundProgram);
  gl.uniform1i(gl.getUniformLocation(groundProgram, 'albedo'), 0);

  return {
    draw({ angle, progress, x, y, scroll }) {
      const aspect = gl.drawingBufferWidth / gl.drawingBufferHeight;
      const narrow = aspect < 1;
      const size = narrow ? Math.min(.43, aspect * .82) : .43;
      gl.viewport(0, 0, gl.drawingBufferWidth, gl.drawingBufferHeight);
      gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT);
      gl.disable(gl.DEPTH_TEST);
      gl.useProgram(program);
      gl.bindBuffer(gl.ARRAY_BUFFER, mesh);
      gl.enableVertexAttribArray(point);
      gl.vertexAttribPointer(point, 2, gl.FLOAT, false, 0, 0);
      gl.uniform1f(yaw, angle);
      gl.uniform2f(disk, (narrow ? .24 : .40) + x * .027, (narrow ? -.31 : -.29) - (1 - progress) * .46 + y * .023 + scroll * .17);
      gl.uniform2f(scale, aspect / size, 1 / size);
      gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4);
      gl.disableVertexAttribArray(point);

      gl.enable(gl.DEPTH_TEST);
      gl.useProgram(groundProgram);
      gl.bindBuffer(gl.ARRAY_BUFFER, ground);
      gl.enableVertexAttribArray(position);
      gl.enableVertexAttribArray(normal);
      gl.vertexAttribPointer(position, 3, gl.FLOAT, false, 24, 0);
      gl.vertexAttribPointer(normal, 3, gl.FLOAT, false, 24, 12);
      gl.uniform2f(camera, x * .08 + Math.sin(angle * 1.4) * .04, y * .055 - scroll * .17);
      gl.uniform1f(aspectUniform, aspect);
      gl.drawElements(gl.TRIANGLES, faces.length, gl.UNSIGNED_SHORT, 0);
      gl.disableVertexAttribArray(position);
      gl.disableVertexAttribArray(normal);
    },
    dispose() {
      gl.deleteTexture(color);
      gl.deleteTexture(height);
      gl.deleteBuffer(mesh);
      gl.deleteBuffer(ground);
      gl.deleteBuffer(indices);
      gl.deleteProgram(program);
      gl.deleteProgram(groundProgram);
    },
  };
}
