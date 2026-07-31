import { useEffect, useMemo, useState } from 'react'
import {
  GUIDE_STEPS,
  INGREDIENT_META,
  MISSION,
  type DemoState,
  type IngredientId,
  type Screen,
  initialState,
} from './demoState'

const GACHA_PRIZES = ['전설 당근 스티커', '알맹 포인트 +200', '히든 버섯', '에코잼 +50']

function syncGuide(screen: Screen, step: number): number {
  const idx = GUIDE_STEPS.findIndex((g) => g.screen === screen)
  return idx >= 0 ? idx : step
}

export default function App() {
  const [state, setState] = useState<DemoState>(() => initialState())

  useEffect(() => {
    document.documentElement.dataset.screen = state.screen
  }, [state.screen])

  const tip = GUIDE_STEPS[state.guideStep]?.tip ?? ''
  const totalIngredients = useMemo(
    () => Object.values(state.ingredients).reduce((a, b) => a + b, 0),
    [state.ingredients],
  )

  function go(screen: Screen) {
    setState((s) => ({
      ...s,
      screen,
      guideStep: syncGuide(screen, s.guideStep),
    }))
  }

  function reset() {
    setState(initialState())
  }

  function checkIn() {
    if (state.checkedIn) return
    setState((s) => ({
      ...s,
      checkedIn: true,
      ingredients: { ...s.ingredients, broccoli: s.ingredients.broccoli + 1 },
      ecoJam: s.ecoJam + 10,
    }))
  }

  function completeMission() {
    setState((s) => {
      if (s.missionDone) return { ...s, screen: 'ingredients' }
      const reward = MISSION.reward
      return {
        ...s,
        missionDone: true,
        screen: 'ingredients',
        guideStep: syncGuide('ingredients', s.guideStep),
        ingredients: {
          ...s.ingredients,
          [reward]: s.ingredients[reward] + 1,
        },
        ecoJam: s.ecoJam + 30,
      }
    })
  }

  function makeSoup() {
    if (totalIngredients < 2) return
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
        screen: 'soup',
        guideStep: syncGuide('soup', s.guideStep),
      }
    })
  }

  function pullGacha() {
    if (state.gachaDone || state.ecoJam < 100) return
    const prize = GACHA_PRIZES[Math.floor(Math.random() * GACHA_PRIZES.length)]
    setState((s) => ({
      ...s,
      ecoJam: s.ecoJam - 100,
      gachaDone: true,
      gachaPrize: prize,
      almangPoints: s.almangPoints + (prize.includes('200') ? 200 : 0),
      screen: 'gacha',
      guideStep: syncGuide('gacha', s.guideStep),
    }))
  }

  return (
    <div className="phone">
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

      <main className="stage">
        {state.screen === 'intro' && (
          <section className="screen intro">
            <img src="/brand/login-cauldron.png" alt="" className="hero" />
            <h1>제로스트</h1>
            <p className="lead">
              미션 → 재료 → 마녀스프 → 보상
              <br />
              루프를 모바일에서 짧게 체험해요
            </p>
            <p className="muted">발표용 데모 · 일부 기능만 포함 · 데이터는 이 기기에만 저장</p>
            <button type="button" className="cta" onClick={() => go('home')}>
              시연 시작하기
            </button>
          </section>
        )}

        {state.screen === 'home' && (
          <section className="screen">
            <h2>홈</h2>
            <img src="/brand/mascot-carrot.png" alt="" className="hero sm" />
            <div className="card">
              <strong>오늘의 출석</strong>
              <p>{state.checkedIn ? '출석 완료 · 브로콜리 +1, 에코잼 +10' : '탭해서 출석하고 재료를 받아보세요'}</p>
              <button
                type="button"
                className="cta"
                disabled={state.checkedIn}
                onClick={checkIn}
              >
                {state.checkedIn ? '출석 완료' : '출석하기'}
              </button>
            </div>
            <div className="card">
              <strong>오늘의 미션</strong>
              <p>{MISSION.title}</p>
              <button type="button" className="cta secondary" onClick={() => go('missions')}>
                미션 보러가기
              </button>
            </div>
            <Stats state={state} />
          </section>
        )}

        {state.screen === 'missions' && (
          <section className="screen">
            <h2>미션</h2>
            <img src="/brand/hero-mission.png" alt="" className="hero sm" />
            <div className="card">
              <strong>{MISSION.title}</strong>
              <p>{MISSION.desc}</p>
              <p className="muted">보상: {INGREDIENT_META[MISSION.reward].emoji} 재료 1개</p>
              {state.missionDone ? (
                <>
                  <p className="ok">이미 완료했어요</p>
                  <button type="button" className="cta" onClick={() => go('ingredients')}>
                    제작으로 이동
                  </button>
                </>
              ) : (
                <button type="button" className="cta" onClick={() => go('verify')}>
                  사진 인증하기
                </button>
              )}
            </div>
            <button type="button" className="ghost" onClick={() => go('home')}>
              홈으로
            </button>
          </section>
        )}

        {state.screen === 'verify' && (
          <section className="screen">
            <h2>인증</h2>
            <div className="camera">
              <div className="viewfinder">
                <span>시연용 카메라</span>
                <small>실제 앱은 갤러리 업로드 없이 즉시 촬영만 허용</small>
              </div>
            </div>
            <button type="button" className="cta" onClick={completeMission}>
              촬영 완료 · 인증하기
            </button>
            <button type="button" className="ghost" onClick={() => go('missions')}>
              뒤로
            </button>
          </section>
        )}

        {state.screen === 'ingredients' && (
          <section className="screen">
            <h2>제작 · 재료</h2>
            <img src="/brand/hero-soup.png" alt="" className="hero sm" />
            <div className="grid">
              {(Object.keys(INGREDIENT_META) as IngredientId[]).map((id) => (
                <div key={id} className="ing">
                  <span>{INGREDIENT_META[id].emoji}</span>
                  <b>{state.ingredients[id]}</b>
                  <small>{INGREDIENT_META[id].label}</small>
                </div>
              ))}
            </div>
            <p className="muted">재료 2개 이상이면 마녀스프를 만들 수 있어요</p>
            <button
              type="button"
              className="cta"
              disabled={totalIngredients < 2}
              onClick={makeSoup}
            >
              마녀스프 만들기
            </button>
            <Nav
              onHome={() => go('home')}
              onGacha={() => go('gacha')}
              onProfile={() => go('profile')}
            />
          </section>
        )}

        {state.screen === 'soup' && (
          <section className="screen">
            <h2>스프 완성</h2>
            <img src="/brand/hero-party.png" alt="" className="hero" />
            <div className="card celebrate">
              <strong>마녀스프가 완성됐어요</strong>
              <p>에코잼 +80 · 알맹 포인트 +500</p>
            </div>
            <button
              type="button"
              className="cta"
              onClick={() => {
                if (state.ecoJam >= 100 && !state.gachaDone) pullGacha()
                else go('gacha')
              }}
            >
              가챠 돌리기
            </button>
            <button type="button" className="ghost" onClick={() => go('profile')}>
              마이로 이동
            </button>
          </section>
        )}

        {state.screen === 'gacha' && (
          <section className="screen">
            <h2>가챠</h2>
            <img src="/brand/hero-gacha.png" alt="" className="hero sm" />
            <div className="card">
              <p>에코잼 100개로 한 번 뽑을 수 있어요</p>
              <p className="muted">보유 에코잼: {state.ecoJam}</p>
              {state.gachaDone ? (
                <p className="ok">결과: {state.gachaPrize}</p>
              ) : (
                <button
                  type="button"
                  className="cta"
                  disabled={state.ecoJam < 100}
                  onClick={pullGacha}
                >
                  뽑기
                </button>
              )}
            </div>
            <button type="button" className="cta secondary" onClick={() => go('profile')}>
              마이에서 확인
            </button>
          </section>
        )}

        {state.screen === 'profile' && (
          <section className="screen">
            <h2>마이</h2>
            <Stats state={state} big />
            <div className="card">
              <strong>시연에서 확인한 루프</strong>
              <ol className="loop">
                <li className={state.checkedIn || state.missionDone ? 'done' : ''}>출석·미션</li>
                <li className={totalIngredients > 0 || state.soupMade ? 'done' : ''}>재료 수집</li>
                <li className={state.soupMade ? 'done' : ''}>마녀스프</li>
                <li className={state.gachaDone ? 'done' : ''}>가챠·보상</li>
              </ol>
            </div>
            <button type="button" className="cta" onClick={reset}>
              다시 시연하기
            </button>
            <Nav
              onHome={() => go('home')}
              onGacha={() => go('gacha')}
              onProfile={() => go('profile')}
            />
          </section>
        )}
      </main>

      {state.screen !== 'intro' && (
        <nav className="tabbar">
          <button type="button" className={state.screen === 'ingredients' || state.screen === 'soup' ? 'on' : ''} onClick={() => go('ingredients')}>제작</button>
          <button type="button" className={state.screen === 'gacha' ? 'on' : ''} onClick={() => go('gacha')}>가챠</button>
          <button type="button" className={state.screen === 'home' || state.screen === 'missions' || state.screen === 'verify' ? 'on' : ''} onClick={() => go('home')}>홈</button>
          <button type="button" className={state.screen === 'profile' ? 'on' : ''} onClick={() => go('profile')}>마이</button>
        </nav>
      )}
    </div>
  )
}

function Stats({ state, big }: { state: DemoState; big?: boolean }) {
  return (
    <div className={`stats ${big ? 'big' : ''}`}>
      <div>
        <small>에코잼</small>
        <b>{state.ecoJam}</b>
      </div>
      <div>
        <small>알맹P</small>
        <b>{state.almangPoints}</b>
      </div>
      <div>
        <small>재료</small>
        <b>{Object.values(state.ingredients).reduce((a, b) => a + b, 0)}</b>
      </div>
    </div>
  )
}

function Nav({
  onHome,
  onGacha,
  onProfile,
}: {
  onHome: () => void
  onGacha: () => void
  onProfile: () => void
}) {
  return (
    <div className="row">
      <button type="button" className="ghost" onClick={onHome}>홈</button>
      <button type="button" className="ghost" onClick={onGacha}>가챠</button>
      <button type="button" className="ghost" onClick={onProfile}>마이</button>
    </div>
  )
}
