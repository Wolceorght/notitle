import card01 from '@/assets/cards/01-murloc-raider.png';
import card02 from '@/assets/cards/02-river-crocolisk.png';
import card03 from '@/assets/cards/03-wolfrider.png';
import card04 from '@/assets/cards/04-oasis-snapjaw.png';
import card05 from '@/assets/cards/05-stranglethorn-tiger.png';
import card06 from '@/assets/cards/06-judicious-junior.png';
import card07 from '@/assets/cards/07-baron-geddon.png';
import card08 from '@/assets/cards/08-concert-promo-drake.png';

import ref09 from '@/assets/ref/09-voidlord-art.png';
import ref10 from '@/assets/ref/10-deathwing-art.png';
import ref11 from '@/assets/ref/11-snowfury-giant-art.png';

function makeUnlocked(keys) {
  const base = {
    stats: false,
    text: false,
    race: false,
    rarity: false,
    class: false,
    name: false,
    banner: false,
    art: false,
    dragon: false
  };
  for (const k of keys) {
    base[k] = true;
  }
  return base;
}

export const LEVELS = [
  {
    id: 1,
    unlocked: makeUnlocked(['stats']),
    initial: {
      name: '鱼人袭击者',
      cost: '1',
      attack: '2',
      health: '',
      text: '',
      race: '鱼人',
      cardClass: 'neutral',
      rarity: 'free',
      banner: 'none',
      dragon: false,
      emblem: 'none',
      builtinCardArtUrl: card01,
      uploadedArtUrl: ''
    },
    answer: {
      name: '鱼人袭击者',
      cost: '1',
      attack: '2',
      health: '1',
      texts: [''],
      race: '鱼人',
      cardClass: 'neutral',
      rarity: 'free',
      banner: 'none',
      dragon: false,
      referenceArtUrl: null
    }
  },
  {
    id: 2,
    unlocked: makeUnlocked(['stats']),
    initial: {
      name: '淡水鳄',
      cost: '2',
      attack: '',
      health: '3',
      text: '',
      race: '野兽',
      cardClass: 'neutral',
      rarity: 'free',
      banner: 'none',
      dragon: false,
      emblem: 'none',
      builtinCardArtUrl: card02,
      uploadedArtUrl: ''
    },
    answer: {
      name: '淡水鳄',
      cost: '2',
      attack: '2',
      health: '3',
      texts: [''],
      race: '野兽',
      cardClass: 'neutral',
      rarity: 'free',
      banner: 'none',
      dragon: false,
      referenceArtUrl: null
    }
  },
  {
    id: 3,
    unlocked: makeUnlocked(['stats', 'text']),
    initial: {
      name: '狼骑兵',
      cost: '3',
      attack: '3',
      health: '1',
      text: '',
      race: '',
      cardClass: 'neutral',
      rarity: 'free',
      banner: 'none',
      dragon: false,
      emblem: 'none',
      builtinCardArtUrl: card03,
      uploadedArtUrl: ''
    },
    answer: {
      name: '狼骑兵',
      cost: '3',
      attack: '3',
      health: '1',
      texts: ['冲锋'],
      race: '',
      cardClass: 'neutral',
      rarity: 'free',
      banner: 'none',
      dragon: false,
      referenceArtUrl: null
    }
  },
  {
    id: 4,
    unlocked: makeUnlocked(['stats', 'text', 'race']),
    initial: {
      name: '绿洲钳嘴龟',
      cost: '4',
      attack: '2',
      health: '7',
      text: '嘲讽',
      race: '',
      cardClass: 'neutral',
      rarity: 'free',
      banner: 'none',
      dragon: false,
      emblem: 'none',
      builtinCardArtUrl: card04,
      uploadedArtUrl: ''
    },
    answer: {
      name: '绿洲钳嘴龟',
      cost: '4',
      attack: '2',
      health: '7',
      texts: ['嘲讽'],
      race: '野兽',
      cardClass: 'neutral',
      rarity: 'free',
      banner: 'none',
      dragon: false,
      referenceArtUrl: null
    }
  },
  {
    id: 5,
    unlocked: makeUnlocked(['stats', 'text', 'race', 'rarity']),
    initial: {
      name: '荆棘谷猛虎',
      cost: '5',
      attack: '5',
      health: '5',
      text: '潜行',
      race: '',
      cardClass: 'neutral',
      rarity: 'free',
      banner: 'none',
      dragon: false,
      emblem: 'classic',
      builtinCardArtUrl: card05,
      uploadedArtUrl: ''
    },
    answer: {
      name: '荆棘谷猛虎',
      cost: '5',
      attack: '5',
      health: '5',
      texts: ['潜行'],
      race: '野兽',
      cardClass: 'neutral',
      rarity: 'common',
      banner: 'none',
      dragon: false,
      referenceArtUrl: null
    }
  },
  {
    id: 6,
    unlocked: makeUnlocked(['stats', 'text', 'race', 'rarity', 'class']),
    initial: {
      name: '踏实的大三学姐',
      cost: '6',
      attack: '4',
      health: '9',
      text: '',
      race: '',
      cardClass: 'neutral',
      rarity: 'free',
      banner: 'none',
      dragon: false,
      emblem: 'sa',
      builtinCardArtUrl: card06,
      uploadedArtUrl: ''
    },
    answer: {
      name: '踏实的大三学姐',
      cost: '6',
      attack: '4',
      health: '9',
      texts: ['吸血'],
      race: '',
      cardClass: 'paladin',
      rarity: 'common',
      banner: 'none',
      dragon: false,
      referenceArtUrl: null
    }
  },
  {
    id: 7,
    unlocked: makeUnlocked(['stats', 'text', 'race', 'rarity', 'class', 'name']),
    initial: {
      name: '',
      cost: '',
      attack: '',
      health: '',
      text: '',
      race: '',
      cardClass: 'neutral',
      rarity: 'legendary',
      banner: 'none',
      dragon: true,
      emblem: 'classic',
      builtinCardArtUrl: card07,
      uploadedArtUrl: ''
    },
    answer: {
      name: '迦顿男爵',
      cost: '7',
      attack: '7',
      health: '5',
      texts: [
        '在你的回合结束时，对所有其他角色造成2点伤害。',
        '在你的回合结束时，对全部其他角色造成2点伤害。',
        '在你的回合结束时，对所有其他角色造成两点伤害。',
        '在你的回合结束时，对全部其他角色造成两点伤害。'
      ],
      race: '元素',
      cardClass: 'neutral',
      rarity: 'legendary',
      banner: 'none',
      dragon: true,
      referenceArtUrl: null
    }
  },
  {
    id: 8,
    unlocked: makeUnlocked(['stats', 'text', 'race', 'rarity', 'class', 'name', 'banner']),
    initial: {
      name: '公演增强幼龙',
      cost: '8',
      attack: '',
      health: '',
      text: '',
      race: '',
      cardClass: 'neutral',
      rarity: 'common',
      banner: 'none',
      dragon: false,
      emblem: 'fol',
      builtinCardArtUrl: card08,
      uploadedArtUrl: ''
    },
    answer: {
      name: '公演增强幼龙',
      cost: '8',
      attack: '8',
      health: '8',
      texts: [
        '可交易\n压轴：消灭一个敌方随从。',
        '可交易\n压轴：消灭1个敌方随从。'
      ],
      race: '龙',
      cardClass: 'neutral',
      rarity: 'common',
      banner: 'tradeable',
      dragon: false,
      referenceArtUrl: null
    }
  },
  {
    id: 9,
    unlocked: makeUnlocked(['stats', 'text', 'race', 'rarity', 'class', 'name', 'banner', 'art']),
    initial: {
      name: '虚空领主',
      cost: '',
      attack: '',
      health: '',
      text: '嘲讽，亡语：\n召唤三个1/3并具有嘲讽的恶魔。',
      race: '',
      cardClass: 'neutral',
      rarity: 'free',
      banner: 'none',
      dragon: false,
      emblem: 'k&c',
      builtinCardArtUrl: null,
      uploadedArtUrl: ''
    },
    answer: {
      name: '虚空领主',
      cost: '9',
      attack: '3',
      health: '9',
      texts: [
        '嘲讽，亡语：召唤三个1/3并具有嘲讽的恶魔。',
        '嘲讽，亡语：召唤3个1/3并具有嘲讽的恶魔。'
      ],
      race: '恶魔',
      cardClass: 'warlock',
      rarity: 'epic',
      banner: 'none',
      dragon: false,
      referenceArtUrl: ref09
    }
  },
  {
    id: 10,
    unlocked: makeUnlocked([
      'stats',
      'text',
      'race',
      'rarity',
      'class',
      'name',
      'banner',
      'art',
      'dragon'
    ]),
    initial: {
      name: '死亡之翼',
      cost: '',
      attack: '',
      health: '',
      text: '',
      race: '',
      cardClass: 'neutral',
      rarity: 'free',
      banner: 'none',
      dragon: false,
      emblem: 'classic',
      builtinCardArtUrl: null,
      uploadedArtUrl: ''
    },
    answer: {
      name: '死亡之翼',
      cost: '10',
      attack: '12',
      health: '12',
      texts: [
        '战吼：消灭所有其他随从，并弃掉你的手牌。',
        '战吼：消灭场上所有其他随从，并弃掉你的手牌。',
        '战吼：消灭全部其他随从，并弃掉你的手牌。',
        '战吼：消灭场上全部其他随从，并弃掉你的手牌。',
        '战吼：消灭所有其他随从，弃掉你的手牌。',
        '战吼：消灭场上所有其他随从，弃掉你的手牌。',
        '战吼：消灭所有其他随从，并弃掉你所有的手牌。',
        '战吼：消灭场上所有其他随从，并弃掉你所有的手牌。'
      ],
      race: '龙',
      cardClass: 'neutral',
      rarity: 'legendary',
      banner: 'none',
      dragon: true,
      referenceArtUrl: ref10
    }
  },
  {
    id: 11,
    unlocked: makeUnlocked([
      'stats',
      'text',
      'race',
      'rarity',
      'class',
      'name',
      'banner',
      'art',
      'dragon'
    ]),
    initial: {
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
    },
    answer: {
      name: '雪怒巨人',
      cost: '11',
      attack: '8',
      health: '8',
      texts: [
        '在本局对战中，你每过载一个法力水晶，该牌的法力值消耗便减少（1）点。',
        '在本局对战中，你每过载一个法力水晶，本牌的法力值消耗便减少（1）点。',
        '在本局对战中，你每过载一个法力水晶，这张牌的法力值消耗便减少（1）点。',
        '在本局对战中，每过载一个法力水晶，该牌的法力值消耗便减少（1）点。',
        '在本局对战中，每过载一个法力水晶，本牌的法力值消耗便减少（1）点。',
        '在本局对战中，你每过载1个法力水晶，该牌的法力值消耗便减少（1）点。',
        '在本局对战中，你每过载1个法力水晶，本牌的法力值消耗便减少（1）点。',
        '在本局对战中，你每过载一个法力水晶，该牌的法力值消耗减少（1）点。',
        '在本局对战中，你每过载一个法力水晶，本牌的法力值消耗减少（1）点。'
      ],
      race: '元素',
      cardClass: 'shaman',
      rarity: 'epic',
      banner: 'none',
      dragon: false,
      referenceArtUrl: ref11
    }
  }
];
