export type Screen =
  | 'intro'
  | 'home'
  | 'missions'
  | 'verify'
  | 'ingredients'
  | 'soup'
  | 'gacha'
  | 'profile'

export type IngredientId = 'carrot' | 'broccoli' | 'onion' | 'mushroom'

export type DemoState = {
  screen: Screen
  checkedIn: boolean
  missionDone: boolean
  ingredients: Record<IngredientId, number>
  soupMade: boolean
  ecoJam: number
  almangPoints: number
  gachaDone: boolean
  gachaPrize: string | null
  guideStep: number
}

export const GUIDE_STEPS: { screen: Screen; tip: string }[] = [
  { screen: 'intro', tip: '발표용 시연입니다. 시작을 눌러 루프를 한 바퀴 돌아보세요.' },
  { screen: 'home', tip: '① 홈에서 출석하면 재료가 하나 들어옵니다.' },
  { screen: 'missions', tip: '② 일상 미션을 고르고 인증으로 넘어갑니다.' },
  { screen: 'verify', tip: '③ 시연에선 카메라 대신 「촬영 완료」로 인증합니다.' },
  { screen: 'ingredients', tip: '④ 재료가 모이면 마녀스프를 만듭니다.' },
  { screen: 'soup', tip: '⑤ 스프 완성 → 에코잼·알맹 포인트를 받습니다.' },
  { screen: 'gacha', tip: '⑥ 에코잼으로 가챠를 한 번 돌려보세요.' },
  { screen: 'profile', tip: '⑦ 마이에서 보상·재료를 확인합니다. 루프 완료!' },
]

export function initialState(): DemoState {
  return {
    screen: 'intro',
    checkedIn: false,
    missionDone: false,
    ingredients: { carrot: 0, broccoli: 0, onion: 0, mushroom: 0 },
    soupMade: false,
    ecoJam: 0,
    almangPoints: 0,
    gachaDone: false,
    gachaPrize: null,
    guideStep: 0,
  }
}

export const INGREDIENT_META: Record<
  IngredientId,
  { label: string; emoji: string }
> = {
  carrot: { label: '당근', emoji: '🥕' },
  broccoli: { label: '브로콜리', emoji: '🥦' },
  onion: { label: '양파', emoji: '🧅' },
  mushroom: { label: '버섯', emoji: '🍄' },
}

export const MISSION = {
  id: 'tumbler',
  title: '텀블러 사용하기',
  desc: '카페·매장에서 개인 텀블러로 음료를 받아보세요.',
  reward: 'carrot' as IngredientId,
}
