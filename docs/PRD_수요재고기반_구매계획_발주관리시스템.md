# 수요·재고 기반 구매계획·발주관리 시스템 PRD

문서 버전: v0.1  
작성일: 2026-08-13  
문서 상태: 초기 요구사항 정의  
대상 환경: 로컬 MVP → Vercel + Supabase 운영 배포

---

## 1. 제품 개요

### 1.1 제품명

수요·재고 기반 구매계획·발주관리 시스템

### 1.2 제품 목적

영업부서의 OL, SFDC Pipeline, Bulk-deal, 과거 실적 Trend, 수급회의 결과와 전월 말 재고·Open PO를 하나의 기준으로 통합한다.

통합된 수요와 재고를 기반으로 기기 및 옵션의 발주 필요량을 자동 산출하고, Lead Time·필요월도·Flexibility Rule·MOQ·BOM·장착율·평균 사용량을 적용하여 승인·보고·FX-LIVE 입력까지 연결한다.

이 시스템은 단순 계산 도구가 아니라 다음을 통합하는 구매계획 업무 시스템이다.

```text
수요 확정 → 재고·Open PO 확인 → 발주량 산출 → 예외 검증
→ 사장 보고·승인 → FX-LIVE 제출 → 선적·입고·PO Match·지급 추적
```

### 1.3 구축 방향

- 1단계: 로컬 컴퓨터에서 화면과 업무 흐름을 검증하는 MVP
- 2단계: Supabase 기반 데이터 저장·인증·권한 적용
- 3단계: Vercel 배포 및 업무 사용자 운영
- 4단계: SFDC, ERP, 재고, FX-LIVE, 물류·재무 시스템 연계

---

## 2. 문제 정의

현재 업무에서는 다음 문제가 발생할 가능성이 있다.

1. OL, SFDC, 수급회의 자료가 분리되어 공식 수요 기준이 불명확하다.
2. 전월 말 재고와 Open PO가 발주량 계산에 중복 또는 누락 반영될 수 있다.
3. 기기와 옵션의 산출 방식이 다르지만 동일한 수작업 자료에서 관리된다.
4. BOM, 장착율, Common품, 옵션 필수품, 평균 사용량이 산출 과정에 흩어져 있다.
5. MOQ와 Flexibility Rule 적용 결과를 체계적으로 검증하기 어렵다.
6. 수동 조정, 예외 승인, 사장 보고, FX-LIVE 입력 결과 간 변경 이력이 분리될 수 있다.
7. 발주 후 선적·통관·입고·검수·PO Match·지급까지의 후속 상태를 한 곳에서 추적하기 어렵다.

---

## 3. 목표와 성공 기준

### 3.1 제품 목표

- 수요·재고·구매조건 기반의 발주량 산출 표준화
- 기기·옵션·Common품·필수품 산출 오류 감소
- Flex·MOQ·Lead Time 예외의 사전 식별
- 사장 보고자료 작성 및 승인 소요시간 단축
- FX-LIVE 입력 전후의 수량·금액 대사
- 발주부터 입고·지급까지의 추적성 확보

### 3.2 MVP 성공 기준

- 사용자가 로컬 웹 화면에서 월별 발주계획을 생성할 수 있다.
- 수요·재고·Open PO·품목조건·BOM·장착율·평균사용량을 입력하거나 업로드할 수 있다.
- 기기와 옵션의 기본 발주량이 동일한 기준으로 재현 가능하게 계산된다.
- MOQ와 Flex 기준 초과 품목이 자동으로 표시된다.
- 수동 조정 시 변경 전·후 값과 사유가 저장된다.
- 발주금액·OL 대비 차이·예외를 보고 화면에서 확인할 수 있다.
- 승인 완료된 계획을 FX-LIVE 입력용 파일로 내려받을 수 있다.
- 실제 업무 데이터를 나중에 입력해도 구조 변경 없이 사용할 수 있다.

### 3.3 비목표 범위

초기 MVP에서는 다음을 자동 연계하지 않는다.

- SFDC 실시간 API 연계
- ERP·재고 시스템 실시간 연계
- FX-LIVE 자동 전송
- Supplier·포워더의 실시간 Tracking API
- 실제 지급 실행
- 외부 재난·기상 데이터 자동 수집

대신 CSV/Excel 업로드, 수동 입력, FX-LIVE 업로드용 파일 다운로드를 제공한다.

---

## 4. 사용자 및 권한

| 역할 | 주요 업무 | MVP 권한 |
|---|---|---|
| 영업 사용자 | OL·Bulk-deal·SFDC 보완자료 입력 | 수요 작성·조회 |
| SCM/물류 담당자 | 수요 검증, 재고·Open PO 확인, 발주량 산출 | 전체 계획 작성·수정 |
| 구매 담당자 | Supplier, MOQ, Lead Time, Flex 검토 | 구매조건·예외 검토 |
| 수급회의 담당자 | 수요 확정 및 선행재고 결정 | 회의결과 승인 |
| 부서장 | 부서 발주계획 검토 | 1차 승인 |
| 경영진 | 발주금액·예외 승인 | 최종 승인·조회 |
| 창고/품질 | 입고 및 검수 등록 | 입고·검수 입력 |
| 재무 | PO Match 및 지급상태 관리 | 지급상태 입력·조회 |
| 시스템 관리자 | 사용자·권한·마스터 관리 | 전체 관리자 |

권한은 최소한 역할(Role)과 조직/부서 범위를 함께 적용한다. 사용자는 본인 조직의 수요를 작성할 수 있고, SCM·관리자는 전체 데이터를 조회할 수 있어야 한다.

---

## 5. 업무 범위와 프로세스

### 5.1 End-to-End 프로세스

```text
0. OL 취합
  ↓
1. OL·SFDC·Bulk-deal·Trend 검증 및 수요 확정
  ↓
2. 전월 말 재고·Open PO 확인
  ↓
3. 기기 발주량 산출
  ↓
4. 옵션 발주량 산출
  ↓
5. 발주금액·OL 차이·전월/전년 비교
  ↓
6. 사장 보고·승인
  ↓
7. FX-LIVE 입력용 확정 및 파일 출력
  ↓
8. Supplier 접수·선적·통관·입고·검수·PO Match·지급 추적
```

### 5.2 프로세스 상태

```text
작성중 → 제출완료 → 검증중 → 수요확정 → 발주량산출
→ 구매검토 → 승인대기 → 승인완료 → FX-LIVE입력대기
→ 입력완료 → 선적중 → 통관중 → 입고검수 → PO Match → 지급완료
```

예외 상태:

- 수요 추가 확인
- 재고 불일치
- Open PO 납기 지연
- Lead Time 부족
- Flex 초과
- MOQ 과잉발주
- Supplier 납기 지연
- 통관 지연
- 입고 수량 차이
- Invoice 오류

---

## 6. 기능 요구사항

### 6.1 대시보드

#### 목적

현재 발주 사이클의 진행상태, 금액, 수량, 예외를 한 화면에서 확인한다.

#### 필수 기능

- 기준월 선택
- 현재 Workflow 상태 표시
- 총 발주금액
- 총 기기·옵션 발주수량
- 전월 및 전년 동월 대비 발주금액
- Flex 초과 건수
- MOQ 초과 발주금액
- Lead Time 부족 건수
- 재고 부족·과잉재고 건수
- 승인 대기 건수
- 주요 예외 목록
- 기종·Supplier·품목군 필터

### 6.2 OL·수요 입력

- Excel/CSV 업로드
- 직접 입력 및 수정
- 부서별 제출현황
- 수요월·필요월도 관리
- 수요 출처 관리: OL, SFDC, Bulk-deal, Trend, 수급회의 조정
- 수요 확정도 관리
- 수요 버전 생성
- 오류·중복·누락 검증
- 변경 전후 비교
- 수요 제외 및 취소 처리

### 6.3 SFDC·Bulk-deal 보완 입력

실시간 SFDC 연계 전까지는 수동 입력 또는 파일 업로드를 지원한다.

- 고객·프로젝트
- Opportunity 단계
- 예상 수량
- 예상 출고월
- 수주확률
- OL 반영 여부
- Bulk-deal 여부
- 선행재고 필요 여부
- 수급회의 승인 여부

### 6.4 수급회의 관리

- 회의일·참석자 등록
- 안건별 수요 목록
- 조정 전·후 수량
- 결정: 확정 반영, 일부 반영, 보류, 제외, 추가 확인
- Bulk-deal 선행재고 결정
- 담당자·기한 등록
- 회의록 첨부
- 수요 확정 버전 생성

### 6.5 재고·Open PO 관리

- 전월 말 기준일 관리
- 품목별 현재고·가용재고·예약재고·보류재고
- Open PO 잔량·Supplier·납기·입고 가능성
- 확정·지연·취소 Open PO 상태
- 가용재고 자동계산
- 재고 불일치 예외
- 장기재고 표시
- 입고예정과 필요월도 비교

### 6.6 기기 발주량 산출

기본 산식:

```text
가용재고 = 정상재고 - 예약재고 - 보류재고

기기 순소요량 = 확정수요 + 안전재고 - 가용재고 - 반영 Open PO

기기 기본발주량 = MAX(0, 기기 순소요량)

최종발주량 = 기본발주량을 MOQ/포장단위로 올림 처리
```

필수 반영항목:

- 필요월도
- Supplier별 Lead Time
- 전월 말 재고
- 반영 Open PO
- 안전재고
- Flexibility Rule
- PRT 여부 및 MOQ
- 단가·통화
- 대체기종·단종 여부

### 6.7 옵션 발주량 산출

기기 연동 옵션:

```text
기기 연동 옵션 소요량
= 기종별 확정수요 × BOM 소요수량 × 장착율
```

옵션 총소요량:

```text
옵션 총소요량
= 기기 연동 소요량
 + 평균 사용량
 + 안전재고
 + Bulk-deal 추가소요량
```

옵션 순소요량:

```text
옵션 순소요량
= 옵션 총소요량
 - 옵션 가용재고
 - 반영 Open PO
```

추가 기능:

- 기종별 필수 옵션 자동 식별
- 장착율 3M/6M/12M 선택
- 평균 사용량 3M/6M/12M 선택
- Common품 옵션코드 기준 합산
- Common품 재고 1회 차감
- 옵션 필수품 누락 검증
- 옵션별 MOQ·포장단위 적용
- 옵션별 Lead Time 및 필요월도 검증

### 6.8 Flexibility Rule 검증

기본 정책값은 입력 가능한 설정으로 둔다.

- 전월 OL 대비 허용범위: 기본 ±20%
- 전전월 OL 대비 허용범위: 기본 ±30%

판정:

```text
변경률 = (최종발주량 - 비교 OL 수량) / 비교 OL 수량
```

판정 결과:

- 정상
- 전전월 기준 확인
- Flex 초과
- 비교불가
- 신규 품목 기준 적용

Flex 초과 시 사유, Supplier 협의 여부, 승인자를 필수 입력한다.

### 6.9 MOQ 검증

```text
최종발주량 = ROUNDUP(순소요량 / MOQ, 0) × MOQ
```

필수 기능:

- 품목별 MOQ
- Supplier별 MOQ
- 포장단위
- PRT MOQ
- MOQ 반올림 전후 수량
- MOQ 초과수량
- MOQ 초과금액
- MOQ 예외 승인

### 6.10 보고·승인

보고항목:

- 당월 총 발주금액
- 전월 발주금액 및 증감
- 작년 동월 발주금액 및 증감
- 기기·옵션별 수량과 금액
- Supplier별 금액
- OL 제출수량 대비 최종 발주량
- Flex 초과 목록
- MOQ 초과금액
- Bulk-deal 선행발주
- Lead Time 부족
- 예상 잉여재고·부족재고

승인 기능:

- 승인
- 조건부 승인
- 반려
- 추가자료 요청
- 승인 시점의 발주계획 버전 고정
- 승인 후 변경 시 재승인

### 6.11 FX-LIVE 입력 지원

MVP에서는 자동 API 전송 대신 다음을 제공한다.

- 승인 완료된 발주계획 조회
- FX-LIVE 업로드 양식 다운로드
- 품목코드·Supplier·수량·단가·필요월도 검증
- 업로드 결과 수동 등록
- FX-LIVE 발주번호 등록
- 입력자료와 보고자료 대사

### 6.12 선적·입고·지급 추적

MVP는 수동 등록 중심으로 제공한다.

- Supplier 접수 여부
- 생산완료일
- 선적예정일·실제 선적일
- 운송수단·도착예정일
- 부산항·인천항·인천공항 도착지
- 통관서류 체크
- 통관상태
- 창고 입고예정일·완료일
- 입고수량 및 검수결과
- Invoice·PO·입고 3-way match
- 지급상태

---

## 7. 데이터 모델 초안

### 7.1 핵심 테이블

| 테이블 | 주요 컬럼 |
|---|---|
| users | id, name, email, department, role, status |
| planning_cycles | id, plan_month, status, version, due_date, created_by |
| demand_items | id, cycle_id, source_type, customer, project, item_code, qty, need_month, confidence, status |
| demand_decisions | id, demand_id, decision, adjusted_qty, reason, meeting_id, approved_by |
| supply_meetings | id, meeting_date, status, attendees, minutes_url |
| inventories | id, as_of_date, item_code, normal_qty, reserved_qty, blocked_qty, available_qty |
| open_pos | id, po_no, supplier_id, item_code, ordered_qty, open_qty, eta, status, receivable_rate |
| items | id, item_code, item_type, model_name, item_name, supplier_id, origin, currency, unit_price |
| purchasing_rules | id, item_id, moq, pack_size, lead_time_days, flex_prev_month, flex_prev_prev_month, valid_from, valid_to |
| bom_items | id, parent_model, child_item_code, bom_qty, required_yn, common_yn, valid_from, valid_to |
| attachment_rates | id, model_code, option_code, rate_3m, rate_6m, rate_12m, selected_period |
| usage_averages | id, item_code, avg_3m, avg_6m, avg_12m, selected_period |
| purchase_plans | id, cycle_id, item_code, demand_qty, available_qty, open_po_qty, net_requirement, final_order_qty, amount, flex_status |
| approval_requests | id, plan_id, approval_type, status, approver_id, comment, approved_at |
| shipments | id, po_no, supplier_id, ship_date, eta, arrival_port, customs_status |
| receipts | id, po_no, item_code, received_qty, inspection_status, received_at |
| invoices | id, supplier_id, invoice_no, po_no, invoice_qty, invoice_amount, match_status, payment_status |
| audit_logs | id, entity_type, entity_id, action, before_json, after_json, actor_id, created_at |

### 7.2 데이터 버전 관리

다음 데이터는 버전과 기준일을 반드시 저장한다.

- OL
- 확정수요
- 재고
- Open PO
- BOM
- 장착율
- 평균 사용량
- 구매조건
- 발주계획
- 승인계획

---

## 8. 시스템 아키텍처 방향

### 8.1 권장 기술 스택

| 영역 | 기술 |
|---|---|
| Web Framework | Next.js + TypeScript |
| UI | React + Tailwind CSS |
| 데이터베이스 | Supabase PostgreSQL |
| 인증 | Supabase Auth |
| 파일 저장 | Supabase Storage |
| 배포 | Vercel |
| 로컬 실행 | Node.js + Next.js dev server |
| 데이터 업로드 | Excel/CSV 파싱 라이브러리 |
| 리포트 | Excel 다운로드·PDF 출력 |

### 8.2 로컬 MVP 원칙

- 실제 업무 데이터가 없으므로 초기에는 빈 상태 화면을 기본으로 한다.
- 사용자가 화면에서 기준값과 마스터를 직접 입력할 수 있어야 한다.
- 개발·테스트용 샘플 데이터는 실제 업무 데이터와 분리한다.
- Supabase 연결 전에도 로컬에서 브라우저 새로고침 후 상태가 유지되도록 로컬 저장소 또는 로컬 DB를 사용한다.
- 향후 Supabase로 교체할 수 있도록 Repository/Data Access 계층을 분리한다.

### 8.3 환경변수

로컬:

```text
NEXT_PUBLIC_APP_ENV=local
NEXT_PUBLIC_SUPABASE_URL=
NEXT_PUBLIC_SUPABASE_ANON_KEY=
```

운영 배포 시 Supabase 프로젝트별 URL·Key를 Vercel 환경변수로 관리한다. 비밀키는 브라우저 코드에 노출하지 않는다.

---

## 9. 화면 구조

### 9.1 메뉴

1. 대시보드
2. 수요관리
3. 수급회의
4. 재고·Open PO
5. 기기 발주계획
6. 옵션 발주계획
7. 예외·승인
8. 사장 보고
9. FX-LIVE 제출
10. 선적·입고
11. PO Match·지급
12. 마스터 관리
13. 시스템 설정

### 9.2 화면 공통 원칙

- 기준월을 화면 상단에 항상 표시
- 현재 계획 버전과 Workflow 상태 표시
- 입력값과 계산값을 시각적으로 구분
- 수식 산출근거를 상세 화면에서 확인 가능
- 수동 변경 시 사유 필수
- 예외는 색상과 상태 아이콘으로 표시
- Excel 업로드 오류는 행·열·오류사유로 표시
- 승인 후에는 핵심 산출값을 잠금 처리

---

## 10. 비기능 요구사항

### 10.1 보안

- 이메일 기반 사용자 인증
- 역할별 접근권한
- 조직별 데이터 접근 제한
- 승인·수정·삭제 감사로그
- Supabase RLS 적용
- 파일 업로드 확장자·용량 검증
- 운영 데이터와 테스트 데이터 분리

### 10.2 성능

- 일반 목록 화면 초기 로딩 3초 이내
- 1개 계획월 기준 10,000행 수준의 업로드 처리
- 발주량 계산 완료 상태 표시
- 대량 업로드 시 진행률과 오류 다운로드 제공

### 10.3 안정성

- 계산 실패 시 원본 입력값 보존
- 승인 전 버전 복구 가능
- 업로드 실패 시 부분 반영 방지
- DB 오류 시 사용자에게 재시도 안내
- 계획 버전별 결과 재현 가능

### 10.4 감사성

다음 변경은 Before/After를 보관한다.

- 수요수량
- 재고수량
- Open PO 반영량
- BOM
- 장착율
- MOQ·Lead Time·Flex
- 최종 발주량
- 승인 상태
- FX-LIVE 제출수량

---

## 11. MVP 개발 우선순위

### Phase 1: 로컬 화면·기준 입력

- 로그인 없이 로컬 사용자 선택
- 운영기준 입력
- 산출규칙 입력
- 품목·Supplier·BOM·장착율 마스터 입력
- 수요·재고·Open PO 입력

### Phase 2: 산출 및 검증

- 기기 발주량 계산
- 옵션 발주량 계산
- Common품·필수품 검증
- MOQ 적용
- Flex 판정
- 예외 목록

### Phase 3: 보고·승인

- 대시보드
- 사장 보고 요약
- 승인 Workflow
- 변경이력
- FX-LIVE 양식 다운로드

### Phase 4: Supabase 연결

- 사용자 인증
- DB 저장
- RLS 권한
- 파일 저장
- 감사로그

### Phase 5: Vercel 배포 및 외부 연계

- Vercel 배포
- SFDC 연계
- ERP·재고·Open PO 연계
- FX-LIVE 연계
- 물류·재무 연계

---

## 12. 검수 시나리오

1. 기기 수요·재고·Open PO 기반 순소요량 계산
2. PRT MOQ 반올림
3. 옵션 장착율 적용
4. Common품 복수기종 합산 및 재고 1회 차감
5. 옵션 필수품 누락 검증
6. 전월 OL ±20% 정상 판정
7. 전전월 OL ±30% 확인 판정
8. Flex 초과 승인 생성
9. Lead Time 부족 예외 생성
10. 보고자료와 최종 발주계획 대사
11. 승인 후 수량 변경 시 재승인
12. FX-LIVE 업로드 파일 생성
13. Open PO 지연상태 반영
14. 입고수량·Invoice 차이 시 PO Match 보류
15. 사용자별 권한에 따른 화면·데이터 제한

---

## 13. 운영 전 확정이 필요한 항목

현재 기준으로 시스템을 먼저 개발하되, 다음 값은 운영 데이터 입력 전 확정해야 한다.

### 우선 확정

- OL·SFDC·Bulk-deal·Trend의 우선순위
- SFDC 단계별 반영률
- 안전재고 산식
- Open PO 상태별 반영률
- Flex 비교 기준: 수량 또는 금액
- 신규 품목 및 OL 0 품목 처리
- MOQ와 포장단위의 관계
- Supplier·품목별 Lead Time
- 단가·환율·Landed Cost 기준
- 승인 금액 및 예외 기준

### 연계 전 확정

- OL 원본 파일 구조
- SFDC 추출 필드
- ERP·재고·Open PO 코드 체계
- FX-LIVE 업로드 양식
- 입고·검수·Invoice 데이터 구조
- 사용자 조직·역할·승인자 목록

---

## 14. 완료 정의

다음 조건을 모두 만족하면 로컬 MVP 1차 완료로 본다.

- 로컬 명령어로 웹 애플리케이션을 실행할 수 있다.
- 모든 핵심 화면이 메뉴로 연결된다.
- 샘플데이터 없이도 빈 상태와 입력 안내가 정상 표시된다.
- 사용자가 운영기준·산출규칙·마스터를 입력할 수 있다.
- 수요·재고·Open PO 입력 후 기기·옵션 발주량이 계산된다.
- MOQ·Flex·Lead Time 예외가 표시된다.
- 보고요약과 FX-LIVE 업로드용 파일을 생성할 수 있다.
- 오류 및 변경이력을 확인할 수 있다.
- 향후 Supabase 연결을 위한 데이터 구조가 분리되어 있다.

---

## 15. 용어 기준

| 용어 | 정의 |
|---|---|
| OL | 영업부서가 판매계획 수량을 기종별로 취합해 공유하는 출고 Outlook |
| 필요월도 | 기기·옵션·부품이 고객 출고 또는 실제 업무에 필요한 월도 |
| Flexibility Rule | Supplier 제출 OL 대비 발주수량 변경 허용 범위 |
| PRT | A3/A4 Printer 계열 제품군 |
| 장착율 | 기기 판매 시 옵션이 함께 나가는 비율 |
| Common품 | 복수 기종에 공통으로 사용되는 품목 |
| 옵션 필수품 | 특정 기기·옵션 출하 시 반드시 포함되는 품목 |
| 평균 사용량 | 3M·6M·12M 기간별 평균 사용량 |
| MOQ | 최소 발주수량 단위 |
| BOM | 기종별 구성 자재 명세 |
| SFDC | Salesforce 영업 Pipeline 자료 |
| Open PO | 발주했으나 아직 입고되지 않은 미입고 발주 |
| FX-LIVE | 최종 발주량을 FIX하여 Supplier에 제출하는 시스템 |

