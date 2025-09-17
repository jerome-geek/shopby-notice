# NHN 커머스 게시판 알림 봇

NHN 커머스 게시판을 주기적으로 크롤링하여 새로운 게시글을 알려주는 봇입니다.

## 기능

-   🔍 NHN 커머스 게시판 자동 크롤링
-   🔔 새로운 게시글 실시간 알림
-   ⏰ 주기적 스케줄링 (기본: 30분마다)
-   📊 크롤링 상태 및 히스토리 조회
-   💾 게시글 데이터 로컬 저장

## 설치

```bash
# 의존성 설치
pnpm install

# Playwright 브라우저 설치
npx playwright install chromium
```

## 사용법

### 기본 실행 (30분마다 크롤링)

```bash
pnpm start
```

### 커스텀 스케줄로 실행

```bash
# 10분마다 크롤링
pnpm start "0 */10 * * * *"

# 1시간마다 크롤링
pnpm start "0 0 * * * *"
```

### 수동 크롤링

```bash
pnpm run crawl
```

### 상태 확인

```bash
pnpm run status
```

### 알림 히스토리 조회

```bash
pnpm run history
```

### 스케줄 중지

```bash
pnpm run stop
```

## Cron 표현식

-   `0 */30 * * * *` - 30분마다
-   `0 */10 * * * *` - 10분마다
-   `0 0 * * * *` - 1시간마다
-   `0 0 */6 * * *` - 6시간마다
-   `0 0 0 * * *` - 매일 자정

## 파일 구조

```
shopby-notice/
├── src/
│   ├── crawler.js      # 크롤링 로직
│   ├── notifier.js     # 알림 기능
│   └── scheduler.js    # 스케줄러
├── data/
│   └── latest-articles.json  # 크롤링된 게시글 데이터
├── index.js            # 메인 진입점
└── package.json
```

## 알림 예시

```
🔔 새로운 게시글 2개 발견!
==================================================

1. [shop by] 중요 [배포완료] shop by 9월 정기 업데이트 11건
   📅 2025-09-17
   ⚠️  중요
   🔗 https://www.nhn-commerce.com/support/board/...

2. [고도몰] [사전] 고도몰 상품 혜택 조회 API 업데이트 (9/17)
   📅 2025-09-12
   🔗 https://www.nhn-commerce.com/support/board/...
==================================================
```

## GitHub Actions 배포

### 1. Repository 설정

1. GitHub Repository의 Settings > Secrets and variables > Actions에서 다음 시크릿을 추가:
    - `SLACK_WEBHOOK_URL`: Slack 웹훅 URL

### 2. 스케줄 설정

현재 설정: 평일 오전 9시 (한국 시간)

```yaml
schedule:
    - cron: '0 0 * * 1-5' # UTC 기준 00:00, 월-금
```

### 3. 수동 실행

-   GitHub Repository의 Actions 탭에서 "NHN 커머스 게시판 크롤링" 워크플로우 선택
-   "Run workflow" 버튼 클릭

### 4. 실행 결과 확인

-   Actions 탭에서 실행 로그 확인
-   Artifacts에서 크롤링 결과 다운로드 가능
-   카테고리별 Slack 채널로 알림 수신 (설정된 경우)

### 5. 통합 알림

-   **단일 웹훅**: `SLACK_WEBHOOK_URL` 시크릿으로 설정된 채널에 통합 알림
-   **카테고리 구분**: shop by와 고도몰 카테고리별로 게시글 수와 중요 게시글 수 표시
-   **요약 정보**: 총 게시글 수, 중요 게시글 수, 카테고리별 통계 제공

## 주의사항

-   크롤링은 서버에 부하를 주지 않도록 적절한 간격으로 실행됩니다
-   게시글 데이터는 로컬에 저장되며, 새 글만 알림됩니다
-   GitHub Actions는 무료 플랜에서 월 2,000분 제한이 있습니다
-   프로그램 종료 시 `Ctrl+C`를 사용하세요
