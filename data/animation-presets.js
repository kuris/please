/* =========================================================
 *  야간 검문소: 전설의 고향 (LEGEND PLEASE) 방문객·공간 연출 프리셋
 *  - 조선 시대 깊은 산속 고갯마루 검문소 전용 (전자음·자동문 배제)
 * ========================================================= */
window.ANIMATION_PRESETS = (() => {
  const PATTERNS = {
    NORMAL: {
      id: 'NORMAL', speed: 'normal', silenceMs: 120, approachMs: 380, knockCount: 0, hesitateMs: 0, shadowLeadMs: 0,
      enterClass: 'anim-enter-normal', exitClass: 'anim-exit-normal', breathe: true,
      statusApproach: '고갯길 어둠 속에서 발소리가 다가옵니다.',
      statusReady: '등불 아래 누군가 멈춰 섭니다.'
    },
    KNOCK: {
      id: 'KNOCK', speed: 'normal', silenceMs: 110, approachMs: 340, knockCount: 1, hesitateMs: 140, shadowLeadMs: 0,
      enterClass: 'anim-enter-normal', exitClass: 'anim-exit-normal', breathe: true,
      statusApproach: '나무 대문을 두드리는 소리가 들립니다.',
      statusReady: '문 너머에 길손이 서 있습니다.'
    },
    HESITANT: {
      id: 'HESITANT', speed: 'slow', silenceMs: 200, approachMs: 420, knockCount: 0, hesitateMs: 420, shadowLeadMs: 220,
      enterClass: 'anim-enter-weak', exitClass: 'anim-exit-normal', breathe: true,
      statusApproach: '초소 앞에서 잠시 머뭇거리는 기척이 느껴집니다.',
      statusReady: '길손이 조심스레 입을 엽니다.'
    },
    HURRIED: {
      id: 'HURRIED', speed: 'fast', silenceMs: 60, approachMs: 260, knockCount: 1, hesitateMs: 0, shadowLeadMs: 0,
      enterClass: 'anim-enter-hurried', exitClass: 'anim-exit-hurried', breathe: true,
      statusApproach: '다급한 짚신 발소리가 고갯길을 올라옵니다.',
      statusReady: '숨을 몰아쉬는 길손이 창구 앞에 섰습니다.'
    },
    SILENT: {
      id: 'SILENT', speed: 'silent', silenceMs: 280, approachMs: 240, knockCount: 0, hesitateMs: 140, shadowLeadMs: 140,
      enterClass: 'anim-enter-silent', exitClass: 'anim-exit-normal', breathe: false,
      statusApproach: '바람 소리 외엔 아무 기척이 없습니다...',
      statusReady: '어느새 등불 앞에 누군가 서 있습니다.'
    },
    WEAK: {
      id: 'WEAK', speed: 'slow', silenceMs: 180, approachMs: 500, knockCount: 0, hesitateMs: 240, shadowLeadMs: 0,
      enterClass: 'anim-enter-weak', exitClass: 'anim-exit-normal', breathe: true,
      statusApproach: '느리고 지친 발걸음이 다가옵니다.',
      statusReady: '길손이 천천히 고개를 듭니다.'
    },
    DOUBLE_KNOCK: {
      id: 'DOUBLE_KNOCK', speed: 'normal', silenceMs: 130, approachMs: 320, knockCount: 2, hesitateMs: 160, shadowLeadMs: 0,
      enterClass: 'anim-enter-normal', exitClass: 'anim-exit-normal', breathe: true,
      statusApproach: '나무 문을 두드린 뒤 잠시 정적이 흐릅니다...',
      statusReady: '다시 두드리는 소리와 함께 모습을 드러냅니다.'
    },
    SHADOW: {
      id: 'SHADOW', speed: 'slow', silenceMs: 160, approachMs: 360, knockCount: 0, hesitateMs: 240, shadowLeadMs: 380,
      enterClass: 'anim-enter-shadow', exitClass: 'anim-exit-normal', breathe: false,
      statusApproach: '산안개 너머로 긴 그림자가 먼저 어른거립니다.',
      statusReady: '어둠 속에서 형체가 드러납니다.'
    },
    SUDDEN: {
      id: 'SUDDEN', speed: 'silent', silenceMs: 200, approachMs: 120, knockCount: 0, hesitateMs: 60, shadowLeadMs: 0,
      enterClass: 'anim-enter-sudden', exitClass: 'anim-exit-normal', breathe: false,
      statusApproach: '고갯길이 고요합니다.',
      statusReady: '예고 없이 누군가 창구 앞에 섰습니다.'
    },
    DELAYED: {
      id: 'DELAYED', speed: 'normal', silenceMs: 160, approachMs: 340, knockCount: 1, hesitateMs: 460, shadowLeadMs: 200,
      enterClass: 'anim-enter-normal', exitClass: 'anim-exit-normal', breathe: true,
      statusApproach: '문 두드리는 소리는 들렸으나 아무도 보이지 않습니다...',
      statusReady: '잠시 후 길손이 등불 아래 모습을 보입니다.'
    },
    RETURN: {
      id: 'RETURN', speed: 'slow', silenceMs: 140, approachMs: 380, knockCount: 1, hesitateMs: 180, shadowLeadMs: 160,
      enterClass: 'anim-enter-shadow', exitClass: 'anim-exit-normal', breathe: true,
      statusApproach: '멀어졌던 발소리가 다시 검문소로 되돌아옵니다.',
      statusReady: '길손이 다시 문 앞에 섰습니다.'
    },
    EMPTY: {
      id: 'EMPTY', speed: 'normal', silenceMs: 220, approachMs: 380, knockCount: 1, hesitateMs: 320, shadowLeadMs: 180,
      enterClass: 'anim-enter-silent', exitClass: 'anim-exit-normal', breathe: false,
      statusApproach: '기척이 들려 창구 밖을 살핍니다...',
      statusReady: '등불 너머엔 바람만 스치고 있습니다.'
    }
  };

  const HOSPITAL_PROFILES = {
    checkpoint: {
      knockType: 'wood',
      doorType: 'handle',
      ambientIntervalMs: [10000, 18000],
      ambientPool: ['wind', 'dog', 'woodCreak', 'cricket', 'shadow', 'lantern']
    }
  };

  const HESITATION_ACTIONS = [
    '길손이 잠시 망설이며 주위를 살핍니다.',
    '길손이 등불 너머 검문소 안쪽을 들여다봅니다.',
    '길손이 한동안 아무 말도 하지 않습니다.',
    '길손이 말문을 열려다 잠시 멈춥니다.',
    '길손이 품에서 조용히 통행첩을 꺼내 내밉니다.'
  ];

  function hashStr(str) {
    let h = 2166136261;
    for (let i = 0; i < str.length; i++) { h ^= str.charCodeAt(i); h = Math.imul(h, 16777619); }
    return h >>> 0;
  }

  function pickPattern(visitor, dayData, index) {
    if (visitor && visitor.animPattern && PATTERNS[visitor.animPattern]) return PATTERNS[visitor.animPattern];
    const seed = hashStr(`${dayData ? dayData.id : 1}:${visitor ? visitor.id : index}`);
    const pool = ['NORMAL', 'KNOCK', 'HESITANT', 'HURRIED', 'SILENT', 'WEAK', 'DOUBLE_KNOCK', 'SHADOW', 'DELAYED'];
    return PATTERNS[pool[seed % pool.length]] || PATTERNS.NORMAL;
  }

  function pickHesitationAction(visitor, dayData) {
    if (visitor && visitor.hesitationText) return visitor.hesitationText;
    const seed = hashStr(`hes:${dayData ? dayData.id : 1}:${visitor ? visitor.id : ''}`);
    return seed % 3 === 0 ? HESITATION_ACTIONS[seed % HESITATION_ACTIONS.length] : '';
  }

  return { PATTERNS, HOSPITAL_PROFILES, HESITATION_ACTIONS, pickPattern, pickHesitationAction };
})();
