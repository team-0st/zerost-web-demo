export type Screen =
  | 'intro'
  | 'home'
  | 'missions'
  | 'verify'
  | 'ingredients'
  | 'brewing'
  | 'soup'
  | 'gacha'
  | 'gachaPull'
  | 'recipes'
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
  { screen: 'intro', tip: '발표용 시연입니다. 시작을 눌러 핵심 루프를 한 바퀴 돌아보세요.' },
  { screen: 'home', tip: '① 홈에서 출석하면 재료가 들어옵니다.' },
  { screen: 'missions', tip: '② 일상 미션을 고르고 인증으로 넘어갑니다.' },
  { screen: 'verify', tip: '③ 시연에선 「촬영 완료」로 인증합니다. (실제 앱은 즉시 촬영만)' },
  { screen: 'ingredients', tip: '④ 제작 탭에서 재료를 모아 마녀스프를 만듭니다.' },
  { screen: 'soup', tip: '⑤ 스프 완성 → 에코잼·알맹 포인트를 받습니다.' },
  { screen: 'gacha', tip: '⑥ 가챠 탭에서 에코잼으로 한 번 뽑아보세요.' },
  { screen: 'profile', tip: '⑦ 마이에서 보상을 확인하면 루프 완료입니다.' },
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
  { label: string; src: string }
> = {
  carrot: { label: '당근', src: '/brand/emoji/carrot.png' },
  broccoli: { label: '브로콜리', src: '/brand/emoji/broccoli.png' },
  onion: { label: '양파', src: '/brand/emoji/onion.png' },
  mushroom: { label: '버섯', src: '/brand/emoji/mushroom.png' },
}

export const MISSION = {
  id: 'tumbler',
  title: '텀블러 사용하기',
  desc: '카페·매장에서 개인 텀블러로 음료를 받아보세요.',
  reward: 'carrot' as IngredientId,
  image: '/brand/missions/tumbler.png',
}

/** FE MainTabBar와 동일 순서 */
export const MAIN_TABS = [
  { id: 'home' as const, label: '홈', icon: 'icon-home-mono' },
  { id: 'ingredients' as const, label: '제작', icon: 'icon-food-mono' },
  { id: 'gacha' as const, label: '가챠', icon: 'icon-gift-mono' },
  { id: 'recipes' as const, label: '레시피', icon: 'icon-document-mono' },
  { id: 'profile' as const, label: '마이', icon: 'icon-user-mono' },
]

export function tdsIconUrl(name: string) {
  return `https://static.toss.im/icons/png/4x/${name}.png`
}
