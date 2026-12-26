<script setup>
import { nextTick, onMounted, onBeforeUnmount, ref, watch } from 'vue';
import { snapdom } from '@zumer/snapdom';
import { fitMinionIllustration } from '@/utils/illustrationBounds.js';
import { formatCardText, strLength } from '@/utils/cardTextParser.js';

const props = defineProps({
  card: {
    type: Object,
    required: true
  },
  unlocked: {
    type: Object,
    required: true
  },
  editingField: {
    type: String,
    default: null
  }
});

const emit = defineEmits(['activate-region', 'update-field', 'finish-edit']);

const stageRef = ref(null);
const illuCanvasRef = ref(null);
const frameCanvasRef = ref(null);
const textCanvasRef = ref(null);
const hiddenRef = ref(null);
const inlineInputRef = ref(null);

const imgModules = import.meta.glob('@/assets/img/*.png');
const imgCache = new Map();
const imgLoading = new Map();

async function getImg(name) {
  if (imgCache.has(name)) {
    return imgCache.get(name);
  }
  if (imgLoading.has(name)) {
    return imgLoading.get(name);
  }

  const promise = (async () => {
    for (const path in imgModules) {
      const match = path.match(/([^/]+)\.png$/);
      if (match && match[1] === name) {
        const mod = await imgModules[path]();
        const element = await loadImage(mod.default);
        imgCache.set(name, element);
        imgLoading.delete(name);
        return element;
      }
    }
    imgLoading.delete(name);
    throw new Error(`Missing image asset: ${name}`);
  })();

  imgLoading.set(name, promise);
  return promise;
}

function loadImage(src) {
  return new Promise((resolve, reject) => {
    const image = new Image();
    image.onload = () => resolve(image);
    image.onerror = reject;
    image.src = src;
  });
}

let fontsReady = false;
async function ensureFonts() {
  if (fontsReady) return;
  if (document.fonts) {
    await Promise.allSettled([
      document.fonts.load("114px 'AR LisuGB Medium'", '0123456789鱼人袭击者'),
      document.fonts.load("400 30px 'BlizzardGlobal'", '冲锋嘲讽战吼'),
      document.fonts.load("700 30px 'BlizzardGlobal'", '冲锋嘲讽战吼')
    ]);
    await document.fonts.ready;
  }
  fontsReady = true;
}

async function drawEmblem(fctx, hasRacePlaque, emblemName) {
  const w = 540;
  const h = 670;
  const c1 = document.createElement('canvas');
  const c2 = document.createElement('canvas');
  c1.width = c2.width = w;
  c1.height = c2.height = h;
  const ctx1 = c1.getContext('2d');
  const ctx2 = c2.getContext('2d');

  const y = hasRacePlaque ? -10 : 0;
  const emblem = await getImg(`emblem-${emblemName}`);

  ctx1.fillStyle = '#d9d9d9';
  ctx1.fillRect(0, 0, w, h);
  ctx1.globalCompositeOperation = 'destination-in';
  ctx1.drawImage(emblem, 0, y);

  fctx.globalAlpha = 0.95;
  fctx.globalCompositeOperation = 'color-burn';
  fctx.drawImage(c1, 0, 0);
  fctx.globalCompositeOperation = 'multiply';
  fctx.drawImage(emblem, 0, y);
  fctx.globalAlpha = 1;

  ctx2.fillStyle = '#585858';
  ctx2.fillRect(0, 0, w, h);
  ctx2.globalCompositeOperation = 'destination-in';
  ctx2.drawImage(emblem, 0, y);

  fctx.globalAlpha = 0.68;
  fctx.globalCompositeOperation = 'multiply';
  fctx.drawImage(emblem, 0, y);
  fctx.globalCompositeOperation = 'color-dodge';
  fctx.drawImage(c2, 0, 0);
  fctx.globalCompositeOperation = 'source-over';
  fctx.globalAlpha = 1;
}

async function drawFrame(fctx, card, editingField) {
  const w = 540;
  const h = 670;
  fctx.clearRect(0, 0, w, h);

  fctx.drawImage(await getImg(`minion-${card.cardClass}`), 0, 0);

  if (card.dragon) {
    fctx.drawImage(await getImg('minion-dragon'), 0, 0);
  }

  fctx.drawImage(await getImg('minion-text'), 0, 0);

  const showRacePlaque = card.race !== '' || editingField === 'race';
  if (showRacePlaque) {
    fctx.drawImage(await getImg('minion-race'), 0, 0);
  }

  if (card.rarity && card.rarity !== 'free') {
    fctx.drawImage(await getImg('minion-ra-base'), 0, 0);
    fctx.drawImage(await getImg(`minion-ra-${card.rarity}`), 0, 0);
  }

  if (card.emblem && card.emblem !== 'none') {
    await drawEmblem(fctx, showRacePlaque, card.emblem);
  }

  fctx.drawImage(await getImg('minion-name'), 0, 0);

  if (card.banner && card.banner !== 'none') {
    fctx.drawImage(await getImg(`ba-${card.banner}`), 0, 0);
  }

  // 随从牌的三围底座始终显示，方便玩家看到空缺并双击编辑
  fctx.drawImage(await getImg('cost'), 0, 0);
  fctx.drawImage(await getImg('minion-atk'), 0, 0);
  fctx.drawImage(await getImg('minion-hp'), 0, 0);
}

function drawStrokedNumber(tctx, str, size, x, y) {
  tctx.font = `${size}px 'AR LisuGB Medium'`;
  tctx.textAlign = 'center';
  tctx.textBaseline = 'middle';
  tctx.fillStyle = '#111';
  tctx.shadowColor = '#111';
  tctx.shadowBlur = navigator.userAgent.includes('Chrome') ? 3.2 : 3;

  for (let i = 0; i < 64; i++) {
    tctx.fillText(str, x, y);
  }

  tctx.fillStyle = '#fff';
  tctx.shadowColor = 'transparent';
  tctx.fillText(str, x, y);

  tctx.strokeStyle = '#111';
  tctx.lineWidth = 0.2;
  tctx.strokeText(str, x, y);
}

function drawRace(tctx, race) {
  if (!race) return;
  tctx.textAlign = 'center';
  tctx.textBaseline = 'middle';
  tctx.fillStyle = '#fff';
  tctx.strokeStyle = '#111';
  tctx.lineWidth = 4.5;
  tctx.font = "34.07px 'AR LisuGB Medium'";

  tctx.strokeText(race, 271.3, 603.1);
  tctx.fillText(race, 271.3, 603.1);

  if (!navigator.userAgent.includes('Safari') || navigator.userAgent.includes('Chrome')) {
    tctx.lineWidth = 0.2;
    tctx.strokeText(race, 271.3, 603.1);
  }
}

async function drawStrokedName(tctx, str) {
  const hidden = hiddenRef.value;
  if (!hidden) return;

  const ns = 'http://www.w3.org/2000/svg';
  const svg = document.createElementNS(ns, 'svg');
  const svgPath = document.createElementNS(ns, 'path');
  const svgText = document.createElementNS(ns, 'text');
  const svgTextPath = document.createElementNS(ns, 'textPath');
  const svgTextNode = document.createTextNode(str);

  const nameBox = document.createElement('div');
  const transformBox = document.createElement('div');

  const x = 98.57;
  let y = 349.56;
  const w = 340;
  const h = 70;
  const dy1 = 0.75;
  const dy2 = 0.25;
  let size = 37;

  const nameLength = strLength(str);
  for (let i = 0; i < nameLength; i++) {
    if (i < 18) continue;
    if (i < 22) {
      size *= 0.935;
      y -= dy1;
    } else {
      size *= 0.98;
      y -= dy2;
    }
  }

  svgPath.setAttribute('id', 'minion-name-path');
  svgPath.setAttribute('visibility', 'hidden');
  svgPath.setAttribute(
    'd',
    'M -165.0601 15.4342 c 0 0 27.869 12.5645 96.9358 -5.684 c 61.5273 -16.1543 118.6117 -20.1929 140.2876 -20.1929 c 21.5413 0 63.0082 3.1411 87.7807 20.1929'
  );

  svg.setAttribute('width', String(w));
  svg.setAttribute('height', String(h));
  svg.setAttribute('viewBox', `${-w / 2} ${-h / 2}, ${w}, ${h}`);

  const ua = navigator.userAgent;
  if (ua.includes('Safari') && !ua.includes('Chrome') && !ua.includes('Edge')) {
    transformBox.setAttribute(
      'style',
      'transform-style: preserve-3d; transform: perspective(100px) rotateX(3deg) rotateY(-1deg) skewX(5deg)'
    );
    nameBox.setAttribute('style', 'transform: perspective(100px)');
  } else {
    transformBox.setAttribute(
      'style',
      'transform-style: preserve-3d; transform: perspective(100px) rotateX(3deg) rotateY(-1deg)'
    );
  }

  svgText.setAttribute('letter-spacing', '.01em');
  svgText.setAttribute('dy', '6.67');
  svgText.setAttribute('transform', 'scale(1, 0.9) skewX(-2)');
  svgText.setAttribute('stroke-width', '5');
  svgText.setAttribute('text-anchor', 'middle');
  svgText.setAttribute('font-family', 'AR LisuGB Medium');
  svgText.setAttribute('font-size', String(size));
  svgText.setAttribute('fill', '#fff');
  svgText.setAttribute('stroke', '#000');
  svgText.setAttribute('stroke-linejoin', 'round');
  svgText.setAttribute('paint-order', 'stroke');

  svgTextPath.setAttribute('href', '#minion-name-path');
  svgTextPath.setAttribute('startOffset', '50%');

  svgTextPath.appendChild(svgTextNode);
  svgText.appendChild(svgTextPath);
  svg.appendChild(svgPath);
  svg.appendChild(svgText);
  transformBox.appendChild(svg);
  nameBox.appendChild(transformBox);
  hidden.appendChild(nameBox);

  try {
    const nameCanvas = await snapdom.toCanvas(nameBox, {
      width: w,
      height: h,
      dpr: 1,
      embedFonts: true,
      excludeFonts: {
        families: ['Inter', 'BlizzardGlobal']
      }
    });
    tctx.drawImage(nameCanvas, x, y);
  } finally {
    if (nameBox.parentNode === hidden) {
      hidden.removeChild(nameBox);
    }
  }
}

async function drawText(tctx, formattedHtml) {
  const hidden = hiddenRef.value;
  if (!hidden) return;

  const len = strLength(formattedHtml);
  if (len === 0) return;

  const sizeSteps = [
    { len: 50, size: 30.5 },
    { len: 70, size: 27.5 },
    { len: 90, size: 24 },
    { len: 118, size: 22.5 },
    { len: 160, size: 19.5 }
  ];

  let size = sizeSteps[sizeSteps.length - 1].size;
  let nextIndex = sizeSteps.length - 1;
  let isMin = true;

  for (let i = 0; i < sizeSteps.length; i++) {
    if (len <= sizeSteps[i].len) {
      size = sizeSteps[i].size;
      if (sizeSteps[i + 1]) {
        nextIndex = i + 1;
        isMin = false;
      } else {
        nextIndex = i;
        isMin = true;
      }
      break;
    }
  }

  const x = 121;
  const y = 454;
  const w = 300;
  const h = 128;

  const textBox = document.createElement('div');
  const leftShape = document.createElement('div');
  const rightShape = document.createElement('div');
  const textContent = document.createElement('p');

  textContent.innerHTML = formattedHtml;
  textContent.style.fontWeight = '400';
  textContent.style.fontFamily = 'BlizzardGlobal';
  textContent.style.letterSpacing = '.01em';
  textContent.style.lineBreak = 'strict';
  textContent.style.fontSize = `${size}px`;
  textContent.style.color = '#1e1710';
  textContent.style.whiteSpace = 'pre-wrap';
  textContent.style.lineHeight = '1.13';
  textContent.style.margin = '0';

  textContent.querySelectorAll('b').forEach((el) => {
    el.style.fontWeight = 'bold';
    el.style.lineHeight = 'inherit';
  });

  textBox.style.overflow = 'hidden';
  textBox.style.textAlign = 'center';
  textBox.style.width = `${w}px`;
  textBox.style.height = `${h}px`;

  leftShape.style.width = '128px';
  leftShape.style.height = '128px';
  leftShape.style.float = 'left';
  leftShape.style.shapeOutside = 'circle(50px at 0px 135px)';

  rightShape.style.width = '128px';
  rightShape.style.height = '128px';
  rightShape.style.float = 'right';
  rightShape.style.shapeOutside = 'circle(50px at 128px 135px)';

  textBox.appendChild(leftShape);
  textBox.appendChild(rightShape);
  textBox.appendChild(textContent);
  hidden.appendChild(textBox);

  try {
    const oldHeight = textContent.offsetHeight;
    textContent.style.marginTop = `${(h - oldHeight) / 2}px`;
    let newHeight = textContent.offsetHeight;

    while (newHeight > h && !isMin) {
      size = sizeSteps[nextIndex].size;
      if (nextIndex + 1 < sizeSteps.length) {
        nextIndex++;
      } else {
        isMin = true;
      }
      textContent.style.fontSize = `${size}px`;
      newHeight = textContent.offsetHeight;
    }

    if (oldHeight > newHeight) {
      textContent.style.transform = `translateY(${(oldHeight - newHeight) / 2}px)`;
    } else if (oldHeight < newHeight) {
      textContent.style.transform = `translateY(-${(newHeight - oldHeight) / 2}px)`;
    }

    const textCanvas = await snapdom.toCanvas(textBox, {
      width: w,
      height: h,
      dpr: 1,
      embedFonts: true,
      excludeFonts: {
        families: ['Inter', 'AR LisuGB Medium']
      }
    });
    tctx.drawImage(textCanvas, x, y);
  } finally {
    if (textBox.parentNode === hidden) {
      hidden.removeChild(textBox);
    }
  }
}

async function drawTexts(tctx, card, editingField) {
  const w = 540;
  const h = 670;
  tctx.clearRect(0, 0, w, h);

  if (card.cost !== '' && editingField !== 'cost') {
    drawStrokedNumber(tctx, card.cost, 114, 112, 123);
  }
  if (card.attack !== '' && editingField !== 'attack') {
    drawStrokedNumber(tctx, card.attack, 106.7, 118, 592);
  }
  if (card.health !== '' && editingField !== 'health') {
    drawStrokedNumber(tctx, card.health, 106.7, 432, 594);
  }
  if (card.race !== '' && editingField !== 'race') {
    drawRace(tctx, card.race);
  }
  if (card.name !== '' && editingField !== 'name') {
    await drawStrokedName(tctx, card.name);
  }
  if (card.text !== '' && editingField !== 'text') {
    const html = formatCardText(card.text);
    if (strLength(html) > 0) {
      await drawText(tctx, html);
    }
  }
}

async function drawIllustration(ictx, card) {
  const w = 540;
  const h = 670;
  ictx.clearRect(0, 0, w, h);

  const artUrl = card.uploadedArtUrl || card.builtinCardArtUrl;
  if (!artUrl) return;

  const isUploaded = Boolean(card.uploadedArtUrl);
  const illu = await loadImage(artUrl);

  const c1 = document.createElement('canvas');
  c1.width = w;
  c1.height = h;
  const ctx1 = c1.getContext('2d');

  ctx1.beginPath();
  ctx1.ellipse(271, 243, 163, 117, Math.PI / 2, 0, Math.PI * 2);
  ctx1.fillStyle = '#fff';
  ctx1.fill();

  ictx.clearRect(0, 0, w, h);
  ictx.globalCompositeOperation = 'source-over';
  ictx.drawImage(c1, 0, 0);
  ictx.globalCompositeOperation = 'source-in';
  ictx.imageSmoothingQuality = 'high';

  if (isUploaded) {
    const fit = fitMinionIllustration(illu.width, illu.height);
    ictx.save();
    ictx.translate(fit.offsetX, fit.offsetY);
    ictx.scale(fit.scale, fit.scale);
    ictx.drawImage(illu, 0, 0);
    ictx.restore();

    // 与 Card Generator 一致的椭圆内阴影
    const c2 = document.createElement('canvas');
    c2.width = w;
    c2.height = h;
    const ctx2 = c2.getContext('2d');
    ctx2.fillStyle = '#000';
    ctx2.fillRect(0, 0, w, h);
    ctx2.globalCompositeOperation = 'destination-out';
    ctx2.drawImage(c1, 0, 0);
    ctx2.globalCompositeOperation = 'source-over';
    ctx2.shadowColor = '#000';
    ctx2.shadowBlur = 16;
    ctx2.drawImage(c2, 0, 0);

    ictx.globalCompositeOperation = 'source-atop';
    ictx.drawImage(c2, 0, 0);
  } else {
    // 1~8 关直接使用已对齐的 540x670 卡图原画区域
    ictx.drawImage(illu, 0, 0);
  }

  ictx.globalCompositeOperation = 'source-over';
}

let frameRenderId = 0;
let illuRenderId = 0;
let isMounted = false;

async function renderFrameAndText() {
  if (!isMounted || !frameCanvasRef.value || !textCanvasRef.value) return;
  const seq = ++frameRenderId;
  await ensureFonts();
  if (seq !== frameRenderId) return;

  const snapshot = { ...props.card };
  const editField = props.editingField;

  const fctx = frameCanvasRef.value.getContext('2d');
  const tctx = textCanvasRef.value.getContext('2d');

  // 使用离屏缓冲绘制完成后一次性落盘，防止异步重绘闪烁
  const offFrame = document.createElement('canvas');
  offFrame.width = 540;
  offFrame.height = 670;
  await drawFrame(offFrame.getContext('2d'), snapshot, editField);
  if (seq !== frameRenderId) return;
  fctx.clearRect(0, 0, 540, 670);
  fctx.drawImage(offFrame, 0, 0);

  const offText = document.createElement('canvas');
  offText.width = 540;
  offText.height = 670;
  await drawTexts(offText.getContext('2d'), snapshot, editField);
  if (seq !== frameRenderId) return;
  tctx.clearRect(0, 0, 540, 670);
  tctx.drawImage(offText, 0, 0);
}

async function renderArt() {
  if (!isMounted || !illuCanvasRef.value) return;
  const seq = ++illuRenderId;
  const snapshot = {
    uploadedArtUrl: props.card.uploadedArtUrl,
    builtinCardArtUrl: props.card.builtinCardArtUrl
  };
  const offIllu = document.createElement('canvas');
  offIllu.width = 540;
  offIllu.height = 670;
  await drawIllustration(offIllu.getContext('2d'), snapshot);
  if (seq !== illuRenderId) return;
  const ictx = illuCanvasRef.value.getContext('2d');
  ictx.clearRect(0, 0, 540, 670);
  ictx.drawImage(offIllu, 0, 0);
}

watch(
  () => [
    props.card.name,
    props.card.cost,
    props.card.attack,
    props.card.health,
    props.card.text,
    props.card.race,
    props.card.cardClass,
    props.card.rarity,
    props.card.banner,
    props.card.dragon,
    props.card.emblem,
    props.editingField
  ],
  () => {
    renderFrameAndText();
  }
);

watch(
  () => [props.card.uploadedArtUrl, props.card.builtinCardArtUrl],
  () => {
    renderArt();
  }
);

watch(
  () => props.editingField,
  async (val) => {
    if (val) {
      await nextTick();
      if (inlineInputRef.value) {
        inlineInputRef.value.focus();
        inlineInputRef.value.select();
      }
    }
  }
);

// 响应式缩放：确保 540x670 卡牌完整居中，同时为底部按钮和链接留足空间
const scale = ref(0.75);

function updateScale() {
  const maxW = window.innerWidth - 32;
  const maxH = window.innerHeight - 160;
  const s = Math.min(maxW / 540, maxH / 670, 0.82);
  scale.value = Math.max(0.38, s);
}

onMounted(() => {
  isMounted = true;
  updateScale();
  window.addEventListener('resize', updateScale);
  renderArt();
  renderFrameAndText();
});

onBeforeUnmount(() => {
  isMounted = false;
  window.removeEventListener('resize', updateScale);
});

/**
 * 在 540x670 卡牌坐标系内做精确命中判定。
 * 严格遵循知识锁：未解锁的交互区域返回 null（其中旗帜位与龙框位在未解锁时自然退化为普通卡框）。
 */
function hitTest(x, y) {
  const u = props.unlocked;

  // 1. 法力值水晶 (中心 112, 130)
  if (x >= 60 && x <= 164 && y >= 78 && y <= 184) {
    return u.stats ? 'cost' : null;
  }

  // 2. 攻击力 (左下剑与黄球)
  if (x >= 54 && x <= 168 && y >= 526 && y <= 650) {
    return u.stats ? 'attack' : null;
  }

  // 3. 生命值 (右下血滴)
  if (x >= 390 && x <= 474 && y >= 530 && y <= 650) {
    return u.stats ? 'health' : null;
  }

  // 4. 稀有度宝石槽 (中心 276, 426)
  if (x >= 246 && x <= 306 && y >= 402 && y <= 452) {
    if (u.rarity) return 'rarity';
    // 稀有度未解锁时，下方与描述框重叠的边缘归属描述框，其余无响应
    if (y >= 442 && u.text) return 'text';
    return null;
  }

  // 5. 种族栏 (底部横牌)
  if (x >= 166 && x <= 378 && y >= 582 && y <= 634) {
    return u.race ? 'race' : null;
  }

  // 6. 卡牌名称条带
  if (x >= 96 && x <= 448 && y >= 342 && y <= 416) {
    return u.name ? 'name' : null;
  }

  // 7. 卡牌描述框
  if (x >= 110 && x <= 432 && y >= 430 && y <= 582) {
    return u.text ? 'text' : null;
  }

  // 8. 原画椭圆区域
  const dx = (x - 271) / 117;
  const dy = (y - 243) / 163;
  if (dx * dx + dy * dy <= 1) {
    return u.art ? 'art' : null;
  }

  // 9. 旗帜位置（法力水晶正下方左侧）
  if (x >= 66 && x <= 158 && y > 184 && y <= 296) {
    if (u.banner) return 'banner';
    // 旗帜未解锁前，此处属于卡框
    return u.class && x >= 80 ? 'class' : null;
  }

  // 10. 龙框位置（原画上方与右上方外缘）
  const inDragonTop = x >= 160 && x <= 480 && y >= 34 && y <= 116;
  const inDragonRight = x >= 382 && x <= 486 && y >= 68 && y <= 268;
  if (inDragonTop || inDragonRight) {
    if (u.dragon) return 'dragon';
    // 龙框未解锁前，若点在卡框本体内则归属职业框
    if (u.class && x >= 80 && x <= 458 && y >= 100 && y <= 640) {
      return 'class';
    }
    return null;
  }

  // 11. 职业框（整个随从卡外框）
  if (x >= 80 && x <= 458 && y >= 100 && y <= 640) {
    return u.class ? 'class' : null;
  }

  return null;
}

function handleDblClick(e) {
  // 如果正在输入框内部双击选词，不要误触发切换
  if (e.target && (e.target.tagName === 'INPUT' || e.target.tagName === 'TEXTAREA')) {
    return;
  }
  const stage = stageRef.value;
  if (!stage) return;
  const rect = stage.getBoundingClientRect();
  const x = ((e.clientX - rect.left) / rect.width) * 540;
  const y = ((e.clientY - rect.top) / rect.height) * 670;
  const region = hitTest(x, y);
  if (region) {
    emit('activate-region', region);
  }
}

function onInputChange(field, value) {
  emit('update-field', { field, value });
}

function onSingleLineKeydown(e) {
  if (e.key === 'Enter' || e.key === 'Escape') {
    e.preventDefault();
    emit('finish-edit');
  }
}

function onTextKeydown(e) {
  if (e.key === 'Escape' || (e.key === 'Enter' && (e.ctrlKey || e.metaKey))) {
    e.preventDefault();
    emit('finish-edit');
  }
}

function onBlur() {
  emit('finish-edit');
}
</script>

<template>
  <div
    class="card-viewport"
    :style="{
      width: `${540 * scale}px`,
      height: `${670 * scale}px`
    }"
  >
    <div
      ref="stageRef"
      class="card-stage"
      :style="{ transform: `scale(${scale})` }"
      @dblclick="handleDblClick"
    >
      <canvas ref="illuCanvasRef" class="layer layer-illu" width="540" height="670"></canvas>
      <canvas ref="frameCanvasRef" class="layer layer-frame" width="540" height="670"></canvas>
      <canvas ref="textCanvasRef" class="layer layer-text" width="540" height="670"></canvas>

      <!-- 内联文本编辑器（仅在双击已解锁文本区域后出现） -->
      <input
        v-if="editingField === 'cost'"
        ref="inlineInputRef"
        type="text"
        inputmode="numeric"
        maxlength="3"
        class="inline-editor editor-stat editor-cost"
        :value="card.cost"
        @input="onInputChange('cost', $event.target.value)"
        @keydown="onSingleLineKeydown"
        @blur="onBlur"
      />

      <input
        v-if="editingField === 'attack'"
        ref="inlineInputRef"
        type="text"
        inputmode="numeric"
        maxlength="3"
        class="inline-editor editor-stat editor-attack"
        :value="card.attack"
        @input="onInputChange('attack', $event.target.value)"
        @keydown="onSingleLineKeydown"
        @blur="onBlur"
      />

      <input
        v-if="editingField === 'health'"
        ref="inlineInputRef"
        type="text"
        inputmode="numeric"
        maxlength="3"
        class="inline-editor editor-stat editor-health"
        :value="card.health"
        @input="onInputChange('health', $event.target.value)"
        @keydown="onSingleLineKeydown"
        @blur="onBlur"
      />

      <input
        v-if="editingField === 'name'"
        ref="inlineInputRef"
        type="text"
        maxlength="24"
        class="inline-editor editor-name"
        :value="card.name"
        @input="onInputChange('name', $event.target.value)"
        @keydown="onSingleLineKeydown"
        @blur="onBlur"
      />

      <input
        v-if="editingField === 'race'"
        ref="inlineInputRef"
        type="text"
        maxlength="12"
        class="inline-editor editor-race"
        :value="card.race"
        @input="onInputChange('race', $event.target.value)"
        @keydown="onSingleLineKeydown"
        @blur="onBlur"
      />

      <textarea
        v-if="editingField === 'text'"
        ref="inlineInputRef"
        maxlength="160"
        class="inline-editor editor-text"
        :value="card.text"
        @input="onInputChange('text', $event.target.value)"
        @keydown="onTextKeydown"
        @blur="onBlur"
      ></textarea>
    </div>

    <!-- snapdom 离屏测量与渲染容器 -->
    <div ref="hiddenRef" class="offscreen-hidden" aria-hidden="true"></div>
  </div>
</template>

<style scoped>
.card-viewport {
  position: relative;
  flex-shrink: 0;
}

.card-stage {
  position: relative;
  width: 540px;
  height: 670px;
  transform-origin: top left;
  cursor: default;
  touch-action: manipulation;
}

.layer {
  position: absolute;
  top: 0;
  left: 0;
  width: 540px;
  height: 670px;
  pointer-events: none;
}

.layer-illu {
  z-index: 1;
}

.layer-frame {
  z-index: 2;
}

.layer-text {
  z-index: 3;
}

.inline-editor {
  position: absolute;
  z-index: 10;
  outline: none;
  border: none;
  text-align: center;
  user-select: text;
}

.editor-stat {
  width: 96px;
  height: 96px;
  border-radius: 50%;
  background: rgba(0, 0, 0, 0.35);
  color: #ffffff;
  font-family: 'AR LisuGB Medium', sans-serif;
  font-size: 86px;
  line-height: 96px;
  text-shadow:
    -2px -2px 0 #111,
     2px -2px 0 #111,
    -2px  2px 0 #111,
     2px  2px 0 #111,
     0px  0px 6px #111;
  caret-color: #ffffff;
}

.editor-cost {
  left: 64px;
  top: 76px;
}

.editor-attack {
  left: 70px;
  top: 544px;
}

.editor-health {
  left: 384px;
  top: 546px;
}

.editor-name {
  left: 112px;
  top: 356px;
  width: 318px;
  height: 52px;
  border-radius: 8px;
  background: rgba(24, 18, 12, 0.48);
  color: #ffffff;
  font-family: 'AR LisuGB Medium', sans-serif;
  font-size: 32px;
  text-shadow:
    -1.5px -1.5px 0 #000,
     1.5px -1.5px 0 #000,
    -1.5px  1.5px 0 #000,
     1.5px  1.5px 0 #000;
  caret-color: #ffffff;
}

.editor-race {
  left: 175px;
  top: 583px;
  width: 194px;
  height: 40px;
  border-radius: 6px;
  background: rgba(24, 18, 12, 0.45);
  color: #ffffff;
  font-family: 'AR LisuGB Medium', sans-serif;
  font-size: 29px;
  text-shadow:
    -1.5px -1.5px 0 #111,
     1.5px -1.5px 0 #111,
    -1.5px  1.5px 0 #111,
     1.5px  1.5px 0 #111;
  caret-color: #ffffff;
}

.editor-text {
  left: 120px;
  top: 446px;
  width: 300px;
  height: 134px;
  padding: 10px 14px;
  border-radius: 8px;
  background: rgba(212, 198, 174, 0.94);
  color: #1e1710;
  font-family: 'BlizzardGlobal', sans-serif;
  font-size: 24px;
  line-height: 1.25;
  resize: none;
  caret-color: #1e1710;
}

.offscreen-hidden {
  position: fixed;
  left: -9999px;
  top: 0;
  pointer-events: none;
}
</style>
