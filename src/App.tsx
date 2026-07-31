import { useEffect, useMemo, useState, type ReactNode } from 'react'
import {
  BEGINNER_RECIPES,
  GUIDE_STEPS,
  HIDDEN_RECIPES,
  INGREDIENT_META,
  LEGENDARY_RECIPES,
  MAIN_TABS,
  MISSION,
  RECIPE_INGREDIENTS,
  WEEKLY_RECIPES,
  type DemoState,
  type IngredientId,
  type RecipeEntry,
  type Screen,
  initialState,
  tdsIconUrl,
} from './demoState'
import { vibratePulling, vibrateSuccess, vibrateTap } from './haptics'

type RecipeTab = 'beginner' | 'weekly' | 'hidden' | 'legendary'

const RECIPE_TABS: { id: RecipeTab; label: string }[] = [
  { id: 'beginner', label: '입문' },
  { id: 'weekly', label: '일반' },
  { id: 'hidden', label: '히든' },
  { id: 'legendary', label: '전설' },
]

function RecipeIngredientRow({ ingredientIds }: { ingredientIds: string[] }) {
  return (
    <div className="recipe-ing-row">
      {ingredientIds.map((id) => {
        const meta = RECIPE_INGREDIENTS[id]
        return (
          <div key={id} className="recipe-ing">
            {meta?.src ? (
              <img src={meta.src} alt="" />
            ) : (
              <span className="recipe-ing-emoji">{meta?.emoji ?? '❓'}</span>
            )}
            <small>{meta?.label ?? id}</small>
          </div>
        )
      })}
    </div>
  )
}

function RecipeCard({
  recipe,
  done,
  tag,
}: {
  recipe: RecipeEntry
  done?: boolean
  tag?: string
}) {
  return (
    <div className="card recipe-card">
      <div className="recipe-card-top">
        <strong>{recipe.name}</strong>
        {tag ? <span className="recipe-tag">{tag}</span> : null}
        {done ? <span className="ok recipe-done-badge">완료</span> : null}
      </div>
      <RecipeIngredientRow ingredientIds={recipe.ingredientIds} />
    </div>
  )
}

const GACHA_PRIZES = ['전설 당근 스티커', '알맹 포인트 +200', '히든 버섯', '에코잼 +50']
const GACHA_BANGS = [
  '/brand/gacha/gacha-bang-a.png',
  '/brand/gacha/gacha-bang-b.png',
  '/brand/gacha/gacha-bang-c.png',
]

function syncGuide(screen: Screen, step: number): number {
  const idx = GUIDE_STEPS.findIndex((g) => g.screen === screen)
  return idx >= 0 ? idx : step
}

function tabForScreen(screen: Screen): (typeof MAIN_TABS)[number]['id'] | null {
  if (screen === 'intro') return null
  if (screen === 'home' || screen === 'missions' || screen === 'verify') return 'home'
  if (screen === 'ingredients' || screen === 'soup' || screen === 'brewing') return 'ingredients'
  if (screen === 'gacha' || screen === 'gachaPull') return 'gacha'
  if (screen === 'recipes') return 'recipes'
  return 'profile'
}

type Cta = { label: string; onClick: () => void; disabled?: boolean }

export default function App() {
  const [state, setState] = useState<DemoState>(() => initialState())
  const [brewFrame, setBrewFrame] = useState(0)
  const [gachaFrame, setGachaFrame] = useState(0)
  const [checkStamp, setCheckStamp] = useState<'pending' | 'progress' | 'done'>('pending')
  const [recipeTab, setRecipeTab] = useState<RecipeTab>('beginner')

  const tip = GUIDE_STEPS[state.guideStep]?.tip ?? ''
  const activeTab = tabForScreen(state.screen)
  const totalIngredients = useMemo(
    () => Object.values(state.ingredients).reduce((a, b) => a + b, 0),
    [state.ingredients],
  )

  useEffect(() => {
    if (state.screen !== 'brewing') return
    vibratePulling()
    setBrewFrame(0)
    const id = window.setInterval(() => setBrewFrame((f) => f + 1), 220)
    const done = window.setTimeout(() => {
      window.clearInterval(id)
      vibrateSuccess()
      setState((s) => ({
        ...s,
        screen: 'soup',
        guideStep: syncGuide('soup', s.guideStep),
      }))
    }, 1600)
    return () => {
      window.clearInterval(id)
      window.clearTimeout(done)
    }
  }, [state.screen])

  useEffect(() => {
    if (state.screen !== 'gachaPull') return
    vibratePulling()
    setGachaFrame(0)
    const id = window.setInterval(() => setGachaFrame((f) => f + 1), 180)
    const done = window.setTimeout(() => {
      window.clearInterval(id)
      const prize = GACHA_PRIZES[Math.floor(Math.random() * GACHA_PRIZES.length)]
      vibrateSuccess()
      setState((s) => ({
        ...s,
        ecoJam: s.ecoJam - 100,
        gachaDone: true,
        gachaPrize: prize,
        almangPoints: s.almangPoints + (prize.includes('200') ? 200 : 0),
        screen: 'gacha',
        guideStep: syncGuide('gacha', s.guideStep),
      }))
    }, 1400)
    return () => {
      window.clearInterval(id)
      window.clearTimeout(done)
    }
  }, [state.screen])

  useEffect(() => {
    if (!state.checkedIn) {
      setCheckStamp('pending')
      return
    }
    setCheckStamp('progress')
    const t = window.setTimeout(() => setCheckStamp('done'), 350)
    return () => window.clearTimeout(t)
  }, [state.checkedIn])

  function go(screen: Screen) {
    vibrateTap()
    setState((s) => ({
      ...s,
      screen,
      guideStep: syncGuide(screen, s.guideStep),
    }))
  }

  function reset() {
    vibrateTap()
    setState(initialState())
    setBrewFrame(0)
    setGachaFrame(0)
    setCheckStamp('pending')
  }

  function checkIn() {
    if (state.checkedIn) return
    vibrateSuccess()
    setState((s) => ({
      ...s,
      checkedIn: true,
      ingredients: { ...s.ingredients, broccoli: s.ingredients.broccoli + 1 },
      ecoJam: s.ecoJam + 10,
    }))
  }

  function completeMission() {
    vibrateSuccess()
    setState((s) => {
      if (s.missionDone) {
        return { ...s, screen: 'ingredients', guideStep: syncGuide('ingredients', s.guideStep) }
      }
      const reward = MISSION.reward
      return {
        ...s,
        missionDone: true,
        screen: 'ingredients',
        guideStep: syncGuide('ingredients', s.guideStep),
        ingredients: { ...s.ingredients, [reward]: s.ingredients[reward] + 1 },
        ecoJam: s.ecoJam + 30,
      }
    })
  }

  function startBrew() {
    if (totalIngredients < 2 || state.screen === 'brewing') return
    vibrateTap()
    setState((s) => {
      const next = { ...s.ingredients }
      let removed = 0
      ;(Object.keys(next) as IngredientId[]).forEach((k) => {
        while (next[k] > 0 && removed < 2) {
          next[k] -= 1
          removed += 1
        }
      })
      return {
        ...s,
        ingredients: next,
        soupMade: true,
        ecoJam: s.ecoJam + 80,
        almangPoints: s.almangPoints + 500,
        screen: 'brewing',
      }
    })
  }

  function startGacha() {
    if (state.gachaDone || state.ecoJam < 100 || state.screen === 'gachaPull') return
    vibrateTap()
    setState((s) => ({ ...s, screen: 'gachaPull' }))
  }

  function onTab(id: (typeof MAIN_TABS)[number]['id']) {
    if (state.screen === 'brewing' || state.screen === 'gachaPull') return
    if (id === 'home') go('home')
    else if (id === 'ingredients') go('ingredients')
    else if (id === 'gacha') go('gacha')
    else if (id === 'recipes') go('recipes')
    else go('profile')
  }

  let title = '제로스트'
  let body: ReactNode = null
  let note = ''
  let primary: Cta | null = null

  if (state.screen === 'intro') {
    title = '제로스트'
    note = '시연 생략: 로그인·온보딩·지도·관리자 검수·실서버·SNS 공유'
    body = (
      <>
        <img src="/brand/login-cauldron.png" alt="" className="hero" />
        <p className="lead">
          미션 → 재료 → 마녀스프 → 보상
          <br />
          핵심 루프만 짧게 시연해요
        </p>
      </>
    )
    primary = { label: '시연 시작하기', onClick: () => go('home') }
  }

  if (state.screen === 'home') {
    title = '홈'
    note = '시연 생략: 주변 상점 지도 · 주간 미션 요약 · 환경 이야기 카드 · 푸시 알림'
    const progressSrc = state.checkedIn
      ? state.missionDone
        ? '/brand/home/progress_excited.png'
        : '/brand/home/progress_mid.png'
      : '/brand/home/progress_wait.png'
    body = (
      <>
        <div className="hero-stage">
          <img src="/brand/home_hero.png" alt="" className="hero wide" />
        </div>
        <div className="home-mascot-row">
          <img src={progressSrc} alt="" className="home-mascot" />
          <img src="/brand/home/deco_sparkle.png" alt="" className="home-sparkle" />
        </div>
        <ResourceStrip state={state} />
        <div className="card">
          <div className="card-row">
            <div className="stamp-slot">
              <img
                src="/brand/home/stamp_pending.png"
                alt=""
                className={`stamp-layer ${checkStamp === 'pending' ? 'show' : ''}`}
              />
              <img
                src="/brand/home/stamp_progress.png"
                alt=""
                className={`stamp-layer ${checkStamp === 'progress' ? 'show' : ''}`}
              />
              <img
                src="/brand/home/stamp_done.png"
                alt=""
                className={`stamp-layer ${checkStamp === 'done' ? 'show' : ''}`}
              />
            </div>
            <div>
              <strong>오늘의 출석</strong>
              <p>{state.checkedIn ? '출석 완료 · 브로콜리 +1' : '출석하고 재료를 받아보세요'}</p>
            </div>
          </div>
        </div>
        <div className="card">
          <div className="card-row">
            <img src={MISSION.image} alt="" className="thumb" />
            <div>
              <strong>오늘의 미션</strong>
              <p>{MISSION.title}</p>
            </div>
          </div>
        </div>
      </>
    )
    primary = state.checkedIn
      ? { label: '미션 보러가기', onClick: () => go('missions') }
      : { label: '출석하기', onClick: checkIn }
  }

  if (state.screen === 'missions') {
    title = '미션'
    note = '시연 생략: 특별·공동 미션 · 미션 잠금 · 검수 대기 상태'
    body = (
      <div className="card">
        <img src={MISSION.image} alt="" className="mission-art" />
        <strong>{MISSION.title}</strong>
        <p>{MISSION.desc}</p>
        <p className="muted">
          보상:{' '}
          <img src={INGREDIENT_META[MISSION.reward].src} alt="" className="inline-emoji" />{' '}
          {INGREDIENT_META[MISSION.reward].label}
        </p>
        {state.missionDone ? <p className="ok">완료했어요</p> : null}
      </div>
    )
    primary = state.missionDone
      ? { label: '제작으로 이동', onClick: () => go('ingredients') }
      : { label: '사진 인증하기', onClick: () => go('verify') }
  }

  if (state.screen === 'verify') {
    title = '인증'
    note = '시연 생략: 실제 카메라 · 관리자 승인 · 갤러리 금지 강제'
    body = (
      <div className="camera">
        <div className="viewfinder photo">
          <img
            src="/brand/missions/tumbler-photo.png"
            alt="텀블러 사용 인증 사진"
            className="viewfinder-photo"
          />
          <span className="viewfinder-caption">촬영 완료 · 텀블러 사용</span>
        </div>
      </div>
    )
    primary = { label: '촬영 완료 · 인증하기', onClick: completeMission }
  }

  if (state.screen === 'ingredients' || state.screen === 'brewing') {
    title = state.screen === 'brewing' ? '제작 중' : '제작'
    note =
      state.screen === 'brewing'
        ? '시연: 끓이는 연출 · 실제 앱과 같은 진동 패턴'
        : '시연 생략: 히든·전설 슬롯 · 레시피 매칭 · 실패/재뽑기'
    const brewing = state.screen === 'brewing'
    body = (
      <>
        <CauldronStage brewing={brewing} frame={brewFrame} />
        {brewing ? (
          <p className="stage-caption">마녀스프를 끓이는 중…</p>
        ) : (
          <>
            <div className="grid">
              {(Object.keys(INGREDIENT_META) as IngredientId[]).map((id) => (
                <div key={id} className="ing">
                  <img src={INGREDIENT_META[id].src} alt="" />
                  <b>{state.ingredients[id]}</b>
                  <small>{INGREDIENT_META[id].label}</small>
                </div>
              ))}
            </div>
            <p className="muted center">재료 2개 이상이면 마녀스프를 만들 수 있어요</p>
          </>
        )}
      </>
    )
    primary = brewing
      ? { label: '끓이는 중…', onClick: () => undefined, disabled: true }
      : {
          label: '마녀스프 만들기',
          onClick: startBrew,
          disabled: totalIngredients < 2,
        }
  }

  if (state.screen === 'soup') {
    title = '스프 완성'
    note = '시연 생략: SNS 공유 보상 · 레시피 도감 등록 연출'
    body = (
      <>
        <img src="/brand/beginner_green.png" alt="" className="hero" />
        <div className="card celebrate">
          <strong>초록 입문 스프가 완성됐어요</strong>
          <div className="reward-row">
            <span>
              <img src="/brand/eco_jam.png" alt="" /> 에코잼 +80
            </span>
            <span>
              <img src="/brand/almang_point.png" alt="" /> 알맹P +500
            </span>
          </div>
        </div>
      </>
    )
    primary = {
      label: state.gachaDone ? '마이에서 확인' : '가챠 돌리기',
      onClick: () => {
        if (state.gachaDone) go('profile')
        else go('gacha')
      },
    }
  }

  if (state.screen === 'gacha' || state.screen === 'gachaPull') {
    title = '가챠'
    const pulling = state.screen === 'gachaPull'
    note = pulling
      ? '시연: 뽑기 연출 · 실제 앱과 같은 진동 패턴'
      : '시연 생략: 실패 연출 풀세트 · 확률 고지 모달 · 공유 보상'
    body = (
      <>
        <GachaStage
          pulling={pulling}
          frame={gachaFrame}
          done={state.gachaDone}
          prize={state.gachaPrize}
        />
        <div className="card">
          <div className="card-row">
            <img src="/brand/eco_jam.png" alt="" className="thumb" />
            <div>
              <strong>에코잼 가챠</strong>
              <p>100개로 한 번 뽑을 수 있어요 · 보유 {state.ecoJam}</p>
            </div>
          </div>
          {!pulling && state.gachaDone ? <p className="ok">결과: {state.gachaPrize}</p> : null}
        </div>
      </>
    )
    primary = pulling
      ? { label: '뽑는 중…', onClick: () => undefined, disabled: true }
      : state.gachaDone
        ? { label: '마이에서 확인', onClick: () => go('profile') }
        : { label: '뽑기', onClick: startGacha, disabled: state.ecoJam < 100 }
  }

  if (state.screen === 'recipes') {
    title = '레시피'
    note = '시연 생략: 레시피 상세 화면 · 히든·전설 실제 제작(특수 재료 미지급)'
    const recipeList: RecipeEntry[] =
      recipeTab === 'weekly'
        ? WEEKLY_RECIPES
        : recipeTab === 'hidden'
          ? HIDDEN_RECIPES
          : recipeTab === 'legendary'
            ? LEGENDARY_RECIPES
            : BEGINNER_RECIPES
    const recipeTag = recipeTab === 'hidden' ? '히든' : recipeTab === 'legendary' ? '전설' : undefined
    body = (
      <>
        <div className="recipe-tabs" role="tablist">
          {RECIPE_TABS.map((tabItem) => (
            <button
              key={tabItem.id}
              type="button"
              role="tab"
              aria-selected={recipeTab === tabItem.id}
              className={`recipe-tab ${recipeTab === tabItem.id ? 'on' : ''}`}
              onClick={() => setRecipeTab(tabItem.id)}
            >
              {tabItem.label}
            </button>
          ))}
        </div>
        {recipeList.map((recipe) => (
          <RecipeCard
            key={recipe.id}
            recipe={recipe}
            tag={recipeTag}
            done={recipe.id === 'beginner-green' && state.soupMade}
          />
        ))}
      </>
    )
    primary = { label: '제작으로 이동', onClick: () => go('ingredients') }
  }

  if (state.screen === 'profile') {
    title = '마이'
    note = '시연 생략: 탄소 절감량 · 내역 전체 · 설정 · 알맹 포인트 정산'
    body = (
      <>
        <ResourceStrip state={state} large />
        <div className="card">
          <strong>시연에서 확인한 루프</strong>
          <ol className="loop">
            <li className={state.checkedIn || state.missionDone ? 'done' : ''}>출석·미션</li>
            <li className={totalIngredients > 0 || state.soupMade ? 'done' : ''}>재료 수집</li>
            <li className={state.soupMade ? 'done' : ''}>마녀스프</li>
            <li className={state.gachaDone ? 'done' : ''}>가챠·보상</li>
          </ol>
        </div>
        <div className="card promo">
          <strong>알맹상점 × 제로스트</strong>
          <p>파트너 샵에서 올린 파일럿 홍보글입니다. 모집·보상 안내를 확인할 수 있어요.</p>
          <a
            className="promo-link"
            href="https://blog.naver.com/almangmarket/224350950397"
            target="_blank"
            rel="noopener noreferrer"
          >
            알맹상점 홍보글 보기
          </a>
        </div>
      </>
    )
    primary = { label: '홈으로', onClick: () => go('home') }
  }

  const showChrome = state.screen !== 'intro'
  const busy = state.screen === 'brewing' || state.screen === 'gachaPull'

  return (
    <div className="page">
      <header className="guide">
        <div className="guide-top">
          <span className="badge">발표 시연</span>
          <span className="step">
            {state.guideStep + 1}/{GUIDE_STEPS.length}
          </span>
          <button type="button" className="linkish" onClick={reset}>
            처음부터
          </button>
        </div>
        <p>{tip}</p>
      </header>

      <div className="device">
        <div className="device-speaker" aria-hidden />
        <div className="device-screen">
          <div className="status-bar">
            <span>9:41</span>
            <span>제로스트</span>
            <span>LTE</span>
          </div>

          <div className={`app-shell ${showChrome ? '' : 'intro-shell'}`}>
            {showChrome ? <h1 className="screen-title">{title}</h1> : null}

            <div className={`content ${state.screen === 'intro' ? 'intro' : ''}`}>
              {body}
              {note ? <p className="footnote">{note}</p> : null}
            </div>

            <div className="cta-dock">
              <button
                type="button"
                className="cta"
                disabled={!primary || primary.disabled || busy}
                onClick={() => primary?.onClick()}
              >
                {primary?.label ?? ' '}
              </button>
            </div>

            {showChrome ? (
              <nav className="tabbar" aria-label="메인 탭">
                {MAIN_TABS.map((tab) => {
                  const on = activeTab === tab.id
                  return (
                    <button
                      key={tab.id}
                      type="button"
                      className={on ? 'on' : ''}
                      disabled={busy}
                      onClick={() => onTab(tab.id)}
                    >
                      <img
                        src={tdsIconUrl(tab.icon)}
                        alt=""
                        className="tab-icon"
                        style={{ opacity: on ? 1 : 0.45 }}
                      />
                      <span>{tab.label}</span>
                    </button>
                  )
                })}
              </nav>
            ) : null}
          </div>
        </div>
      </div>
    </div>
  )
}

function ResourceStrip({ state, large }: { state: DemoState; large?: boolean }) {
  return (
    <div className={`stats ${large ? 'large' : ''}`}>
      <div>
        <img src="/brand/eco_jam.png" alt="" />
        <small>에코잼</small>
        <b>{state.ecoJam}</b>
      </div>
      <div>
        <img src="/brand/almang_point.png" alt="" />
        <small>알맹P</small>
        <b>{state.almangPoints}</b>
      </div>
      <div>
        <img src="/brand/emoji/carrot.png" alt="" />
        <small>재료</small>
        <b>{Object.values(state.ingredients).reduce((a, b) => a + b, 0)}</b>
      </div>
    </div>
  )
}

/** 레이어 고정 — src 교체 없이 opacity/회전만 변경 */
function CauldronStage({ brewing, frame }: { brewing: boolean; frame: number }) {
  const glowPulse = brewing ? 0.45 + (frame % 3) * 0.2 : 0
  const sparklePulse = brewing ? (frame % 2 === 0 ? 0.85 : 0.35) : 0
  return (
    <div className={`cauldron-stage ${brewing ? 'brewing' : ''}`}>
      <img src="/brand/craft/cauldron_base.png" alt="" className="layer z1" />
      <img
        src="/brand/craft/soup_normal.png"
        alt=""
        className="layer z2"
        style={{ opacity: brewing ? 1 : 0 }}
      />
      <img
        src="/brand/craft/glow_normal.png"
        alt=""
        className="layer z3"
        style={{ opacity: glowPulse }}
      />
      <img
        src="/brand/craft/sparkle_normal.png"
        alt=""
        className="layer z4"
        style={{ opacity: sparklePulse }}
      />
      <img
        src="/brand/craft/stir_stick.png"
        alt=""
        className={`layer z5 stick ${brewing ? 'spin' : 'idle'}`}
        style={brewing ? { transform: `rotate(${frame * 30}deg)` } : undefined}
      />
    </div>
  )
}

/**
 * 가챠 슬롯 1개 고정.
 * 프레임: 0~3 pulling, 4 bang-a, 5 bang-b, 6+ bang-c
 */
function GachaStage({
  pulling,
  frame,
  done,
}: {
  pulling: boolean
  frame: number
  done: boolean
  prize: string | null
}) {
  let active = '/brand/hero-gacha.png'
  let shake = false
  if (pulling) {
    if (frame < 4) {
      active = '/brand/gacha/gacha-pulling-art.png'
      shake = true
    } else if (frame === 4) active = GACHA_BANGS[0]
    else if (frame === 5) active = GACHA_BANGS[1]
    else active = GACHA_BANGS[2]
  } else if (done) {
    active = GACHA_BANGS[0]
  }

  return (
    <div className="gacha-stage">
      <div className="gacha-slot">
        <img
          src="/brand/hero-gacha.png"
          alt=""
          className={`gacha-layer ${!pulling && !done ? 'show' : ''}`}
        />
        <img
          src="/brand/gacha/gacha-pulling-art.png"
          alt=""
          className={`gacha-layer ${pulling && frame < 4 ? 'show' : ''} ${shake ? 'shake' : ''}`}
        />
        {GACHA_BANGS.map((src) => (
          <img
            key={src}
            src={src}
            alt=""
            className={`gacha-layer ${active === src ? 'show' : ''}`}
          />
        ))}
      </div>
      {pulling ? <p className="stage-caption">두근두근 뽑는 중…</p> : null}
    </div>
  )
}
