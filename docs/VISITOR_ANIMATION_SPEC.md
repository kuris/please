# 야간 검문소: 전설의 고향 (LEGEND PLEASE) 방문객·공간 연출 사양서

NIGHT SERIES 공통 엔진(`visitor-animation.js`, `scene-effects.js`, `ambient-sfx.js`, `visitor-animation.css`)을 조선 시대 야간 검문소 분위기에 맞게 연결했습니다.
- **전용 연출**: 흙길·짚신 발소리, 나무 대문 노크, 옷자락 스침, 바람·개 짖는 소리·풀벌레·나무 삐걱임·등불 밝기 변화, 종이 펼침 효과(현대 전자음/자동문 완전 배제).
- **기존 특수 연출 보존**: `gumihoEnding()`, `vanish`(원혼/요괴 소멸), `Sound.footstepsExit()`, `Sound.yokaiReveal()`, 업경대(거울) 감식 효과는 그대로 유지됩니다.
