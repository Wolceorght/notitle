import { KEYWORD_ARRAY } from '@/data/cardConstants.js';

const keywordRegex = new RegExp(
  `(${KEYWORD_ARRAY
    .slice()
    .sort((a, b) => b.length - a.length)
    .map((item) => `(?:${item})`)
    .join('|')})`,
  'g'
);

const remarkRegex = /（(?!\d+）)[^）]*?）(?!：)/g;

export function strLength(str) {
  if (!str) return 0;
  let len = 0;
  const plain = str
    .replace(/<b>/g, '')
    .replace(/<\/b>/g, '')
    .replace(/<i>/g, '')
    .replace(/<\/i>/g, '');
  for (let i = 0; i < plain.length; i++) {
    len += plain.charCodeAt(i) > 127 ? 2 : 1;
  }
  return len;
}

function escapeHtml(str) {
  return str
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;');
}

/**
 * 将玩家输入的纯文本卡牌描述转换为渲染用的富文本（自动加粗关键词、斜体括号备注）。
 * 注意：刻意不自动修改可交易/锻造等旗帜状态，以保持游戏第 8 关机制考察。
 */
export function formatCardText(rawText) {
  if (!rawText) return '';
  let str = escapeHtml(rawText.replace(/\r\n?/g, '\n'));
  str = str.replace(keywordRegex, '<b>$1</b>');
  str = str.replace(remarkRegex, '<i>$&</i>');
  return str;
}
