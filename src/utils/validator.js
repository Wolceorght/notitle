import { isArtMatching } from '@/utils/imageMatch.js';

function toHalfWidth(str) {
  return str.replace(/[\uFF01-\uFF5E]/g, (ch) =>
    String.fromCharCode(ch.charCodeAt(0) - 0xfee0)
  );
}

export function normalizeStat(val) {
  if (val === null || val === undefined) return '';
  return toHalfWidth(String(val)).replace(/\s+/g, '').trim();
}

export function normalizeShortText(val) {
  if (!val) return '';
  return toHalfWidth(String(val)).replace(/\s+/g, '').trim();
}

/**
 * 规范化卡牌描述文本：
 * - 去除 HTML 标签、空白、换行与常见中英文标点括号
 * - 全角数字/字母/斜杠转半角
 * 从而兼容玩家手打或从灰机 wiki 复制时的标点、全半角与换行差异。
 */
export function normalizeCardDescription(val) {
  if (!val) return '';
  return toHalfWidth(String(val))
    .replace(/<\/?[bi]>/gi, '')
    .replace(/[\s\u3000]+/g, '')
    .replace(/[，,。\.：:；;！!？?、（）()【】\[\]“”"'‘’·\-—~～]/g, '')
    .trim();
}

export async function validateLevelSubmission(cardState, level) {
  const ans = level.answer;

  if (normalizeStat(cardState.cost) !== ans.cost) return false;
  if (normalizeStat(cardState.attack) !== ans.attack) return false;
  if (normalizeStat(cardState.health) !== ans.health) return false;

  if (normalizeShortText(cardState.name) !== normalizeShortText(ans.name)) return false;
  if (normalizeShortText(cardState.race) !== normalizeShortText(ans.race)) return false;

  if (cardState.cardClass !== ans.cardClass) return false;
  if (cardState.rarity !== ans.rarity) return false;
  if (cardState.banner !== ans.banner) return false;
  if (Boolean(cardState.dragon) !== Boolean(ans.dragon)) return false;

  const actualText = normalizeCardDescription(cardState.text);
  const validTexts = ans.texts.map((t) => normalizeCardDescription(t));
  if (!validTexts.includes(actualText)) return false;

  if (ans.referenceArtUrl) {
    if (!cardState.uploadedArtUrl) return false;
    const matched = await isArtMatching(cardState.uploadedArtUrl, ans.referenceArtUrl);
    if (!matched) return false;
  }

  return true;
}
