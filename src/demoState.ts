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

/** FE 실제 재료 카탈로그(Notion Ingredients) 중 시연에 없는 재료는 이모지로만 표시 */
export const RECIPE_INGREDIENTS: Record<string, { label: string; emoji: string; src?: string }> = {
  carrot: { label: '당근', emoji: '🥕', src: '/brand/emoji/carrot.png' },
  broccoli: { label: '브로콜리', emoji: '🥦', src: '/brand/emoji/broccoli.png' },
  onion: { label: '양파', emoji: '🧅', src: '/brand/emoji/onion.png' },
  mushroom: { label: '버섯', emoji: '🍄', src: '/brand/emoji/mushroom.png' },
  tomato: { label: '토마토', emoji: '🍅', src: '/brand/emoji/tomato.png' },
  cabbage: { label: '양배추', emoji: '🥬', src: '/brand/emoji/cabbage.png' },
  paprika: { label: '파프리카', emoji: '🫑', src: '/brand/emoji/paprika.png' },
  refill_crystal: { label: '리필 크리스탈', emoji: '💎', src: '/brand/emoji/refill_crystal.png' },
  nature_sprout: { label: '자연의 새싹', emoji: '🌱', src: '/brand/emoji/nature_sprout.png' },
  eco_star: { label: '에코 스타', emoji: '⭐', src: '/brand/emoji/eco_star.png' },
}

export type RecipeEntry = { id: string; name: string; ingredientIds: string[] }

/** FE beginner-* 그대로 */
export const BEGINNER_RECIPES: RecipeEntry[] = [
  { id: 'beginner-green', name: '초록 입문 스프', ingredientIds: ['carrot', 'broccoli'] },
  { id: 'beginner-warm', name: '따뜻한 입문 스프', ingredientIds: ['tomato', 'onion'] },
]

/** FE weekly-01~15 그대로 */
export const WEEKLY_RECIPES: RecipeEntry[] = [
  { id: 'weekly-01', name: '오리지널 스프', ingredientIds: ['cabbage', 'tomato', 'onion'] },
  { id: 'weekly-02', name: '토마토 스프', ingredientIds: ['tomato', 'onion', 'mushroom'] },
  { id: 'weekly-03', name: '그린 스프', ingredientIds: ['cabbage', 'broccoli', 'mushroom'] },
  { id: 'weekly-04', name: '매콤 스프', ingredientIds: ['tomato', 'paprika', 'onion'] },
  { id: 'weekly-05', name: '버섯 스프', ingredientIds: ['mushroom', 'onion', 'carrot'] },
  { id: 'weekly-06', name: '채소 스프', ingredientIds: ['cabbage', 'carrot', 'broccoli'] },
  { id: 'weekly-07', name: '비타민 스프', ingredientIds: ['tomato', 'carrot', 'broccoli'] },
  { id: 'weekly-08', name: '컬러 스프', ingredientIds: ['tomato', 'carrot', 'paprika'] },
  { id: 'weekly-09', name: '포만감 스프', ingredientIds: ['cabbage', 'mushroom', 'onion'] },
  { id: 'weekly-10', name: '에너지 스프', ingredientIds: ['broccoli', 'paprika', 'carrot'] },
  { id: 'weekly-11', name: '숲속 스프', ingredientIds: ['cabbage', 'broccoli', 'mushroom', 'onion'] },
  { id: 'weekly-12', name: '레드 스프', ingredientIds: ['tomato', 'paprika', 'mushroom'] },
  { id: 'weekly-13', name: '가든 스프', ingredientIds: ['cabbage', 'tomato', 'broccoli'] },
  { id: 'weekly-14', name: '선셋 스프', ingredientIds: ['tomato', 'carrot', 'onion'] },
  { id: 'weekly-15', name: '하모니 스프', ingredientIds: ['cabbage', 'mushroom', 'paprika'] },
]

/** FE hidden-* 그대로 */
export const HIDDEN_RECIPES: RecipeEntry[] = [
  {
    id: 'hidden-crystal',
    name: '크리스탈 스프',
    ingredientIds: ['tomato', 'onion', 'mushroom', 'refill_crystal'],
  },
  {
    id: 'hidden-forest',
    name: '포레스트 스프',
    ingredientIds: ['cabbage', 'broccoli', 'mushroom', 'nature_sprout'],
  },
  {
    id: 'hidden-starlight',
    name: '스타라이트 스프',
    ingredientIds: ['tomato', 'paprika', 'carrot', 'eco_star'],
  },
]

/** FE legendary-* 그대로 */
export const LEGENDARY_RECIPES: RecipeEntry[] = [
  {
    id: 'legendary-life',
    name: '생명의 비약 스프',
    ingredientIds: ['cabbage', 'tomato', 'onion', 'refill_crystal', 'nature_sprout'],
  },
  {
    id: 'legendary-star-blessing',
    name: '별의 축복 스프',
    ingredientIds: ['mushroom', 'broccoli', 'paprika', 'nature_sprout', 'eco_star'],
  },
  {
    id: 'legendary-eternal',
    name: '영원의 마법 스프',
    ingredientIds: ['tomato', 'carrot', 'mushroom', 'refill_crystal', 'eco_star'],
  },
]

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
