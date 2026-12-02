# 로컬 AI 음성 생성 가이드 (VOICE GENERATION)

## 1. 사용 모델 및 실행 환경
- **모델**: `mlx-community/Qwen3-TTS-12Hz-1.7B-VoiceDesign-4bit` (Qwen3-TTS 1.7B 4-bit MLX 양자화, Apache 2.0 라이선스)
- **런타임**: Apple Silicon MLX (`mlx-audio>=0.4.8`), Python 3.12
- **후처리**: `ffmpeg` (24kHz 모노 96kbps MP3, `-16 LUFS` 음량 정규화 및 상황별 음향 필터)
- **특징**: 실존 인물 복제 없이 Qwen3-TTS **Voice Design** 기능으로 캐릭터별 고유 목소리(`seed` 고정)를 생성하며, 공포 연출을 위해 전화(`phone`), 교내 방송(`pa`, `pa_eerie`), CCTV(`cctv`), 속삭임(`whisper`), 전통 잔향(`trad_narr`, `trad_ghost`, `trad_reaper`) 필터를 적용합니다.

## 2. 재사용 및 재생성 방법
```bash
# 전체 누락/변경분만 생성 (기존 완료 파일은 해시 캐시로 건너뜀)
HF_HUB_OFFLINE=1 ~/.venvs/qwen3-tts/bin/python tools/generate_voice.py --manifest tools/voice_manifest.json

# 특정 클립만 재생성
HF_HUB_OFFLINE=1 ~/.venvs/qwen3-tts/bin/python tools/generate_voice.py --only pa_d2_1 --force

# 전체 음성 파일 존재 여부 검증
~/.venvs/qwen3-tts/bin/python tools/generate_voice.py --verify
```

## 3. 향후 NIGHT SERIES 확장
`tools/generate_voice.py`와 `js/voice.js`는 프로젝트 독립적으로 설계되어 있어 `Night Hospital`, `Night Guard`, `Night Apartment` 등 후속작에서도 `tools/voice_manifest.json`만 작성하면 그대로 재사용할 수 있습니다.
