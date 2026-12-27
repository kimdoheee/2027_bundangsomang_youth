# 주일학교 출석·연간계획 웹사이트

선생님들이 링크 하나로 들어와서(뮤즈 로그인 불필요) 같은 출석·명단·연간계획을 같이 수정하는 사이트예요. 데이터는 Supabase에 저장돼서, 한 사람이 수정하면 다른 사람 화면에도 새로고침하면 바로 보여요.

## 기능
- 주일 출석: 일요일만 선택, 아이별 출석/지각/결석/조퇴 + 메모
- 아이 명단: 이름, 반/학년, 생일, 메모 추가·수정·삭제 (2027년 명단 11명 미리 입력)
- 연간 계획: 2027년 일요일 52주, 1~6월 계획 미리 입력, 월별 수정 가능
- 비밀번호: `SITE_PASSWORD`를 정하면 들어올 때 비밀번호를 물어봐요 (아이 이름·생일이 있으니 꼭 정하는 걸 추천해요)

## 배포 방법 (처음 한 번만, 약 15분)

### 1. Supabase 준비
1. https://supabase.com 에서 무료 계정을 만들고 **New project**를 눌러 프로젝트를 만들어요. (이름은 아무거나, 비밀번호는 적어 두세요)
2. 왼쪽 메뉴 **SQL Editor** → **New query**에 이 폴더의 `supabase/schema.sql` 내용을 붙여넣고 **Run**을 눌러요.
3. 새 쿼리에 `supabase/seed.sql` 내용을 붙여넣고 **Run**을 눌러요. (명단 11명과 2027년 계획이 들어가요)
4. 왼쪽 메뉴 **Project Settings → API**에서 두 값을 복사해 둬요.
   - **Project URL** (예: https://abcd.supabase.co)
   - **service_role** 키 (anon 키가 아니에요! 이 키는 절대 다른 사람에게 보여주지 마세요)

### 2. Vercel에 올리기
방법 A — GitHub 사용 (추천, 나중에 수정하기 쉬워요)
1. https://github.com 계정을 만들고 이 폴더를 새 저장소(repository)에 올려요.
2. https://vercel.com 에서 GitHub로 로그인 → **Add New → Project** → 방금 저장소를 선택해요.

방법 B — 폴더 직접 올리기
1. https://vercel.com 계정을 만들어요.
2. 컴퓨터에 Node.js를 설치하고 이 폴더에서 터미널로 `npx vercel`을 실행해 안내를 따라가요.

### 3. 환경변수 넣기 (중요)
Vercel 프로젝트 화면에서 **Settings → Environment Variables**에 아래 3개를 추가해요. (`.env.example` 참고)

| 이름 | 값 |
|---|---|
| `SUPABASE_URL` | Supabase Project URL |
| `SUPABASE_SERVICE_ROLE_KEY` | Supabase service_role 키 |
| `SITE_PASSWORD` | 선생님들과 공유할 비밀번호 |

넣은 뒤 **Deployments → 맨 위 항목 → ⋯ → Redeploy**를 눌러 다시 배포해요.

### 4. 사용하기
배포가 끝나면 `https://프로젝트이름.vercel.app` 같은 링크가 생겨요. 이 링크와 비밀번호를 선생님들께 보내면 돼요. 뮤즈 계정은 필요 없어요.

## 주의
- 링크와 비밀번호를 아는 사람은 누구나 보고 수정할 수 있어요. 비밀번호는 선생님들끼리만 공유하세요.
- `SUPABASE_SERVICE_ROLE_KEY`는 서버(Vercel)에서만 쓰이고 웹사이트 코드에는 들어가지 않아요. 그래도 다른 사람에게 보내지 마세요.
- 무료 요금제로 충분하지만, Supabase 무료 프로젝트는 오래 안 쓰면 일시정지될 수 있어요. 그때는 Supabase 대시보드에서 다시 시작하면 돼요.
- 연간 계획 7~12월은 반복 행사만 표시돼 있어요. 사이트에서 직접 채워 넣으면 돼요.
- 사순절·부활주일 등 절기 날짜는 2027년 실제 날짜와 다를 수 있으니 확인해 주세요.

## 개발자용
```bash
npm install
npm run build   # 빌드 확인
npx vercel dev  # 로컬에서 API까지 포함해 실행 (환경변수 필요)
```
