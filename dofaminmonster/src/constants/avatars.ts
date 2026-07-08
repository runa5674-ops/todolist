export interface AvatarInfo {
  level: number;
  type: 'high' | 'normal' | 'low'; // high >= 80, normal 40-79, low < 40
  name: string;
  emoji: string;
  desc: string;
  gradient: string[];
  shadowColor: string;
}

export const AVATARS: AvatarInfo[] = [
  // Level 1
  {
    level: 1,
    type: 'high',
    name: '찬란히 빛나는 정화의 알 🥚✨',
    emoji: '🥚',
    desc: '정화 에너지가 모여 알 껍질 틈새로 눈부신 신비의 빛이 흘러나옵니다. 곧 무언가가 깨어날 것 같습니다!',
    gradient: ['#10b981', '#059669'],
    shadowColor: '#10b981',
  },
  {
    level: 1,
    type: 'normal',
    name: '평온한 신비의 알 🥚',
    emoji: '🥚',
    desc: '따뜻한 온기를 지닌 신비로운 알입니다. 알 깊은 곳에서 아기 도파의 숨결이 규칙적으로 느껴집니다.',
    gradient: ['#3b82f6', '#1d4ed8'],
    shadowColor: '#3b82f6',
  },
  {
    level: 1,
    type: 'low',
    name: '오염되어 굳어버린 알 👾',
    emoji: '🥚',
    desc: '도파민 오염 물질이 알 껍데기를 딱딱하고 차갑게 만들었습니다. 정화 루틴으로 온기를 주어 녹여주세요!',
    gradient: ['#ec4899', '#be185d'],
    shadowColor: '#ec4899',
  },
  // Level 2
  {
    level: 2,
    type: 'high',
    name: '빛나는 아기 천사 도파 👼✨',
    emoji: '👼',
    desc: '갓 깨어난 아기 도파가 머리 위에 작은 링을 띄우고 미소 짓습니다. 온 몸이 정화의 빛으로 가득합니다.',
    gradient: ['#10b981', '#059669'],
    shadowColor: '#10b981',
  },
  {
    level: 2,
    type: 'normal',
    name: '평온한 곰돌이 아기 도파 🧸',
    emoji: '🧸',
    desc: '아기 도파가 편안하게 앉아 있습니다. 건강한 휴식과 도전을 번갈아 학습하는 순수한 단계입니다.',
    gradient: ['#3b82f6', '#1d4ed8'],
    shadowColor: '#3b82f6',
  },
  {
    level: 2,
    type: 'low',
    name: '오염된 좀비 아기 도파 🧟',
    emoji: '🧟',
    desc: '태어나자마자 스마트폰 숏폼 오염물에 장시간 노출되어 초점 없는 눈으로 기어 다닙니다. 얼른 구해 주세요!',
    gradient: ['#ec4899', '#be185d'],
    shadowColor: '#ec4899',
  },
  // Level 3
  {
    level: 3,
    type: 'high',
    name: '푸른 여우불의 여우 도파 🦊✨',
    emoji: '🦊',
    desc: '청소년기에 접어든 도파가 고결한 여우의 자태를 띱니다. 신비로운 푸른 빛을 발산하며 유혹을 태웁니다.',
    gradient: ['#10b981', '#059669'],
    shadowColor: '#10b981',
  },
  {
    level: 3,
    type: 'normal',
    name: '호기심 가득한 냥이 도파 🐱',
    emoji: '🐱',
    desc: '맑은 눈망울로 가치 있는 코딩과 독서에 호기심을 느낍니다. 세상을 긍정적으로 탐구하며 쑥쑥 자라는 시기입니다.',
    gradient: ['#3b82f6', '#1d4ed8'],
    shadowColor: '#3b82f6',
  },
  {
    level: 3,
    type: 'low',
    name: '분노에 휩싸인 붉은 악마 도파 👹',
    emoji: '👹',
    desc: '인스턴트 쾌락과 자극적인 온라인 커뮤니티에 뇌를 점령당해 온몸에 가시가 돋친 난폭한 사춘기 도파입니다.',
    gradient: ['#ec4899', '#be185d'],
    shadowColor: '#ec4899',
  },
  // Level 4
  {
    level: 4,
    type: 'high',
    name: '절제를 초탈한 날개천사 도파 🦄✨',
    emoji: '🦄',
    desc: '완벽한 절제력과 자아 통제력을 체득하여 세상 모든 유혹을 날려 보낸 고고한 영물 유니콘의 자태입니다.',
    gradient: ['#10b981', '#059669'],
    shadowColor: '#10b981',
  },
  {
    level: 4,
    type: 'normal',
    name: '학문과 사색에 잠긴 현자 도파 🧙‍♂️',
    emoji: '🧙‍♂️',
    desc: '세상의 쾌락을 초월해 독서와 정신 수양에 몰두하고 있는 마법사 도파입니다. 정신 에너지가 깊습니다.',
    gradient: ['#3b82f6', '#1d4ed8'],
    shadowColor: '#3b82f6',
  },
  {
    level: 4,
    type: 'low',
    name: '타락의 기운이 스민 좀비 현자 🧟‍♂️',
    emoji: '🧟‍♂️',
    desc: '큰 배움을 얻었으나 뒤늦게 알코올과 무한 스크롤 유혹에 깊이 중독되어 내면에서 썩어가고 있는 현자입니다.',
    gradient: ['#ec4899', '#be185d'],
    shadowColor: '#ec4899',
  },
  // Level 5
  {
    level: 5,
    type: 'high',
    name: '신화적 정화 드래곤 도파 🐉✨',
    emoji: '🐉',
    desc: '궁극의 상태에 도달해 맑은 에너지를 다스리는 고귀한 수호 드래곤입니다! 모든 나쁜 습관을 소멸시킵니다.',
    gradient: ['#10b981', '#059669'],
    shadowColor: '#10b981',
  },
  {
    level: 5,
    type: 'normal',
    name: '왕좌에 앉은 영광의 군주 도파 👑',
    emoji: '👑',
    desc: '스스로의 욕망과 이성을 완벽히 조화롭게 다스려 온전한 지배를 완수한 위대한 군주입니다.',
    gradient: ['#3b82f6', '#1d4ed8'],
    shadowColor: '#3b82f6',
  },
  {
    level: 5,
    type: 'low',
    name: '어둠의 지옥골 군주 도파 💀',
    emoji: '💀',
    desc: '강력한 힘을 나쁜 습관에 낭비하여 지옥의 어둠에 삼켜진 타락한 해골 군주입니다. 세상에 종말을 예고합니다!',
    gradient: ['#ec4899', '#be185d'],
    shadowColor: '#ec4899',
  }
];

export function getAvatarInfo(level: number, purification: number): AvatarInfo {
  const effectiveLevel = Math.min(5, Math.max(1, level));
  let type: 'high' | 'normal' | 'low' = 'normal';
  if (purification >= 80) {
    type = 'high';
  } else if (purification < 40) {
    type = 'low';
  }

  const avatar = AVATARS.find(a => a.level === effectiveLevel && a.type === type);
  return avatar || AVATARS[1]; // fallback to level 1 normal
}
