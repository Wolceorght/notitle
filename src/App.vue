<script setup>
import { computed, onBeforeUnmount, reactive, ref } from 'vue';
import MinionCard from '@/components/MinionCard.vue';
import { LEVELS } from '@/data/levels.js';
import { BANNER_ORDER, CLASS_ORDER, RARITY_ORDER } from '@/data/cardConstants.js';
import { validateLevelSubmission } from '@/utils/validator.js';

const levelIndex = ref(0);
const isCompleted = ref(false);
const editingField = ref(null);
const isShaking = ref(false);
const isChecking = ref(false);
const fileInputRef = ref(null);

const currentLevel = computed(() => LEVELS[levelIndex.value]);

const cardState = reactive({
  name: '',
  cost: '',
  attack: '',
  health: '',
  text: '',
  race: '',
  cardClass: 'neutral',
  rarity: 'free',
  banner: 'none',
  dragon: false,
  emblem: 'none',
  builtinCardArtUrl: null,
  uploadedArtUrl: ''
});

function revokeUploadedArt() {
  if (cardState.uploadedArtUrl && cardState.uploadedArtUrl.startsWith('blob:')) {
    URL.revokeObjectURL(cardState.uploadedArtUrl);
  }
}

function loadLevel(idx) {
  revokeUploadedArt();
  levelIndex.value = idx;
  editingField.value = null;
  const init = LEVELS[idx].initial;
  Object.assign(cardState, {
    name: init.name,
    cost: init.cost,
    attack: init.attack,
    health: init.health,
    text: init.text,
    race: init.race,
    cardClass: init.cardClass,
    rarity: init.rarity,
    banner: init.banner,
    dragon: init.dragon,
    emblem: init.emblem,
    builtinCardArtUrl: init.builtinCardArtUrl,
    uploadedArtUrl: ''
  });
}

loadLevel(0);

onBeforeUnmount(() => {
  revokeUploadedArt();
});

function cycleValue(list, current) {
  const i = list.indexOf(current);
  return list[(i + 1) % list.length];
}

function handleActivateRegion(region) {
  if (isCompleted.value) return;

  switch (region) {
    case 'cost':
    case 'attack':
    case 'health':
    case 'name':
    case 'text':
    case 'race':
      editingField.value = region;
      break;
    case 'rarity':
      editingField.value = null;
      cardState.rarity = cycleValue(RARITY_ORDER, cardState.rarity);
      break;
    case 'class':
      editingField.value = null;
      cardState.cardClass = cycleValue(CLASS_ORDER, cardState.cardClass);
      break;
    case 'banner':
      editingField.value = null;
      cardState.banner = cycleValue(BANNER_ORDER, cardState.banner);
      break;
    case 'dragon':
      editingField.value = null;
      cardState.dragon = !cardState.dragon;
      break;
    case 'art':
      editingField.value = null;
      if (fileInputRef.value) {
        fileInputRef.value.value = '';
        fileInputRef.value.click();
      }
      break;
  }
}

function handleUpdateField({ field, value }) {
  cardState[field] = value;
}

function handleFinishEdit() {
  editingField.value = null;
}

function handleArtFileChange(e) {
  const file = e.target.files && e.target.files[0];
  if (!file) return;
  revokeUploadedArt();
  cardState.uploadedArtUrl = URL.createObjectURL(file);
}

let shakeTimer = null;
function triggerWrongFeedback() {
  isShaking.value = false;
  clearTimeout(shakeTimer);
  requestAnimationFrame(() => {
    isShaking.value = true;
    shakeTimer = setTimeout(() => {
      isShaking.value = false;
    }, 360);
  });
}

async function handleSubmit() {
  if (isChecking.value || isCompleted.value) return;
  editingField.value = null;
  isChecking.value = true;

  try {
    const ok = await validateLevelSubmission(cardState, currentLevel.value);
    if (ok) {
      if (levelIndex.value + 1 < LEVELS.length) {
        loadLevel(levelIndex.value + 1);
      } else {
        isCompleted.value = true;
      }
    } else {
      triggerWrongFeedback();
    }
  } finally {
    isChecking.value = false;
  }
}

function handleRestart() {
  isCompleted.value = false;
  loadLevel(0);
}
</script>

<template>
  <main class="page">
    <section class="center-stage">
      <div class="card-holder" :class="{ shake: isShaking }">
        <MinionCard
          :card="cardState"
          :unlocked="currentLevel.unlocked"
          :editing-field="editingField"
          @activate-region="handleActivateRegion"
          @update-field="handleUpdateField"
          @finish-edit="handleFinishEdit"
        />
      </div>

      <div v-if="!isCompleted" class="action-area">
        <button
          type="button"
          class="submit-btn"
          :class="{ shake: isShaking }"
          :disabled="isChecking"
          @click="handleSubmit"
        >
          提交
        </button>
      </div>

      <div v-else class="victory-area">
        <p class="victory-title">恭喜通关</p>
        <button type="button" class="submit-btn" @click="handleRestart">重新开始</button>
      </div>
    </section>

    <footer class="wiki-footer">
      可能会用到的网页：<a
        href="https://hearthstone.huijiwiki.com/wiki/"
        target="_blank"
        rel="noopener noreferrer"
      >https://hearthstone.huijiwiki.com/wiki/</a>
    </footer>

    <input
      ref="fileInputRef"
      type="file"
      accept="image/*"
      class="hidden-file-input"
      @change="handleArtFileChange"
    />
  </main>
</template>

<style scoped>
.page {
  width: 100%;
  height: 100%;
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: space-between;
  padding: 20px 16px 18px;
}

.center-stage {
  flex: 1;
  width: 100%;
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  gap: 18px;
}

.card-holder {
  display: flex;
  align-items: center;
  justify-content: center;
}

.action-area,
.victory-area {
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 10px;
}

.victory-title {
  font-size: 20px;
  font-weight: 600;
  color: #3a2f24;
  letter-spacing: 0.06em;
}

.submit-btn {
  min-width: 112px;
  height: 40px;
  padding: 0 28px;
  border: 1px solid #cfc6b8;
  border-radius: 8px;
  background-color: #ffffff;
  color: #2b2520;
  font-size: 16px;
  font-weight: 500;
  cursor: pointer;
  transition: background-color 0.15s ease, border-color 0.15s ease, transform 0.1s ease;
}

.submit-btn:hover:not(:disabled) {
  background-color: #f1ece3;
  border-color: #b8ac99;
}

.submit-btn:active:not(:disabled) {
  transform: translateY(1px);
}

.submit-btn:disabled {
  opacity: 0.6;
  cursor: default;
}

.wiki-footer {
  font-size: 13px;
  color: #6b6359;
  text-align: center;
  line-height: 1.5;
}

.wiki-footer a {
  color: #4f463c;
  text-decoration: underline;
  text-underline-offset: 2px;
}

.wiki-footer a:hover {
  color: #1f1a15;
}

.hidden-file-input {
  position: fixed;
  width: 0;
  height: 0;
  opacity: 0;
  pointer-events: none;
}

@keyframes subtle-shake {
  0%, 100% {
    transform: translateX(0);
  }
  20% {
    transform: translateX(-6px);
  }
  40% {
    transform: translateX(6px);
  }
  60% {
    transform: translateX(-4px);
  }
  80% {
    transform: translateX(4px);
  }
}

.shake {
  animation: subtle-shake 0.34s ease;
}
</style>
