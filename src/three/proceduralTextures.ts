import * as THREE from 'three';

export interface ProceduralTextureSet {
  rotorColorMap: THREE.CanvasTexture;
  rotorNormalMap: THREE.DataTexture;
  rotorRoughnessMap: THREE.CanvasTexture;
  brushedMetalMap: THREE.CanvasTexture;
  brushedNormalMap: THREE.DataTexture;
  powderCoatNormalMap: THREE.DataTexture;
  tireColorMap: THREE.CanvasTexture;
  tireNormalMap: THREE.DataTexture;
  tireRoughnessMap: THREE.CanvasTexture;
  floorColorMap: THREE.CanvasTexture;
  floorNormalMap: THREE.DataTexture;
  floorRoughnessMap: THREE.CanvasTexture;
  threadNormalMap: THREE.DataTexture;
  hubCapMap: THREE.CanvasTexture;
  plinthDialMap: THREE.CanvasTexture;
  contactShadowMap: THREE.CanvasTexture;
  dustSpriteMap: THREE.CanvasTexture;
  dispose: () => void;
}

function configureCanvasTexture(
  canvas: HTMLCanvasElement,
  isColor: boolean,
  maxAnisotropy: number,
  repeatX = 1,
  repeatY = 1,
): THREE.CanvasTexture {
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = isColor ? THREE.SRGBColorSpace : THREE.NoColorSpace;
  tex.anisotropy = Math.min(maxAnisotropy, 16);
  if (repeatX !== 1 || repeatY !== 1) {
    tex.wrapS = THREE.RepeatWrapping;
    tex.wrapT = THREE.RepeatWrapping;
    tex.repeat.set(repeatX, repeatY);
  }
  tex.needsUpdate = true;
  return tex;
}

/**
 * Converts a grayscale height canvas into a true tangent-space normal map via Sobel filter.
 */
function heightCanvasToNormalTexture(
  heightCanvas: HTMLCanvasElement,
  strength: number,
  maxAnisotropy: number,
  repeatX = 1,
  repeatY = 1,
): THREE.DataTexture {
  const w = heightCanvas.width;
  const h = heightCanvas.height;
  const ctx = heightCanvas.getContext('2d')!;
  const src = ctx.getImageData(0, 0, w, h).data;
  const out = new Uint8Array(w * h * 4);

  const sample = (x: number, y: number): number => {
    const cx = ((x % w) + w) % w;
    const cy = ((y % h) + h) % h;
    return src[(cy * w + cx) * 4] / 255;
  };

  for (let y = 0; y < h; y++) {
    for (let x = 0; x < w; x++) {
      const tl = sample(x - 1, y - 1);
      const t = sample(x, y - 1);
      const tr = sample(x + 1, y - 1);
      const l = sample(x - 1, y);
      const r = sample(x + 1, y);
      const bl = sample(x - 1, y + 1);
      const b = sample(x, y + 1);
      const br = sample(x + 1, y + 1);

      const dx = (tr + 2 * r + br - (tl + 2 * l + bl)) * strength;
      const dy = (bl + 2 * b + br - (tl + 2 * t + tr)) * strength;
      const dz = 1.0;
      const invLen = 1 / Math.sqrt(dx * dx + dy * dy + dz * dz);

      const idx = (y * w + x) * 4;
      out[idx] = Math.round((-dx * invLen * 0.5 + 0.5) * 255);
      out[idx + 1] = Math.round((-dy * invLen * 0.5 + 0.5) * 255);
      out[idx + 2] = Math.round((dz * invLen * 0.5 + 0.5) * 255);
      out[idx + 3] = 255;
    }
  }

  const tex = new THREE.DataTexture(out, w, h, THREE.RGBAFormat);
  tex.colorSpace = THREE.NoColorSpace;
  tex.anisotropy = Math.min(maxAnisotropy, 16);
  if (repeatX !== 1 || repeatY !== 1) {
    tex.wrapS = THREE.RepeatWrapping;
    tex.wrapT = THREE.RepeatWrapping;
    tex.repeat.set(repeatX, repeatY);
  }
  tex.generateMipmaps = true;
  tex.minFilter = THREE.LinearMipmapLinearFilter;
  tex.magFilter = THREE.LinearFilter;
  tex.needsUpdate = true;
  return tex;
}

/**
 * Deterministic pseudo-random helper for repeatable procedural textures.
 */
function hash2d(x: number, y: number): number {
  const n = Math.sin(x * 127.1 + y * 311.7) * 43758.5453123;
  return n - Math.floor(n);
}

/**
 * Photorealistic brake rotor texture suite:
 * - Albedo with realistic lathe pad-wear rings, subtle thermal bronze/blue edge tint, cross-drilled holes & J-slots
 * - True Sobel tangent-space Normal Map for crisp chamfered holes & machined grooves
 * - Roughness Map differentiating burnished friction band from dark drilled bores
 */
function createRotorTextureSuite(maxAnisotropy: number) {
  const size = 1024;
  const colorCanvas = document.createElement('canvas');
  colorCanvas.width = size;
  colorCanvas.height = size;
  const ctx = colorCanvas.getContext('2d')!;

  const heightCanvas = document.createElement('canvas');
  heightCanvas.width = size;
  heightCanvas.height = size;
  const hCtx = heightCanvas.getContext('2d')!;

  const roughCanvas = document.createElement('canvas');
  roughCanvas.width = size;
  roughCanvas.height = size;
  const rCtx = roughCanvas.getContext('2d')!;

  const cx = size / 2;
  const cy = size / 2;

  // Base metallic steel with subtle thermal heat-cycle tint at outer edge
  const grad = ctx.createRadialGradient(cx, cy, size * 0.16, cx, cy, size * 0.5);
  grad.addColorStop(0, '#4f555e');
  grad.addColorStop(0.28, '#9098a3');
  grad.addColorStop(0.56, '#c6cdd6');
  grad.addColorStop(0.84, '#b5bcc5');
  grad.addColorStop(0.94, '#9a9691'); // subtle thermal bronze edge
  grad.addColorStop(1, '#585c66');
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, size, size);

  hCtx.fillStyle = '#a0a0a0';
  hCtx.fillRect(0, 0, size, size);

  rCtx.fillStyle = '#484848'; // brushed shiny friction ring
  rCtx.fillRect(0, 0, size, size);

  // Fine concentric lathe micro-grooves & pad burnish tracks
  for (let r = size * 0.24; r < size * 0.495; r += 1.2) {
    const wave = Math.sin(r * 0.85) * 18 + Math.cos(r * 2.7) * 11;
    const shade = Math.max(95, Math.min(228, Math.round(168 + wave)));
    ctx.strokeStyle = `rgba(${shade}, ${shade + 3}, ${shade + 6}, 0.28)`;
    ctx.lineWidth = 1.0;
    ctx.beginPath();
    ctx.arc(cx, cy, r, 0, Math.PI * 2);
    ctx.stroke();

    const hShade = Math.max(60, Math.min(220, Math.round(156 + wave * 1.4)));
    hCtx.strokeStyle = `rgb(${hShade}, ${hShade}, ${hShade})`;
    hCtx.lineWidth = 1.1;
    hCtx.beginPath();
    hCtx.arc(cx, cy, r, 0, Math.PI * 2);
    hCtx.stroke();

    const rShade = Math.max(38, Math.min(130, Math.round(64 - wave * 0.9)));
    rCtx.strokeStyle = `rgb(${rShade}, ${rShade}, ${rShade})`;
    rCtx.lineWidth = 1.2;
    rCtx.beginPath();
    rCtx.arc(cx, cy, r, 0, Math.PI * 2);
    rCtx.stroke();
  }

  // 10 curved performance cooling sectors (5 chamfered cross-drilled holes + 1 deep slot)
  const groups = 10;
  for (let i = 0; i < groups; i++) {
    const baseAngle = (i / groups) * Math.PI * 2;

    for (let h = 0; h < 5; h++) {
      const radius = size * (0.28 + h * 0.042);
      const angle = baseAngle + h * 0.072;
      const hx = cx + Math.cos(angle) * radius;
      const hy = cy + Math.sin(angle) * radius;

      // Bright machined countersink chamfer
      ctx.fillStyle = '#e0e6ee';
      ctx.beginPath();
      ctx.arc(hx, hy, 8.8, 0, Math.PI * 2);
      ctx.fill();

      // Deep dark ventilated bore
      ctx.fillStyle = '#0d1014';
      ctx.beginPath();
      ctx.arc(hx, hy, 6.2, 0, Math.PI * 2);
      ctx.fill();

      // Height gradient for smooth countersink normal bevel
      const holeGrad = hCtx.createRadialGradient(hx, hy, 4.5, hx, hy, 10.5);
      holeGrad.addColorStop(0, '#000000');
      holeGrad.addColorStop(0.65, '#383838');
      holeGrad.addColorStop(1, '#a0a0a0');
      hCtx.fillStyle = holeGrad;
      hCtx.beginPath();
      hCtx.arc(hx, hy, 10.5, 0, Math.PI * 2);
      hCtx.fill();

      rCtx.fillStyle = '#e6e6e6';
      rCtx.beginPath();
      rCtx.arc(hx, hy, 6.8, 0, Math.PI * 2);
      rCtx.fill();
    }

    // Precision machined evacuation groove
    const sA = baseAngle + 0.34;
    const x1 = cx + Math.cos(sA) * size * 0.285;
    const y1 = cy + Math.sin(sA) * size * 0.285;
    const x2 = cx + Math.cos(sA + 0.145) * size * 0.465;
    const y2 = cy + Math.sin(sA + 0.145) * size * 0.465;

    ctx.strokeStyle = '#15191f';
    ctx.lineWidth = 5.5;
    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.moveTo(x1, y1);
    ctx.lineTo(x2, y2);
    ctx.stroke();

    hCtx.strokeStyle = '#101010';
    hCtx.lineWidth = 8.5;
    hCtx.lineCap = 'round';
    hCtx.beginPath();
    hCtx.moveTo(x1, y1);
    hCtx.lineTo(x2, y2);
    hCtx.stroke();

    rCtx.strokeStyle = '#d8d8d8';
    rCtx.lineWidth = 6.5;
    rCtx.lineCap = 'round';
    rCtx.beginPath();
    rCtx.moveTo(x1, y1);
    rCtx.lineTo(x2, y2);
    rCtx.stroke();
  }

  return {
    color: configureCanvasTexture(colorCanvas, true, maxAnisotropy),
    normal: heightCanvasToNormalTexture(heightCanvas, 2.6, maxAnisotropy),
    roughness: configureCanvasTexture(roughCanvas, false, maxAnisotropy),
  };
}

/**
 * Brushed forged aluminum / titanium albedo + directional normal grain.
 */
function createBrushedMetalSuite(maxAnisotropy: number) {
  const size = 512;
  const colorCanvas = document.createElement('canvas');
  colorCanvas.width = size;
  colorCanvas.height = size;
  const ctx = colorCanvas.getContext('2d')!;

  const heightCanvas = document.createElement('canvas');
  heightCanvas.width = size;
  heightCanvas.height = size;
  const hCtx = heightCanvas.getContext('2d')!;

  ctx.fillStyle = '#bcc4ce';
  ctx.fillRect(0, 0, size, size);
  hCtx.fillStyle = '#808080';
  hCtx.fillRect(0, 0, size, size);

  for (let y = 0; y < size; y++) {
    const streak = Math.sin(y * 0.65) * 10 + (hash2d(y, 3) - 0.5) * 26;
    const c = Math.max(135, Math.min(235, Math.round(188 + streak)));
    ctx.fillStyle = `rgb(${c}, ${c + 2}, ${c + 5})`;
    ctx.fillRect(0, y, size, 1);

    const h = Math.max(40, Math.min(220, Math.round(128 + streak * 1.9)));
    hCtx.fillStyle = `rgb(${h}, ${h}, ${h})`;
    hCtx.fillRect(0, y, size, 1);
  }

  return {
    color: configureCanvasTexture(colorCanvas, true, maxAnisotropy, 2, 2),
    normal: heightCanvasToNormalTexture(heightCanvas, 0.85, maxAnisotropy, 2, 2),
  };
}

/**
 * Fine powder-coat / cast-aluminum micro-grain normal map for realistic brake caliper paint.
 */
function createPowderCoatNormal(maxAnisotropy: number): THREE.DataTexture {
  const size = 256;
  const canvas = document.createElement('canvas');
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext('2d')!;
  const img = ctx.createImageData(size, size);

  for (let y = 0; y < size; y++) {
    for (let x = 0; x < size; x++) {
      const n1 = hash2d(Math.floor(x / 2), Math.floor(y / 2));
      const n2 = hash2d(x, y);
      const val = Math.round((n1 * 0.65 + n2 * 0.35) * 255);
      const i = (y * size + x) * 4;
      img.data[i] = val;
      img.data[i + 1] = val;
      img.data[i + 2] = val;
      img.data[i + 3] = 255;
    }
  }
  ctx.putImageData(img, 0, 0);
  return heightCanvasToNormalTexture(canvas, 0.42, maxAnisotropy, 6, 6);
}

/**
 * Asymmetric UHP performance tire tread & rubber grain suite (color, normal, roughness).
 */
function createTireTextureSuite(maxAnisotropy: number) {
  const size = 512;
  const colorCanvas = document.createElement('canvas');
  colorCanvas.width = size;
  colorCanvas.height = size;
  const ctx = colorCanvas.getContext('2d')!;

  const heightCanvas = document.createElement('canvas');
  heightCanvas.width = size;
  heightCanvas.height = size;
  const hCtx = heightCanvas.getContext('2d')!;

  const roughCanvas = document.createElement('canvas');
  roughCanvas.width = size;
  roughCanvas.height = size;
  const rCtx = roughCanvas.getContext('2d')!;

  ctx.fillStyle = '#1b1e23';
  ctx.fillRect(0, 0, size, size);
  hCtx.fillStyle = '#c8c8c8';
  hCtx.fillRect(0, 0, size, size);
  rCtx.fillStyle = '#c8c8c8';
  rCtx.fillRect(0, 0, size, size);

  // Subtle vulcanized rubber micro-speckle
  for (let i = 0; i < 6500; i++) {
    const x = hash2d(i, 11) * size;
    const y = hash2d(i, 29) * size;
    const g = 22 + Math.floor(hash2d(i, 47) * 16);
    ctx.fillStyle = `rgb(${g}, ${g + 2}, ${g + 4})`;
    ctx.fillRect(x, y, 2, 2);
  }

  // 4 deep circumferential rain channels (along U axis)
  const channels = [0.24, 0.42, 0.58, 0.76];
  channels.forEach((v) => {
    const y = v * size;
    ctx.fillStyle = '#0d0f12';
    ctx.fillRect(0, y - 9, size, 18);

    hCtx.fillStyle = '#141414';
    hCtx.fillRect(0, y - 10, size, 20);

    rCtx.fillStyle = '#f0f0f0';
    rCtx.fillRect(0, y - 9, size, 18);
  });

  // Angled directional sipes & shoulder tread blocks
  const pitch = 32;
  for (let x = -size; x < size * 2; x += pitch) {
    // Upper shoulder sipes
    ctx.strokeStyle = '#0e1013';
    ctx.lineWidth = 5;
    ctx.beginPath();
    ctx.moveTo(x, 0);
    ctx.lineTo(x + 22, size * 0.24);
    ctx.stroke();

    hCtx.strokeStyle = '#1d1d1d';
    hCtx.lineWidth = 6;
    hCtx.beginPath();
    hCtx.moveTo(x, 0);
    hCtx.lineTo(x + 22, size * 0.24);
    hCtx.stroke();

    // Center rib angled cuts
    ctx.lineWidth = 3.5;
    ctx.beginPath();
    ctx.moveTo(x + 6, size * 0.42);
    ctx.lineTo(x + 24, size * 0.58);
    ctx.stroke();

    hCtx.lineWidth = 4.5;
    hCtx.beginPath();
    hCtx.moveTo(x + 6, size * 0.42);
    hCtx.lineTo(x + 24, size * 0.58);
    hCtx.stroke();

    // Lower shoulder sipes
    ctx.lineWidth = 5;
    ctx.beginPath();
    ctx.moveTo(x + 22, size * 0.76);
    ctx.lineTo(x, size);
    ctx.stroke();

    hCtx.lineWidth = 6;
    hCtx.beginPath();
    hCtx.moveTo(x + 22, size * 0.76);
    hCtx.lineTo(x, size);
    hCtx.stroke();
  }

  return {
    color: configureCanvasTexture(colorCanvas, true, maxAnisotropy, 10, 1),
    normal: heightCanvasToNormalTexture(heightCanvas, 3.2, maxAnisotropy, 10, 1),
    roughness: configureCanvasTexture(roughCanvas, false, maxAnisotropy, 10, 1),
  };
}

/**
 * Photorealistic German workshop epoxy-concrete floor tile suite
 * with subtle trowel clouding, expansion joints, and specular roughness variation.
 */
function createEpoxyFloorSuite(maxAnisotropy: number) {
  const size = 512;
  const colorCanvas = document.createElement('canvas');
  colorCanvas.width = size;
  colorCanvas.height = size;
  const ctx = colorCanvas.getContext('2d')!;

  const heightCanvas = document.createElement('canvas');
  heightCanvas.width = size;
  heightCanvas.height = size;
  const hCtx = heightCanvas.getContext('2d')!;

  const roughCanvas = document.createElement('canvas');
  roughCanvas.width = size;
  roughCanvas.height = size;
  const rCtx = roughCanvas.getContext('2d')!;

  ctx.fillStyle = '#13171c';
  ctx.fillRect(0, 0, size, size);
  hCtx.fillStyle = '#8a8a8a';
  hCtx.fillRect(0, 0, size, size);
  rCtx.fillStyle = '#5c5c5c';
  rCtx.fillRect(0, 0, size, size);

  // Subtle architectural concrete trowel blotches (creates rich floor reflections!)
  for (let i = 0; i < 240; i++) {
    const x = hash2d(i, 7) * size;
    const y = hash2d(i, 19) * size;
    const rad = 18 + hash2d(i, 31) * 65;
    const bright = hash2d(i, 53) > 0.5;

    const cg = ctx.createRadialGradient(x, y, 2, x, y, rad);
    cg.addColorStop(0, bright ? 'rgba(34, 40, 48, 0.24)' : 'rgba(9, 11, 14, 0.26)');
    cg.addColorStop(1, 'rgba(19, 23, 28, 0)');
    ctx.fillStyle = cg;
    ctx.beginPath();
    ctx.arc(x, y, rad, 0, Math.PI * 2);
    ctx.fill();

    // Roughness patch (polished epoxy sheen pockets vs matte spots)
    const rg = rCtx.createRadialGradient(x, y, 2, x, y, rad);
    rg.addColorStop(0, bright ? 'rgba(42, 42, 42, 0.42)' : 'rgba(138, 138, 138, 0.38)');
    rg.addColorStop(1, 'rgba(92, 92, 92, 0)');
    rCtx.fillStyle = rg;
    rCtx.beginPath();
    rCtx.arc(x, y, rad, 0, Math.PI * 2);
    rCtx.fill();
  }

  // Subtle fine aggregate mineral speckle
  for (let i = 0; i < 4000; i++) {
    const x = hash2d(i, 71) * size;
    const y = hash2d(i, 97) * size;
    const v = 16 + Math.floor(hash2d(i, 103) * 18);
    ctx.fillStyle = `rgba(${v + 4}, ${v + 6}, ${v + 10}, 0.35)`;
    ctx.fillRect(x, y, 1.5, 1.5);
  }

  // Clean architectural concrete expansion joints (2x2 slab grid)
  [0, size / 2].forEach((pos) => {
    ctx.fillStyle = '#090b0d';
    ctx.fillRect(pos, 0, 3, size);
    ctx.fillRect(0, pos, size, 3);

    hCtx.fillStyle = '#181818';
    hCtx.fillRect(pos, 0, 4, size);
    hCtx.fillRect(0, pos, size, 4);

    rCtx.fillStyle = '#e0e0e0';
    rCtx.fillRect(pos, 0, 4, size);
    rCtx.fillRect(0, pos, size, 4);
  });

  return {
    color: configureCanvasTexture(colorCanvas, true, maxAnisotropy, 12, 12),
    normal: heightCanvasToNormalTexture(heightCanvas, 1.5, maxAnisotropy, 12, 12),
    roughness: configureCanvasTexture(roughCanvas, false, maxAnisotropy, 12, 12),
  };
}

/**
 * Fine CNC coilover body thread normal map.
 */
function createThreadNormal(maxAnisotropy: number): THREE.DataTexture {
  const size = 256;
  const canvas = document.createElement('canvas');
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext('2d')!;

  for (let y = 0; y < size; y++) {
    const wave = Math.sin((y / size) * Math.PI * 44) * 0.5 + 0.5;
    const v = Math.round(35 + wave * 200);
    ctx.fillStyle = `rgb(${v}, ${v}, ${v})`;
    ctx.fillRect(0, y, size, 1);
  }
  return heightCanvasToNormalTexture(canvas, 2.2, maxAnisotropy, 1, 2);
}

/**
 * Precision engraved center hub cap emblem ("WICKLEIN · 98744").
 */
function createHubCapTexture(maxAnisotropy: number): THREE.CanvasTexture {
  const size = 512;
  const canvas = document.createElement('canvas');
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext('2d')!;
  const cx = size / 2;
  const cy = size / 2;

  const bg = ctx.createRadialGradient(cx, cy, 12, cx, cy, size * 0.5);
  bg.addColorStop(0, '#232931');
  bg.addColorStop(0.7, '#111418');
  bg.addColorStop(0.92, '#2a313a');
  bg.addColorStop(1, '#15191f');
  ctx.fillStyle = bg;
  ctx.fillRect(0, 0, size, size);

  // Fine radial machined sheen rings
  for (let r = 24; r < size * 0.42; r += 3) {
    ctx.strokeStyle = 'rgba(255,255,255,0.035)';
    ctx.lineWidth = 1;
    ctx.beginPath();
    ctx.arc(cx, cy, r, 0, Math.PI * 2);
    ctx.stroke();
  }

  ctx.strokeStyle = '#e06d2b';
  ctx.lineWidth = 11;
  ctx.beginPath();
  ctx.arc(cx, cy, size * 0.43, 0, Math.PI * 2);
  ctx.stroke();

  ctx.strokeStyle = 'rgba(242, 239, 233, 0.42)';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.arc(cx, cy, size * 0.365, 0, Math.PI * 2);
  ctx.stroke();

  // Precision milled "W" monogram
  ctx.strokeStyle = '#f2efe9';
  ctx.lineWidth = 17;
  ctx.lineCap = 'round';
  ctx.lineJoin = 'round';
  ctx.beginPath();
  ctx.moveTo(cx - 88, cy - 52);
  ctx.lineTo(cx - 48, cy + 56);
  ctx.lineTo(cx, cy - 22);
  ctx.lineTo(cx + 48, cy + 56);
  ctx.lineTo(cx + 88, cy - 52);
  ctx.stroke();

  ctx.fillStyle = '#d4d0c8';
  ctx.font = '600 22px monospace';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText('WICKLEIN · 98744', cx, cy + 124);
  ctx.fillStyle = '#e06d2b';
  ctx.font = '600 18px monospace';
  ctx.fillText('SCHWARZATAL', cx, cy - 122);

  return configureCanvasTexture(canvas, true, maxAnisotropy);
}

/**
 * High-resolution rotary alignment turntable faceplate (0°–360° degree scale).
 */
function createPlinthDialTexture(maxAnisotropy: number): THREE.CanvasTexture {
  const size = 1024;
  const canvas = document.createElement('canvas');
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext('2d')!;
  const cx = size / 2;
  const cy = size / 2;

  const grad = ctx.createRadialGradient(cx, cy, 40, cx, cy, size * 0.5);
  grad.addColorStop(0, '#1a1f25');
  grad.addColorStop(0.62, '#111519');
  grad.addColorStop(0.92, '#20262e');
  grad.addColorStop(1, '#0d1014');
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, size, size);

  // Subtle machined radial lines
  for (let r = 80; r < size * 0.48; r += 4) {
    ctx.strokeStyle = 'rgba(255,255,255,0.018)';
    ctx.lineWidth = 1;
    ctx.beginPath();
    ctx.arc(cx, cy, r, 0, Math.PI * 2);
    ctx.stroke();
  }

  [0.24, 0.35, 0.41, 0.472].forEach((ratio, idx) => {
    ctx.strokeStyle =
      idx === 2 ? 'rgba(224, 109, 43, 0.55)' : 'rgba(242, 239, 233, 0.14)';
    ctx.lineWidth = idx === 2 ? 2.5 : 1.5;
    ctx.beginPath();
    ctx.arc(cx, cy, size * ratio, 0, Math.PI * 2);
    ctx.stroke();
  });

  // 144 fine alignment ticks + major cardinal angles
  for (let i = 0; i < 144; i++) {
    const angle = (i / 144) * Math.PI * 2;
    const isCardinal = i % 36 === 0;
    const isMajor = i % 12 === 0;
    const inner = size * (isCardinal ? 0.395 : isMajor ? 0.422 : 0.444);
    const outer = size * 0.468;

    ctx.strokeStyle = isCardinal
      ? 'rgba(224, 109, 43, 0.95)'
      : isMajor
        ? 'rgba(242, 239, 233, 0.45)'
        : 'rgba(242, 239, 233, 0.16)';
    ctx.lineWidth = isCardinal ? 3.5 : isMajor ? 2 : 1.1;
    ctx.beginPath();
    ctx.moveTo(cx + Math.cos(angle) * inner, cy + Math.sin(angle) * inner);
    ctx.lineTo(cx + Math.cos(angle) * outer, cy + Math.sin(angle) * outer);
    ctx.stroke();
  }

  ctx.strokeStyle = 'rgba(242, 239, 233, 0.09)';
  ctx.lineWidth = 1.4;
  ctx.beginPath();
  ctx.moveTo(cx - size * 0.34, cy);
  ctx.lineTo(cx + size * 0.34, cy);
  ctx.moveTo(cx, cy - size * 0.34);
  ctx.lineTo(cx, cy + size * 0.34);
  ctx.stroke();

  return configureCanvasTexture(canvas, true, maxAnisotropy);
}

/**
 * Soft radial contact shadow map grounding the turntable plinth on the workshop floor.
 */
function createContactShadowTexture(): THREE.CanvasTexture {
  const size = 512;
  const canvas = document.createElement('canvas');
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext('2d')!;
  const cx = size / 2;
  const cy = size / 2;

  const grad = ctx.createRadialGradient(cx, cy, size * 0.16, cx, cy, size * 0.5);
  grad.addColorStop(0, 'rgba(0, 0, 0, 0.88)');
  grad.addColorStop(0.55, 'rgba(0, 0, 0, 0.45)');
  grad.addColorStop(0.84, 'rgba(0, 0, 0, 0.12)');
  grad.addColorStop(1, 'rgba(0, 0, 0, 0.0)');
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, size, size);

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.needsUpdate = true;
  return tex;
}

/**
 * Soft circular volumetric dust mote sprite for subtle studio depth parallax.
 */
function createDustSpriteTexture(): THREE.CanvasTexture {
  const size = 64;
  const canvas = document.createElement('canvas');
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext('2d')!;
  const cx = size / 2;
  const cy = size / 2;

  const grad = ctx.createRadialGradient(cx, cy, 0, cx, cy, size * 0.5);
  grad.addColorStop(0, 'rgba(255, 240, 220, 0.9)');
  grad.addColorStop(0.35, 'rgba(240, 210, 180, 0.35)');
  grad.addColorStop(1, 'rgba(255, 240, 220, 0)');
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, size, size);

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.needsUpdate = true;
  return tex;
}

export function createProceduralTextureSet(maxAnisotropy: number): ProceduralTextureSet {
  const rotor = createRotorTextureSuite(maxAnisotropy);
  const brushed = createBrushedMetalSuite(maxAnisotropy);
  const powderCoatNormalMap = createPowderCoatNormal(maxAnisotropy);
  const tire = createTireTextureSuite(maxAnisotropy);
  const floor = createEpoxyFloorSuite(maxAnisotropy);
  const threadNormalMap = createThreadNormal(maxAnisotropy);
  const hubCapMap = createHubCapTexture(maxAnisotropy);
  const plinthDialMap = createPlinthDialTexture(maxAnisotropy);
  const contactShadowMap = createContactShadowTexture();
  const dustSpriteMap = createDustSpriteTexture();

  return {
    rotorColorMap: rotor.color,
    rotorNormalMap: rotor.normal,
    rotorRoughnessMap: rotor.roughness,
    brushedMetalMap: brushed.color,
    brushedNormalMap: brushed.normal,
    powderCoatNormalMap,
    tireColorMap: tire.color,
    tireNormalMap: tire.normal,
    tireRoughnessMap: tire.roughness,
    floorColorMap: floor.color,
    floorNormalMap: floor.normal,
    floorRoughnessMap: floor.roughness,
    threadNormalMap,
    hubCapMap,
    plinthDialMap,
    contactShadowMap,
    dustSpriteMap,
    dispose: () => {
      rotor.color.dispose();
      rotor.normal.dispose();
      rotor.roughness.dispose();
      brushed.color.dispose();
      brushed.normal.dispose();
      powderCoatNormalMap.dispose();
      tire.color.dispose();
      tire.normal.dispose();
      tire.roughness.dispose();
      floor.color.dispose();
      floor.normal.dispose();
      floor.roughness.dispose();
      threadNormalMap.dispose();
      hubCapMap.dispose();
      plinthDialMap.dispose();
      contactShadowMap.dispose();
      dustSpriteMap.dispose();
    },
  };
}
