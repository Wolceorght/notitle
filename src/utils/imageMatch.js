/**
 * 纯前端原画近似比对：
 * 1. 自动裁剪四周纯色留边（兼容 512x512 带白/灰边的图与裁边后的灰机 wiki 原画）；
 * 2. 提取 16x16 RGB 归一化互相关 (NCC)、64-bit 差异哈希 (dHash) 与 64-bin 色彩直方图交集；
 * 3. 在整图裁边区域与中心裁剪区域上取最高相似度，兼顾不同宽高比版本。
 */

const refSignatureCache = new Map();

function loadImage(src) {
  return new Promise((resolve, reject) => {
    const img = new Image();
    img.crossOrigin = 'anonymous';
    img.onload = () => resolve(img);
    img.onerror = reject;
    img.src = src;
  });
}

function detectContentBounds(img) {
  const sampleSize = 128;
  const c = document.createElement('canvas');
  c.width = sampleSize;
  c.height = sampleSize;
  const ctx = c.getContext('2d', { willReadFrequently: true });
  ctx.drawImage(img, 0, 0, sampleSize, sampleSize);
  const { data } = ctx.getImageData(0, 0, sampleSize, sampleSize);

  const isUniformColumn = (x) => {
    let rSum = 0, gSum = 0, bSum = 0;
    let rSq = 0, gSq = 0, bSq = 0;
    let transparentCount = 0;
    for (let y = 0; y < sampleSize; y++) {
      const idx = (y * sampleSize + x) * 4;
      const a = data[idx + 3];
      if (a < 20) {
        transparentCount++;
        continue;
      }
      const r = data[idx], g = data[idx + 1], b = data[idx + 2];
      rSum += r; gSum += g; bSum += b;
      rSq += r * r; gSq += g * g; bSq += b * b;
    }
    const n = sampleSize - transparentCount;
    if (n <= sampleSize * 0.2) return true;
    const varR = rSq / n - (rSum / n) ** 2;
    const varG = gSq / n - (gSum / n) ** 2;
    const varB = bSq / n - (bSum / n) ** 2;
    return Math.sqrt(Math.max(0, varR + varG + varB)) < 14;
  };

  const isUniformRow = (y) => {
    let rSum = 0, gSum = 0, bSum = 0;
    let rSq = 0, gSq = 0, bSq = 0;
    let transparentCount = 0;
    for (let x = 0; x < sampleSize; x++) {
      const idx = (y * sampleSize + x) * 4;
      const a = data[idx + 3];
      if (a < 20) {
        transparentCount++;
        continue;
      }
      const r = data[idx], g = data[idx + 1], b = data[idx + 2];
      rSum += r; gSum += g; bSum += b;
      rSq += r * r; gSq += g * g; bSq += b * b;
    }
    const n = sampleSize - transparentCount;
    if (n <= sampleSize * 0.2) return true;
    const varR = rSq / n - (rSum / n) ** 2;
    const varG = gSq / n - (gSum / n) ** 2;
    const varB = bSq / n - (bSum / n) ** 2;
    return Math.sqrt(Math.max(0, varR + varG + varB)) < 14;
  };

  const maxTrim = Math.floor(sampleSize * 0.28);
  let left = 0;
  let right = sampleSize - 1;
  let top = 0;
  let bottom = sampleSize - 1;

  while (left < maxTrim && isUniformColumn(left)) left++;
  while (right > sampleSize - 1 - maxTrim && isUniformColumn(right)) right--;
  while (top < maxTrim && isUniformRow(top)) top++;
  while (bottom > sampleSize - 1 - maxTrim && isUniformRow(bottom)) bottom--;

  const sx = (left / sampleSize) * img.width;
  const sy = (top / sampleSize) * img.height;
  const sw = Math.max(1, ((right - left + 1) / sampleSize) * img.width);
  const sh = Math.max(1, ((bottom - top + 1) / sampleSize) * img.height);

  return { sx, sy, sw, sh };
}

function extractRegionFeatures(img, sx, sy, sw, sh) {
  // 1. 16x16 RGB 向量（用于归一化互相关）和 64-bin 色彩直方图
  const grid = 16;
  const c16 = document.createElement('canvas');
  c16.width = grid;
  c16.height = grid;
  const ctx16 = c16.getContext('2d', { willReadFrequently: true });
  ctx16.drawImage(img, sx, sy, sw, sh, 0, 0, grid, grid);
  const d16 = ctx16.getImageData(0, 0, grid, grid).data;

  const rgbVec = new Float32Array(grid * grid * 3);
  const hist = new Float32Array(64);
  const totalPixels = grid * grid;

  for (let i = 0; i < totalPixels; i++) {
    const r = d16[i * 4];
    const g = d16[i * 4 + 1];
    const b = d16[i * 4 + 2];
    rgbVec[i * 3] = r;
    rgbVec[i * 3 + 1] = g;
    rgbVec[i * 3 + 2] = b;

    const rBin = Math.min(3, r >> 6);
    const gBin = Math.min(3, g >> 6);
    const bBin = Math.min(3, b >> 6);
    hist[(rBin << 4) | (gBin << 2) | bBin] += 1 / totalPixels;
  }

  // 2. 9x8 灰度图计算 64-bit dHash
  const c98 = document.createElement('canvas');
  c98.width = 9;
  c98.height = 8;
  const ctx98 = c98.getContext('2d', { willReadFrequently: true });
  ctx98.drawImage(img, sx, sy, sw, sh, 0, 0, 9, 8);
  const d98 = ctx98.getImageData(0, 0, 9, 8).data;

  const gray = new Float32Array(72);
  for (let i = 0; i < 72; i++) {
    gray[i] = 0.299 * d98[i * 4] + 0.587 * d98[i * 4 + 1] + 0.114 * d98[i * 4 + 2];
  }

  const dhash = new Uint8Array(64);
  let bitIdx = 0;
  for (let y = 0; y < 8; y++) {
    for (let x = 0; x < 8; x++) {
      dhash[bitIdx++] = gray[y * 9 + x] > gray[y * 9 + x + 1] ? 1 : 0;
    }
  }

  return { rgbVec, hist, dhash };
}

function buildSignature(img) {
  const { sx, sy, sw, sh } = detectContentBounds(img);
  const full = extractRegionFeatures(img, sx, sy, sw, sh);

  // 额外提取中心 78% 区域，增强对宽幅/裁切差异的容忍度
  const padX = sw * 0.11;
  const padY = sh * 0.11;
  const center = extractRegionFeatures(
    img,
    sx + padX,
    sy + padY,
    Math.max(1, sw - padX * 2),
    Math.max(1, sh - padY * 2)
  );

  // 额外按参考图常见 3:4 竖幅比例从中心截取，适配横幅完整原画
  const targetRatio = 0.76;
  const currentRatio = sw / sh;
  let cropX = sx, cropY = sy, cropW = sw, cropH = sh;
  if (currentRatio > targetRatio) {
    cropW = sh * targetRatio;
    cropX = sx + (sw - cropW) / 2;
  } else {
    cropH = sw / targetRatio;
    cropY = sy + (sh - cropH) / 2;
  }
  const portrait = extractRegionFeatures(img, cropX, cropY, Math.max(1, cropW), Math.max(1, cropH));

  return { full, center, portrait };
}

function compareFeatures(a, b) {
  // 1. RGB 归一化互相关 (映射到 0..1)
  let meanA = 0, meanB = 0;
  const len = a.rgbVec.length;
  for (let i = 0; i < len; i++) {
    meanA += a.rgbVec[i];
    meanB += b.rgbVec[i];
  }
  meanA /= len;
  meanB /= len;

  let cov = 0, varA = 0, varB = 0;
  for (let i = 0; i < len; i++) {
    const da = a.rgbVec[i] - meanA;
    const db = b.rgbVec[i] - meanB;
    cov += da * db;
    varA += da * da;
    varB += db * db;
  }
  const nccRaw = varA > 1e-6 && varB > 1e-6 ? cov / Math.sqrt(varA * varB) : 0;
  const nccScore = Math.max(0, (nccRaw + 1) / 2);

  // 2. dHash 相似度 (0..1)
  let sameBits = 0;
  for (let i = 0; i < 64; i++) {
    if (a.dhash[i] === b.dhash[i]) sameBits++;
  }
  const dhashScore = sameBits / 64;

  // 3. 色彩直方图交集 (0..1)
  let histIntersection = 0;
  for (let i = 0; i < 64; i++) {
    histIntersection += Math.min(a.hist[i], b.hist[i]);
  }

  return 0.45 * nccScore + 0.30 * dhashScore + 0.25 * histIntersection;
}

async function getReferenceSignature(refUrl) {
  if (refSignatureCache.has(refUrl)) {
    return refSignatureCache.get(refUrl);
  }
  const img = await loadImage(refUrl);
  const sig = buildSignature(img);
  refSignatureCache.set(refUrl, sig);
  return sig;
}

/**
 * 判断上传图片是否与参考原画大致一致。
 */
export async function isArtMatching(uploadedUrl, referenceUrl, threshold = 0.72) {
  if (!uploadedUrl || !referenceUrl) return false;
  try {
    const [uploadedImg, refSig] = await Promise.all([
      loadImage(uploadedUrl),
      getReferenceSignature(referenceUrl)
    ]);
    const uploadSig = buildSignature(uploadedImg);

    const scores = [
      compareFeatures(uploadSig.full, refSig.full),
      compareFeatures(uploadSig.center, refSig.center),
      compareFeatures(uploadSig.portrait, refSig.full),
      compareFeatures(uploadSig.full, refSig.portrait)
    ];

    const bestScore = Math.max(...scores);
    return bestScore >= threshold;
  } catch {
    return false;
  }
}
