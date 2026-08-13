import fs from "node:fs/promises";
import { SpreadsheetFile, Workbook } from "@oai/artifact-tool";

const outputDir = "C:/Users/Demo/Desktop/SupaSCM/outputs/019ff8b7-90c4-7a00-a168-51a35feade3b";
await fs.mkdir(outputDir, { recursive: true });

const workbook = Workbook.create();
const names = [
  "00_사용안내",
  "01_프로세스맵",
  "02_단계별상세",
  "03_업무규칙",
  "04_데이터사전",
  "05_RACI",
  "06_KPI",
  "07_상태값",
  "08_발주계획_입력",
  "09_보고요약_템플릿",
];
const sheets = Object.fromEntries(names.map((name) => [name, workbook.worksheets.add(name)]));

const C = {
  navy: "#17365D",
  blue: "#1F4E78",
  lightBlue: "#D9EAF7",
  teal: "#0F766E",
  lightTeal: "#D9EDEB",
  orange: "#F4B183",
  lightOrange: "#FCE4D6",
  green: "#E2F0D9",
  yellow: "#FFF2CC",
  red: "#F4CCCC",
  gray: "#F2F2F2",
  darkGray: "#666666",
  border: "#D9E1F2",
  white: "#FFFFFF",
  black: "#000000",
};

function title(sheet, text, lastCol = "H") {
  sheet.mergeCells(`A1:${lastCol}1`);
  sheet.getRange("A1").values = [[text]];
  sheet.getRange(`A1:${lastCol}1`).format = {
    fill: C.navy,
    font: { bold: true, color: C.white, size: 16 },
    horizontalAlignment: "center",
    verticalAlignment: "center",
  };
  sheet.getRange(`A1:${lastCol}1`).format.rowHeight = 30;
}

function subtitle(sheet, text, lastCol = "H") {
  sheet.mergeCells(`A2:${lastCol}2`);
  sheet.getRange("A2").values = [[text]];
  sheet.getRange(`A2:${lastCol}2`).format = {
    fill: C.lightBlue,
    font: { color: C.darkGray, italic: true },
    wrapText: true,
    verticalAlignment: "center",
  };
  sheet.getRange(`A2:${lastCol}2`).format.rowHeight = 28;
}

function header(sheet, range) {
  sheet.getRange(range).format = {
    fill: C.blue,
    font: { bold: true, color: C.white },
    horizontalAlignment: "center",
    verticalAlignment: "center",
    wrapText: true,
    borders: { preset: "all", style: "thin", color: C.white },
  };
}

function body(sheet, range) {
  sheet.getRange(range).format = {
    verticalAlignment: "top",
    wrapText: true,
    borders: { preset: "inside", style: "thin", color: C.border },
  };
}

function section(sheet, range, text) {
  sheet.mergeCells(range);
  sheet.getRange(range.split(":")[0]).values = [[text]];
  sheet.getRange(range).format = {
    fill: C.teal,
    font: { bold: true, color: C.white },
    verticalAlignment: "center",
  };
}

function setWidths(sheet, widths) {
  for (const [col, width] of Object.entries(widths)) {
    sheet.getRange(`${col}:${col}`).format.columnWidth = width;
  }
}

function setCommon(sheet) {
  sheet.showGridLines = false;
  sheet.getUsedRange()?.format?.font && (sheet.getUsedRange().format.font.name = "Aptos");
}

// 00_사용안내
{
  const s = sheets["00_사용안내"];
  title(s, "수요·재고 기반 구매계획 및 발주관리 업무 엑셀", "H");
  subtitle(s, "업무 프로세스 정의서 + 발주량 산출 템플릿 + 보고요약 양식", "H");
  section(s, "A4:H4", "사용 목적");
  s.getRange("A5:H7").values = [
    ["본 파일은 OL, SFDC, 수급회의, 과거 Trend, 재고, Open PO 및 구매조건을 기반으로 기기·옵션 발주계획을 수립하는 업무용 기준서입니다.", null, null, null, null, null, null, null],
    ["문서형 시트는 업무 표준화와 시스템 요구사항 정의에 사용하고, '08_발주계획_입력' 시트는 실제 산출 템플릿으로 사용합니다.", null, null, null, null, null, null, null],
    ["샘플 행은 계산 구조 확인용입니다. 실제 업무 적용 시 품목·수량·단가·재고·OL을 회사 기준 데이터로 교체하십시오.", null, null, null, null, null, null, null],
  ];
  s.mergeCells("A5:H5"); s.mergeCells("A6:H6"); s.mergeCells("A7:H7");
  body(s, "A5:H7");
  section(s, "A9:H9", "시트 구성");
  s.getRange("A10:C20").values = [
    ["시트", "용도", "주요 사용자"],
    ["01_프로세스맵", "전체 업무 흐름 및 단계 요약", "전 부서"],
    ["02_단계별상세", "단계·세부업무·입력·검증·산출물 정의", "SCM/구매/물류"],
    ["03_업무규칙", "발주량·MOQ·Flex·BOM·재고 산식 규정", "SCM/구매/IT"],
    ["04_데이터사전", "시스템 구축용 데이터 항목 및 관리기준", "IT/현업"],
    ["05_RACI", "조직별 역할과 책임", "부서장/프로세스 오너"],
    ["06_KPI", "운영 성과지표 정의", "관리자/경영진"],
    ["07_상태값", "업무 상태·예외 상태·승인 상태", "IT/현업"],
    ["08_발주계획_입력", "기기·옵션 발주량 산출 입력 템플릿", "SCM/구매"],
    ["09_보고요약_템플릿", "당월·전월·전년·OL 비교 보고", "경영진 보고"],
    ["주의", "공식 발주 전 확정수요·재고·Open PO·Supplier 조건을 재검증", "프로세스 오너"],
  ];
  header(s, "A10:C10"); body(s, "A11:C20");
  section(s, "E9:H9", "핵심 계산 흐름");
  s.getRange("E10:H17").values = [
    ["1", "확정수요", "OL + 승인 SFDC + Bulk-deal + 수급회의", "입력"],
    ["2", "가용공급", "전월 정상재고 - 예약/보류 + 반영 Open PO", "입력/검증"],
    ["3", "기본소요량", "기기: 수요 / 옵션: 수요×BOM×장착율 + 평균사용량", "계산"],
    ["4", "순소요량", "기본소요량 + 안전재고 - 가용재고 - Open PO", "계산"],
    ["5", "최종발주량", "순소요량을 MOQ/포장단위로 반올림", "계산"],
    ["6", "Flex 검증", "전월 OL ±20%, 전전월 OL ±30% 기준", "예외"],
    ["7", "보고·승인", "금액·수량·차이·예외 보고", "승인"],
    ["8", "FX-LIVE", "승인된 발주량 최종 FIX 및 Supplier 제출", "실행"],
  ];
  header(s, "E10:H10"); body(s, "E11:H17");
  setWidths(s, {A:18, B:42, C:18, D:3, E:10, F:18, G:46, H:14});
  s.freezePanes.freezeRows(2);
}

// 01_프로세스맵
{
  const s = sheets["01_프로세스맵"];
  title(s, "01. 업무 프로세스 맵", "G");
  subtitle(s, "OL 취합부터 Supplier 지급까지의 End-to-End 업무 흐름", "G");
  s.getRange("A4:G12").values = [
    ["단계", "프로세스", "핵심 목적", "주요 입력", "주요 산출물", "주요 책임", "Gate"],
    ["0", "OL 취합", "영업부서별 판매계획 통합", "부서별 OL", "통합 OL", "영업/SCM", "제출완료"],
    ["1", "수요 확인 및 확정", "OL·SFDC·Trend·Bulk-deal 검증", "OL, SFDC, 과거 실적, 회의결과", "당월 확정수요", "SCM/수급회의", "수요확정"],
    ["2", "재고·Open PO 확인", "중복발주 방지 및 가용공급 산정", "전월 재고, Open PO", "가용재고·반영 Open PO", "SCM/물류", "재고확인"],
    ["3", "기기 발주량 산출", "필요월도와 공급조건을 반영한 기기 발주", "수요, 재고, LT, Flex, MOQ", "기기 발주계획", "SCM/구매", "기기계획"],
    ["4", "옵션 발주량 산출", "BOM·장착율·평균사용량 기반 옵션 발주", "BOM, 장착율, 평균사용량, 옵션재고", "옵션 발주계획", "SCM/구매", "옵션계획"],
    ["5", "보고·승인", "금액 및 차이 분석 후 승인", "기기·옵션 계획", "사장 보고자료·승인", "부서장/경영진", "승인완료"],
    ["6", "FX-LIVE 입력", "Supplier 제출용 발주량 확정", "승인 발주계획", "FX-LIVE 발주번호", "SCM/구매", "입력완료"],
    ["7", "물류·입고·지급", "선적·통관·입고·PO Match·지급", "PO, 선적서류, Invoice", "입고·지급 완료", "물류/재무", "지급완료"],
  ];
  header(s, "A4:G4"); body(s, "A5:G12");
  s.getRange("A5:A12").format.horizontalAlignment = "center";
  s.getRange("G5:G12").format.font = { bold: true, color: C.blue };
  setWidths(s, {A:8, B:24, C:34, D:44, E:34, F:20, G:16});
  s.freezePanes.freezeRows(4);
}

// 02_단계별상세
{
  const s = sheets["02_단계별상세"];
  title(s, "02. 단계별 상세 업무 정의", "J");
  subtitle(s, "현업 업무 원문은 별도 열에 그대로 보존하고, 시스템화에 필요한 입력·검증·산출·예외를 추가 정의", "J");
  s.getRange("A4:J4").values = [["단계", "세부단계", "현업 원문(수정 금지)", "업무 목적", "주요 입력", "주요 처리", "검증·통제", "主要 산출물", "责任 조직", "시스템 기능"]];
  header(s, "A4:J4");
  const rows = [
    ["0", "OL 취합", "원문에 없음 — 별도 사이클로 추정", "영업부서별 OL을 통합", "부서별 OL", "제출·취합·버전생성", "누락·중복·코드·월도", "통합 OL", "영업/SCM", "업로드·마감·버전관리"],
    ["1", "OL 자료 검증 확인", "OL 및 과거 Trend", "OL 오류와 비정상 수요 제거", "OL, 과거 실적", "전월·전년·평균 대비 비교", "급증·급감·중복·단종", "오류수정 OL", "SCM/영업", "검증경고·수정이력"],
    ["1", "SFDC 중요 파이프라인 확인", "SFDC 자료", "OL 미반영 중요 수요 확인", "SFDC Pipeline", "기회단계·확률·예상월도 확인", "OL 중복·확률·Bulk-deal", "추가수요 목록", "영업/SCM", "SFDC 연계·반영률"],
    ["1", "OL 외 추가 Bulk-deal 수요 확인 및 반영", "", "대량수요의 사전재고 여부 결정", "영업확인·SFDC", "수량·납기·위험도 검토", "실패시 잉여재고·승인", "Bulk-deal 수요", "영업/수급회의", "별도 수요유형"],
    ["1", "과거 각 월도별 실적 Trend 확인 및 비교", "과거 실적 data", "수요의 현실성 검증", "3/6/12M 실적", "평균·전년동월·달성률 분석", "일회성 출고·계절성", "Trend 분석", "SCM", "Trend 대시보드"],
    ["1", "수급회의 개최", "수요확인 (OL 및 과거 Trend - 수급회의)", "월별 수요 최종 검증 및 선확보 결정", "OL·SFDC·Trend", "조정·승인·후속조치 결정", "회의록·결정자·기한", "회의결과", "수급회의", "회의안건·결정이력"],
    ["1", "당월 수요 확정", "원문에 명시 없음 — 확정 행위 추정", "발주계획 공식 기준 생성", "검증수요·회의결과", "확정 버전 생성", "변경시 재승인", "확정수요", "SCM/부서장", "버전·상태관리"],
    ["2", "전월말 기기 재고 조회", "전월도 기기 재고확인", "가용재고 확인", "전월마감재고", "정상·예약·보류 구분", "재고불일치·장기재고", "가용기기재고", "물류/SCM", "재고연계·마감기준일"],
    ["2", "미입고 발주 확인(Open PO)", "원문에 없음 — 필요 여부 확인", "이미 확보된 수량 중복발주 방지", "Open PO", "잔량·납기·입고가능성 확인", "지연 PO·중복반영", "반영 Open PO", "SCM/구매", "PO연계·납기상태"],
    ["3", "입고 필요 월도 결정", "필요월도 고려", "출고예정월에 맞춰 납기 역산", "수요월·출고예정", "승인·생산·운송·통관 반영", "LT 부족·납기위험", "요청 납기", "SCM/구매", "납기 역산"],
    ["3", "Lead time 확인", "Lead time 고려", "Supplier별 공급기간 반영", "Supplier 조건", "생산·운송·통관·검수 합산", "최근 지연·재난", "총 LT", "구매/물류", "Supplier 조건마스터"],
    ["3", "기기 소요량 계산", "재고 및 수요 기준으로 기기 발주량 산출", "기기 순소요량 산출", "수요·재고·Open PO", "수요+안전재고-공급량", "음수·중복·모델전환", "기기 발주량", "SCM", "수식계산"],
    ["3", "Flexibility rule 검증", "Flexibility rule 고려", "OL 대비 변경허용범위 확인", "전월·전전월 OL", "변경률 및 초과여부 계산", "±20%·±30%·사유", "Flex 판정", "구매/SCM", "예외·승인"],
    ["3", "PRT MOQ 적용", "PRT는 MOQ 적용필요", "A3/A4 Printer 최소발주 반영", "기기 순소요·MOQ", "MOQ 단위 반올림", "과잉수량·금액", "최종 PRT발주", "구매", "MOQ 계산"],
    ["4", "기기별 필수 옵션 식별", "BOM", "출하 필수 옵션 누락 방지", "BOM·기종", "필수·선택·조건부 구분", "BOM 유효기간·대체품", "필수옵션 목록", "SCM/구매", "BOM 조회"],
    ["4", "기기 장착율 확인", "기기 장착율", "옵션 연동수요 계산", "장착율 이력", "3/6/12M 또는 승인율 적용", "장착율 누락·비정상", "적용 장착율", "SCM/영업", "장착율 마스터"],
    ["4", "평균 사용량 확인", "평균 사용량", "소모·공통 옵션의 반복수요 반영", "3/6/12M 사용량", "기간별 평균 선택", "일회성·계절성", "평균 사용량", "SCM", "평균사용량 계산"],
    ["4", "옵션 소요량 산출", "기기 이외 필요 옵션 수량 산출", "기기 연동·반복 사용량 계산", "수요·BOM·장착율·평균", "합산·안전재고 반영", "기기별·옵션별 누락", "옵션 총소요량", "SCM", "수식계산"],
    ["4", "복수기종 Common품 합산", "복수기종 common품 고려 필요", "공통품 중복계산 방지", "기종별 옵션수요", "옵션코드 기준 합산", "재고 1회 차감", "Common 순소요", "SCM", "공통품 통합"],
    ["4", "옵션 필수품 확인", "옵션 필수품 고려 필요", "필수품 결품 방지", "조건부 BOM", "관련 출하량에 100% 적용", "조건별 누락", "필수품 소요량", "SCM/물류", "필수품 검증"],
    ["4", "옵션 전월도 재고 차감", "옵션 전월도 재고기준", "기존재고 우선 사용", "옵션재고·Open PO", "가용재고·반영PO 차감", "예약·보류·장기재고", "옵션 순소요", "물류/SCM", "재고연계"],
    ["4", "LT·필요월도·Flex 반영", "lead time, 필요월도, flex 룰 고려", "옵션 구매조건 적용", "LT·필요월도·OL", "납기 및 변경률 판정", "초과시 승인", "최종 옵션계획", "구매/SCM", "예외처리"],
    ["4", "옵션 MOQ 적용", "MOQ적용 필수", "최소 구매단위 반영", "순소요·MOQ", "MOQ 단위 반올림", "MOQ 초과수량·금액", "최종 옵션발주", "구매", "MOQ 계산"],
    ["5", "당월 총 발주금액 집계", "총 당월도 발주금액", "당월 구매규모 산출", "최종수량·단가", "기기·옵션·부대비 합산", "단가·통화·환율", "총 발주금액", "SCM/재무", "요약집계"],
    ["5", "전월 및 작년 동월 발주금액 비교", "전월도와의 발주금액비교", "증감원인 파악", "과거 발주금액", "증감액·증감률 계산", "금액기준일·환율", "비교분석", "SCM/재무", "보고템플릿"],
    ["5", "OL 제출치 대비 비교 및 차이분 원인 확인", "전월도 구입 OL 제출치와 실제 발주필요 수량 비교", "OL과 발주량 차이 설명", "OL·실제발주량", "차이수량·차이율·사유", "Flex 초과·수요변경", "차이분석", "SCM/구매", "차이사유 관리"],
    ["5", "보고 자료 작성", "발주 사장 보고용 자료 출력", "승인용 경영진 자료 작성", "집계·예외·차이", "요약·상세·이슈 작성", "보고·FX-LIVE 일치", "사장 보고자료", "SCM", "PDF/Excel 출력"],
    ["5", "사장 보고 및 승인", "원문에 없음 — 보고 후 절차 확인", "발주계획 승인", "보고자료", "승인·조건부승인·반려", "승인자·일시·변경이력", "승인계획", "경영진", "결재 Workflow"],
    ["6", "발주량 시스템 입력", "발주량 System 입력", "Supplier 제출용 수량 FIX", "승인 발주계획", "FX-LIVE 입력·제출", "품목·수량·금액 일치", "FX-LIVE PO", "SCM/구매", "ERP/FX-LIVE 연계"],
    ["6", "입력 결과 검증", "원문에 없음 — 검증 절차 확인", "입력 누락·오류 확인", "FX-LIVE 결과", "성공·실패·차이 확인", "보고자료와 대사", "입력검증 결과", "SCM/구매", "결과대사"],
    ["7", "발주 및 발주 수량에 대한 입고 일정 확인", "원문에 없음 — 본사 접수·입고 등", "Supplier 접수·납기 확인", "PO·승인계획", "접수·생산·납기 확인", "납기 지연·수량 변경", "확정 납기", "구매/SCM", "납기관리"],
    ["7", "각 Supplier 별/상품별 현지 선적 여부 확인 및 입고 일정 관리", "원문에 없음 — 본사 접수·입고 등", "선적 및 운송상태 관리", "선적서류·운송정보", "현지선적·도착예정 관리", "태풍·지진·기상·전쟁", "선적/도착계획", "물류/구매", "물류 Tracking"],
    ["7", "한국 도착 예정 확인 및 통관 준비", "원문에 없음 — 본사 접수·입고 등", "통관 지연 방지", "Invoice·Packing List·B/L", "서류·HS Code·인증 검토", "서류누락·수량오류", "통관준비 완료", "물류/통관", "통관 체크리스트"],
    ["7", "통관 및 창고 입고 일정 관리", "원문에 없음 — 본사 접수·입고 등", "국내 도착 및 입고 일정 관리", "통관결과·운송계획", "통관·국내운송·입고", "필요월도 준수", "입고예정/완료", "물류/창고", "입고일정관리"],
    ["7", "입고 수량 및 상태 검수", "원문에 없음 — 본사 접수·입고 등", "수량·품질·구성 확인", "PO·Packing List·실물", "수량·외관·Serial·옵션 검수", "파손·누락·오입고", "검수결과", "창고/품질", "검수등록"],
    ["7", "Invoice 와 수량 확인 및 지불을 위한 시스템 처리 (PO Match)", "원문에 없음 — 본사 접수·입고 등", "지급 가능 여부 확인", "PO·입고·Invoice", "3-way match", "수량·단가·금액 차이", "PO Match 결과", "재무/구매", "지급Workflow"],
    ["7", "상기 PO Match 를 통한 각 Supplier 별 지불 처리", "원문에 없음 — 본사 접수·입고 등", "정상 지급 및 이력관리", "Match 완료자료", "지급승인·지급·보관", "지급조건·클레임·차감", "지급완료", "재무", "지급상태관리"],
  ];
  s.getRange(`A5:J${4 + rows.length}`).values = rows;
  body(s, `A5:J${4 + rows.length}`);
  s.getRange(`A5:A${4 + rows.length}`).format.horizontalAlignment = "center";
  s.getRange(`A5:C${4 + rows.length}`).format.fill = C.gray;
  s.getRange(`J5:J${4 + rows.length}`).format.fill = C.lightTeal;
  setWidths(s, {A:8, B:28, C:34, D:30, E:30, F:38, G:38, H:25, I:18, J:28});
  s.freezePanes.freezeRows(4);
}

// 03_업무규칙
{
  const s = sheets["03_업무규칙"];
  title(s, "03. 업무 규칙 및 산출 로직", "F");
  subtitle(s, "현업 정책 확정 시 기준값을 조정할 수 있도록 규칙을 표 형태로 관리", "F");
  s.getRange("A4:F4").values = [["Rule ID", "구분", "업무 규칙", "산식/판정", "예외 처리", "필수 입력"]];
  header(s, "A4:F4");
  const rows = [
    ["R-001", "수요", "공식수요는 검증 OL + 승인 SFDC + 승인 Bulk-deal + 수급회의 조정 - 취소/중복수요로 구성", "확정수요 = OL + SFDC + Bulk-deal + 조정 - 제외", "승인되지 않은 SFDC는 참고수요", "출처·확정상태·버전"],
    ["R-002", "수요", "OL·SFDC·Bulk-deal은 수요유형을 구분하여 관리", "수요유형별 반영률 또는 승인상태 적용", "수주확정 전 선행발주는 별도 승인", "수요유형·확정도"],
    ["R-003", "재고", "가용재고는 정상재고에서 예약·출고예정·보류재고를 제외", "가용재고 = 정상재고 - 예약 - 보류", "전시·샘플은 판매가능 여부에 따라 판단", "재고상태·기준일"],
    ["R-004", "Open PO", "입고 가능성이 확인된 Open PO만 공급량으로 반영", "반영PO = 잔여수량 × 입고가능성", "지연 PO는 위험재고로 별도 표시", "잔량·입고예정일·상태"],
    ["R-005", "기기", "기기 순소요량은 확정수요와 안전재고에서 재고 및 반영 Open PO를 차감", "순소요 = 수요 + 안전재고 - 가용재고 - 반영PO", "음수는 0으로 처리", "수요·안전재고·재고·Open PO"],
    ["R-006", "Lead Time", "필요월도에서 승인·생산·운송·통관·검수기간을 역산", "발주가능일 = 필요월도 - 총LT", "발주가능일 경과 시 납기위험", "필요월도·Supplier·LT"],
    ["R-007", "Flex", "전월 OL 대비 ±20%, 전전월 OL 대비 ±30% 변경허용범위 검증", "변경률 = (발주량-OL)/OL", "초과 시 사유·협의·승인 필수", "전월OL·전전월OL·사유"],
    ["R-008", "MOQ", "MOQ 및 포장단위에 맞춰 발주량을 올림 처리", "최종발주 = ROUNDUP(순소요/MOQ,0)×MOQ", "MOQ 초과수량·금액 보고", "MOQ·포장단위"],
    ["R-009", "PRT", "A3/A4 Printer는 별도 PRT MOQ 적용", "기기 최종발주 = ROUNDUP(순소요/PRT MOQ,0)×PRT MOQ", "기종별·Supplier별 MOQ 관리", "PRT 여부·MOQ"],
    ["R-010", "옵션", "옵션 기기연동 소요는 기기수요×BOM×장착율로 산출", "옵션 연동소요 = 수요×BOM×장착율", "장착율 미등록 시 계산 중지 또는 승인", "BOM·장착율"],
    ["R-011", "옵션", "옵션 총소요는 기기연동 소요 + 평균사용량 + 안전재고 + Bulk-deal 추가분", "총소요 = 연동소요 + 평균 + 안전재고 + Bulk-deal", "평균기간은 3/6/12M 선택", "평균사용량·기간"],
    ["R-012", "Common", "Common품은 옵션코드 기준으로 복수기종 수요를 합산 후 재고를 1회 차감", "Common소요 = A+B+C - Common재고 - Open PO", "기종별 중복차감 금지", "공통품 여부·옵션코드"],
    ["R-013", "필수품", "옵션 필수품은 해당 기기 또는 옵션 출하량에 필수 BOM 수량을 적용", "필수품 소요 = 관련출하량×필수 BOM", "필수품 누락 시 경고/차단", "필수여부·조건"],
    ["R-014", "보고", "보고자료의 수량·금액은 승인 전 FX-LIVE 입력자료와 대사", "보고합계 = 입력합계", "차이 발생 시 입력 중지", "승인번호·대사결과"],
    ["R-015", "입고", "PO·Packing List·실입고수량·Invoice를 대조", "3-way 또는 4-way match", "차이 시 지급보류/클레임", "PO·입고·Invoice"],
  ];
  s.getRange(`A5:F${4 + rows.length}`).values = rows;
  body(s, `A5:F${4 + rows.length}`);
  s.getRange(`A5:A${4 + rows.length}`).format.font = { bold: true, color: C.blue };
  s.getRange(`A5:B${4 + rows.length}`).format.fill = C.lightBlue;
  setWidths(s, {A:12, B:14, C:58, D:46, E:38, F:28});
  s.freezePanes.freezeRows(4);
}

// 04_데이터사전
{
  const s = sheets["04_데이터사전"];
  title(s, "04. 데이터 사전", "H");
  subtitle(s, "시스템 구축 시 필요한 데이터 항목·정의·형식·출처·검증기준", "H");
  s.getRange("A4:H4").values = [["데이터영역", "필드명", "업무 정의", "필수 여부", "데이터 형식", "주요 출처", "검증 기준", "변경주기"]];
  header(s, "A4:H4");
  const rows = [
    ["수요", "수요월", "수요가 발생하는 월도", "필수", "YYYY-MM", "OL/SFDC", "과거월·누락 확인", "월"],
    ["수요", "필요월도", "고객 출고 또는 실제 사용 필요월도", "필수", "YYYY-MM", "OL/수급회의", "수요월과 구분", "월"],
    ["수요", "품목코드/기종", "기기 또는 옵션을 식별하는 코드", "필수", "문자", "마스터/OL", "유효코드 확인", "수시"],
    ["수요", "수요수량", "판매·출고·사용 계획 수량", "필수", "정수", "OL/SFDC", "음수 금지", "월"],
    ["수요", "수요유형", "OL/SFDC/Bulk-deal/Trend 등 출처", "필수", "코드", "업무입력", "허용값 검증", "월"],
    ["재고", "전월말재고", "전월 마감 기준 재고", "필수", "정수", "ERP/창고", "마감일 기준", "월"],
    ["재고", "예약·보류재고", "사용 불가 또는 특정 출고 예약 재고", "조건부", "정수", "ERP/창고", "정상재고와 중복 차감 금지", "일/월"],
    ["구매", "Open PO 잔량", "발주했으나 미입고인 잔여수량", "조건부", "정수", "ERP/Supplier", "PO 중복 여부", "일"],
    ["구매", "Supplier", "공급업체 또는 출하지", "필수", "코드", "구매마스터", "허용 Supplier", "수시"],
    ["구매", "Lead Time", "생산·운송·통관·검수 총기간", "필수", "일수", "Supplier 마스터", "양수·최근실적", "월"],
    ["구매", "MOQ", "최소 구매수량 단위", "필수", "정수", "구매조건", "0 초과", "수시"],
    ["구매", "단가", "품목 단위 구매가격", "필수", "금액", "가격마스터", "통화 확인", "월"],
    ["기준", "전월 OL", "Supplier 또는 내부 기준 전월 제출 OL", "조건부", "정수", "OL 이력", "Flex 계산용", "월"],
    ["기준", "전전월 OL", "Flex 30% 비교 기준 OL", "조건부", "정수", "OL 이력", "Flex 계산용", "월"],
    ["BOM", "BOM 소요수량", "기종별 옵션·부품 구성수량", "조건부", "소수/정수", "BOM 마스터", "유효기간·대체품", "수시"],
    ["BOM", "장착율", "기기 판매 시 옵션 동반 비율", "조건부", "%", "실적/영업", "0~100%", "월/분기"],
    ["BOM", "필수여부", "특정 기기·옵션 출하 시 반드시 필요한지 여부", "필수", "Y/N", "BOM/업무규칙", "Y/N", "수시"],
    ["BOM", "Common품 여부", "복수기종 공통 사용 여부", "필수", "Y/N", "BOM", "공통품 중복차감 방지", "수시"],
    ["실행", "FX-LIVE 발주번호", "최종 Supplier 제출 후 생성된 발주번호", "조건부", "문자", "FX-LIVE", "승인계획과 대사", "월"],
    ["물류", "선적예정일/도착예정일", "Supplier 출하 및 한국 도착 예정일", "조건부", "YYYY-MM-DD", "Supplier/포워더", "필요월도 준수", "일"],
    ["입고", "입고수량/검수결과", "실제 입고 및 상태 검수 결과", "조건부", "정수/코드", "창고", "PO·Packing List 대조", "입고시"],
    ["지급", "Invoice/PO Match", "지급 대상 Invoice와 PO·입고 대사 결과", "조건부", "문자/코드", "재무/구매", "수량·금액 일치", "입고시"],
  ];
  s.getRange(`A5:H${4 + rows.length}`).values = rows;
  body(s, `A5:H${4 + rows.length}`);
  s.getRange(`D5:D${4 + rows.length}`).format.horizontalAlignment = "center";
  s.getRange(`D5:D${4 + rows.length}`).conditionalFormats.add("containsText", {text:"필수", format:{fill:C.lightOrange, font:{bold:true}}});
  setWidths(s, {A:14, B:22, C:42, D:12, E:16, F:22, G:34, H:14});
  s.freezePanes.freezeRows(4);
}

// 05_RACI
{
  const s = sheets["05_RACI"];
  title(s, "05. RACI 책임 매트릭스", "I");
  subtitle(s, "R=수행, A=최종책임, C=협의, I=공유", "I");
  s.getRange("A4:I4").values = [["업무단계", "영업", "SCM/물류", "구매", "수급회의", "경영진", "창고/품질", "재무", "주요 책임"]];
  header(s, "A4:I4");
  const rows = [
    ["OL 취합", "R", "A", "I", "I", "I", "I", "I", "통합 OL 및 마감"],
    ["OL 검증", "R", "A", "C", "I", "I", "I", "I", "오류·Trend 검증"],
    ["SFDC/Bulk-deal 확인", "R", "A", "C", "C", "I", "I", "추가수요 확정근거"],
    ["수급회의", "C", "R", "C", "A", "I", "I", "I", "수요 최종검증"],
    ["수요 확정", "C", "A", "C", "C", "I", "I", "I", "확정 버전 생성"],
    ["재고/Open PO", "I", "A/R", "C", "I", "I", "C", "I", "가용공급 산정"],
    ["기기 발주량", "C", "A/R", "C", "C", "I", "I", "I", "기기 발주계획"],
    ["옵션 발주량", "C", "A/R", "C", "C", "I", "C", "I", "BOM·장착율·MOQ"],
    ["사장 보고", "I", "R", "C", "C", "A", "I", "C", "금액·차이·예외"],
    ["FX-LIVE 입력", "I", "A/R", "R", "I", "I", "I", "I", "최종 FIX 및 Supplier 제출"],
    ["선적·통관·입고", "I", "A/R", "R", "I", "I", "R", "I", "납기·입고 관리"],
    ["PO Match·지급", "I", "C", "C", "I", "I", "C", "A/R", "지급 통제"],
  ];
  s.getRange(`A5:I${4 + rows.length}`).values = rows;
  body(s, `A5:I${4 + rows.length}`);
  s.getRange(`B5:H${4 + rows.length}`).format.horizontalAlignment = "center";
  s.getRange(`B5:H${4 + rows.length}`).conditionalFormats.add("containsText", {text:"A", format:{fill:C.orange, font:{bold:true}}});
  s.getRange(`B5:H${4 + rows.length}`).conditionalFormats.add("containsText", {text:"R", format:{fill:C.green, font:{bold:true}}});
  setWidths(s, {A:24, B:12, C:14, D:12, E:14, F:12, G:14, H:12, I:36});
  s.freezePanes.freezeRows(4);
}

// 06_KPI
{
  const s = sheets["06_KPI"];
  title(s, "06. KPI 정의", "G");
  subtitle(s, "프로세스 안정화와 발주 정확도·납기·재고·통제 수준을 측정하는 운영지표", "G");
  s.getRange("A4:G4").values = [["KPI ID", "지표명", "정의", "산식", "목표 방향", "주기", "데이터 출처"]];
  header(s, "A4:G4");
  const rows = [
    ["K-001", "OL 제출 적시율", "마감일까지 OL을 제출한 부서 비율", "기한내 제출부서/전체부서", "높을수록 좋음", "월", "OL 이력"],
    ["K-002", "OL 오류율", "검증 후 오류가 발견된 OL 비율", "오류 OL/전체 OL", "낮을수록 좋음", "월", "검증로그"],
    ["K-003", "OL 대비 실제 발주 편차", "OL 제출수량과 최종 발주수량의 차이", "(발주-OL)/OL", "절대값 낮을수록 좋음", "월", "OL/발주계획"],
    ["K-004", "Flex 초과율", "허용범위를 초과한 발주 건 비율", "Flex초과건/전체발주건", "낮을수록 좋음", "월", "발주계획"],
    ["K-005", "MOQ 초과 발주금액", "MOQ 반올림으로 증가한 초과금액", "MOQ초과수량×단가", "낮을수록 좋음", "월", "발주계획"],
    ["K-006", "수요 대비 재고 커버리지", "현재 가용재고가 커버하는 수요 기간", "가용재고/월평균수요", "적정범위 관리", "월", "재고/수요"],
    ["K-007", "재고부족 발생률", "필요월도에 재고가 부족한 품목 비율", "부족품목/전체품목", "낮을수록 좋음", "월", "재고/수요"],
    ["K-008", "Supplier 납기 준수율", "요청 납기 내 입고된 PO 비율", "정시입고 PO/전체 PO", "높을수록 좋음", "월", "PO/입고"],
    ["K-009", "필요월도 내 입고율", "필요월도 내 정상 입고된 품목 비율", "필요월도내 입고/전체입고", "높을수록 좋음", "월", "입고"],
    ["K-010", "입고 수량 차이율", "PO 또는 Packing List 대비 실제 입고 차이", "차이수량/발주수량", "낮을수록 좋음", "월", "입고검수"],
    ["K-011", "PO Match 오류율", "PO·입고·Invoice 불일치 비율", "오류 Invoice/전체 Invoice", "낮을수록 좋음", "월", "재무"],
    ["K-012", "발주계획 수립 소요기간", "OL 마감부터 FX-LIVE 입력까지 소요기간", "입력완료일-OL마감일", "짧을수록 좋음", "월", "Workflow"],
  ];
  s.getRange(`A5:G${4 + rows.length}`).values = rows;
  body(s, `A5:G${4 + rows.length}`);
  s.getRange(`A5:A${4 + rows.length}`).format.font = { bold: true, color: C.blue };
  setWidths(s, {A:12, B:24, C:46, D:34, E:20, F:12, G:20});
  s.freezePanes.freezeRows(4);
}

// 07_상태값
{
  const s = sheets["07_상태값"];
  title(s, "07. 상태값 및 예외코드", "D");
  subtitle(s, "업무 Workflow와 시스템 화면·알림에 사용할 표준 상태값", "D");
  s.getRange("A4:D4").values = [["상태구분", "상태값", "의미", "다음 조치"]];
  header(s, "A4:D4");
  const rows = [
    ["Workflow", "작성중", "아직 제출 전", "작성 및 검증"],
    ["Workflow", "OL 제출완료", "부서별 OL 제출 완료", "SCM 통합·검증"],
    ["Workflow", "검증중", "OL/SFDC/Trend 검토 중", "오류수정·회의상정"],
    ["Workflow", "수요확정", "수급회의 및 승인 완료", "재고·Open PO 확인"],
    ["Workflow", "발주량산출", "기기·옵션 계산 완료", "구매검토"],
    ["Workflow", "승인대기", "사장 또는 결재권자 승인 대기", "승인·반려"],
    ["Workflow", "승인완료", "발주계획 최종 승인", "FX-LIVE 입력"],
    ["Workflow", "FX-LIVE 입력완료", "Supplier 제출용 FIX 완료", "접수·납기확인"],
    ["Workflow", "선적중", "Supplier 선적 진행", "도착·통관관리"],
    ["Workflow", "통관중", "한국 도착 후 통관 진행", "서류·통관완료"],
    ["Workflow", "입고검수", "창고 입고 및 검수 진행", "정상입고·클레임"],
    ["Workflow", "PO Match", "PO·입고·Invoice 대사 중", "지급 승인"],
    ["Workflow", "지급완료", "Supplier 지급 완료", "이력 보관"],
    ["예외", "수요추가확인", "수요 근거 또는 확정도가 부족", "영업·수급회의 확인"],
    ["예외", "재고불일치", "시스템 재고와 실재고 차이", "재고 실사·조정"],
    ["예외", "Lead Time 부족", "필요월도 내 입고 불가", "긴급·대체·납기협의"],
    ["예외", "Flex 초과", "OL 대비 허용범위 초과", "사유·Supplier 협의·승인"],
    ["예외", "MOQ 과잉발주", "MOQ 반올림으로 잉여 발생", "잉여재고·금액 보고"],
    ["예외", "Supplier 납기지연", "확정 납기보다 지연", "운송·대체·고객협의"],
    ["예외", "통관지연", "통관 또는 서류 문제", "서류보완·통관사 조치"],
    ["예외", "입고수량차이", "PO/서류/실입고 수량 불일치", "검수·클레임·부분지급"],
    ["예외", "Invoice 오류", "금액·수량·PO 불일치", "Supplier 수정·지급보류"],
  ];
  s.getRange(`A5:D${4 + rows.length}`).values = rows;
  body(s, `A5:D${4 + rows.length}`);
  s.getRange(`A5:A${4 + rows.length}`).format.font = { bold: true };
  s.getRange(`A5:A${4 + rows.length}`).conditionalFormats.add("containsText", {text:"예외", format:{fill:C.red, font:{bold:true, color:"#9C0006"}}});
  setWidths(s, {A:16, B:24, C:44, D:34});
  s.freezePanes.freezeRows(4);
}

// 08_발주계획_입력
{
  const s = sheets["08_발주계획_입력"];
  title(s, "08. 발주계획 입력 및 자동 산출 템플릿", "Z");
  subtitle(s, "노란색 입력영역을 회사 기준 데이터로 교체하면 기기·옵션 발주량과 금액이 자동 계산됩니다. 샘플 행 포함.", "Z");
  s.getRange("A4:Z4").values = [[
    "구분", "품목코드", "기종/옵션명", "품목명", "Supplier/출하지", "필요월도", "확정수요", "안전재고", "전월말재고", "예약·보류재고", "Open PO 반영량", "평균사용량", "BOM 소요수량", "장착율", "MOQ", "단가", "전월 OL", "전전월 OL", "기본소요량", "가용재고", "순소요량", "최종발주량", "발주금액", "OL 대비 변경률", "Flex 판정", "MOQ 초과금액"
  ]];
  header(s, "A4:Z4");
  const inputRows = [
    ["기기", "PRT-A3-001", "A3 Printer", "A3 Printer Sample", "상해", "2026-09", 100, 10, 40, 5, 20, 0, 1, 1, 50, 1200, 90, 80],
    ["기기", "PRT-A4-001", "A4 Printer", "A4 Printer Sample", "심천", "2026-09", 80, 8, 25, 3, 10, 0, 1, 1, 20, 800, 70, 60],
    ["옵션", "OPT-CMN-001", "공통 옵션", "Common Option Sample", "홍콩", "2026-09", 180, 20, 70, 5, 30, 25, 1, 0.6, 100, 45, 160, 150],
    ["옵션", "OPT-A3-001", "A3 필수 옵션", "A3 Mandatory Option Sample", "베트남", "2026-09", 100, 10, 30, 0, 20, 5, 1, 1, 50, 25, 90, 80],
    ["옵션", "OPT-CNS-001", "소모품", "Consumable Sample", "도쿄", "2026-09", 0, 30, 100, 10, 20, 60, 1, 0, 200, 5, 100, 90],
    ["옵션", "OPT-REQ-001", "옵션 필수품", "Required Accessory Sample", "나고야", "2026-09", 80, 8, 15, 0, 10, 0, 1, 1, 20, 15, 70, 60],
  ];
  s.getRange("A5:R10").values = inputRows;
  const formulaRows = [];
  for (let r = 5; r <= 10; r++) {
    formulaRows.push([
      `=IF(A${r}="기기",G${r},G${r}*M${r}*N${r}+L${r})`,
      `=MAX(0,I${r}-J${r})`,
      `=MAX(0,S${r}+H${r}-T${r}-K${r})`,
      `=IF(O${r}>0,ROUNDUP(U${r}/O${r},0)*O${r},U${r})`,
      `=V${r}*P${r}`,
      `=IF(Q${r}=0,"",V${r}/Q${r}-1)`,
      `=IF(X${r}="","비교불가",IF(ABS(X${r})<=20%,"정상",IF(ABS(X${r})<=30%,"전전월 기준 확인","Flex 초과")))`,
      `=MAX(0,V${r}-U${r})*P${r}`,
    ]);
  }
  s.getRange("S5:Z10").formulas = formulaRows;
  body(s, "A5:Z10");
  s.getRange("A5:R10").format.fill = C.yellow;
  s.getRange("S5:Z10").format.fill = C.lightTeal;
  s.getRange("G5:M10").format.numberFormat = "#,##0";
  s.getRange("N5:N10").format.numberFormat = "0.0%";
  s.getRange("O5:O10").format.numberFormat = "#,##0";
  s.getRange("P5:P10").format.numberFormat = "#,##0.00";
  s.getRange("Q5:V10").format.numberFormat = "#,##0";
  s.getRange("W5:W10").format.numberFormat = "#,##0.00";
  s.getRange("X5:X10").format.numberFormat = "0.0%";
  s.getRange("Z5:Z10").format.numberFormat = "#,##0.00";
  s.getRange("Y5:Y10").conditionalFormats.add("containsText", {text:"정상", format:{fill:C.green, font:{bold:true, color:"#006100"}}});
  s.getRange("Y5:Y10").conditionalFormats.add("containsText", {text:"확인", format:{fill:C.yellow, font:{bold:true, color:"#9C6500"}}});
  s.getRange("Y5:Y10").conditionalFormats.add("containsText", {text:"초과", format:{fill:C.red, font:{bold:true, color:"#9C0006"}}});
  s.getRange("A5:A100").dataValidation = {rule:{type:"list", values:["기기", "옵션"]}};
  s.getRange("N5:N100").dataValidation = {rule:{type:"decimal", operator:"between", formula1:0, formula2:1}};
  s.getRange("A12:Z12").merge();
  s.getRange("A12").values = [["입력 규칙: A:R 노란색 영역을 입력합니다. S:Z는 수식 영역입니다. 구분이 '기기'이면 기본소요량=확정수요, '옵션'이면 확정수요×BOM×장착율+평균사용량으로 계산합니다. 실제 적용 시 안전재고·Open PO 반영기준을 회사 정책에 맞게 조정하십시오."]];
  s.getRange("A12:Z12").format = {fill:C.lightOrange, wrapText:true, font:{italic:true, color:C.darkGray}};
  s.getRange("A12:Z12").format.rowHeight = 34;
  setWidths(s, {A:10,B:16,C:20,D:24,E:16,F:12,G:12,H:12,I:12,J:14,K:14,L:12,M:14,N:10,O:10,P:12,Q:12,R:12,S:14,T:12,U:12,V:14,W:14,X:14,Y:20,Z:16});
  s.freezePanes.freezeRows(4);
}

// 09_보고요약_템플릿
{
  const s = sheets["09_보고요약_템플릿"];
  title(s, "09. 사장 보고용 발주계획 요약 템플릿", "H");
  subtitle(s, "'08_발주계획_입력'의 산출결과를 연결해 당월 발주금액·전월/전년 비교·OL 차이를 요약합니다.", "H");
  section(s, "A4:H4", "핵심 요약");
  s.getRange("A5:B10").values = [
    ["지표", "값"],
    ["당월 총 발주금액", null],
    ["총 최종 발주수량", null],
    ["Flex 초과 건수", null],
    ["MOQ 초과 발주금액", null],
    ["계획 데이터 행 수", null],
  ];
  header(s, "A5:B5");
  s.getRange("B6:B10").formulas = [["=SUM('08_발주계획_입력'!W5:W100)"],["=SUM('08_발주계획_입력'!V5:V100)"],["=COUNTIF('08_발주계획_입력'!Y5:Y100,\"Flex 초과\")"],["=SUM('08_발주계획_입력'!Z5:Z100)"],["=COUNTA('08_발주계획_입력'!B5:B100)"]];
  body(s, "A6:B10");
  s.getRange("B6:B6").format.numberFormat = "#,##0.00";
  s.getRange("B7:B10").format.numberFormat = "#,##0";
  s.getRange("B6:B10").format.fill = C.lightTeal;
  section(s, "D4:H4", "보고용 주요 문구");
  s.getRange("D5:H10").values = [
    ["항목", "작성 내용", null, null, null],
    ["발주금액 요약", "당월 총 발주금액 및 주요 증감품목을 기재", null, null, null],
    ["전월 비교", "전월 발주금액 대비 증감액·증감률 및 원인을 기재", null, null, null],
    ["전년 동월 비교", "작년 동월 발주금액 대비 증감액·증감률을 기재", null, null, null],
    ["OL 대비 차이", "OL 제출수량 대비 실제 필요·최종 발주량 차이와 원인을 기재", null, null, null],
    ["주요 이슈", "Flex 초과, MOQ 과잉, Lead Time 부족, Bulk-deal 선행발주 등을 기재", null, null, null],
  ];
  s.mergeCells("E5:H5");
  for (let r = 6; r <= 10; r++) s.mergeCells(`E${r}:H${r}`);
  header(s, "D5:H5"); body(s, "D6:H10");
  section(s, "A13:H13", "품목별 상세 요약");
  s.getRange("A14:H14").values = [["구분", "품목코드", "품목명", "Supplier", "최종발주량", "발주금액", "OL 대비 변경률", "Flex 판정"]];
  header(s, "A14:H14");
  for (let r = 15; r <= 20; r++) {
    const src = r - 10;
    s.getRange(`A${r}:H${r}`).formulas = [[
      `='08_발주계획_입력'!A${src}`,
      `='08_발주계획_입력'!B${src}`,
      `='08_발주계획_입력'!D${src}`,
      `='08_발주계획_입력'!E${src}`,
      `='08_발주계획_입력'!V${src}`,
      `='08_발주계획_입력'!W${src}`,
      `='08_발주계획_입력'!X${src}`,
      `='08_발주계획_입력'!Y${src}`,
    ]];
  }
  body(s, "A15:H20");
  s.getRange("F15:F20").format.numberFormat = "#,##0.00";
  s.getRange("G15:G20").format.numberFormat = "0.0%";
  s.getRange("H15:H20").conditionalFormats.add("containsText", {text:"정상", format:{fill:C.green, font:{bold:true, color:"#006100"}}});
  s.getRange("H15:H20").conditionalFormats.add("containsText", {text:"초과", format:{fill:C.red, font:{bold:true, color:"#9C0006"}}});
  s.getRange("A22:H22").merge();
  s.getRange("A22").values = [["보고자료 작성 시 당월·전월·전년 비교 금액과 실제 업무상 차이사유를 추가 입력하십시오. 이 템플릿은 승인 전 검토용이며, FX-LIVE 입력 전 수량·금액 대사가 필요합니다."]];
  s.getRange("A22:H22").format = {fill:C.lightOrange, wrapText:true, font:{italic:true, color:C.darkGray}};
  s.getRange("A22:H22").format.rowHeight = 32;
  setWidths(s, {A:12, B:18, C:24, D:16, E:40, F:16, G:18, H:18});
  s.freezePanes.freezeRows(14);
}

for (const s of Object.values(sheets)) {
  s.showGridLines = false;
}

const previewTargets = [
  ["00_사용안내", "A1:H20", "00_사용안내.png"],
  ["02_단계별상세", "A1:J20", "02_단계별상세.png"],
  ["08_발주계획_입력", "A1:Z12", "08_발주계획_입력.png"],
  ["09_보고요약_템플릿", "A1:H22", "09_보고요약_템플릿.png"],
];
for (const [sheetName, range, file] of previewTargets) {
  const blob = await workbook.render({sheetName, range, scale:1, format:"png"});
  await fs.writeFile(`${outputDir}/${file}`, new Uint8Array(await blob.arrayBuffer()));
}

const keyInspect = await workbook.inspect({kind:"table", sheetId:"08_발주계획_입력", range:"A4:Z10", include:"values,formulas", tableMaxRows:10, tableMaxCols:26, maxChars:12000});
await fs.writeFile(`${outputDir}/inspect_key.txt`, keyInspect.ndjson, "utf8");
const errors = await workbook.inspect({kind:"match", searchTerm:"#REF!|#DIV/0!|#VALUE!|#NAME\\?|#N/A", options:{useRegex:true, maxResults:300}, summary:"final formula error scan"});
await fs.writeFile(`${outputDir}/inspect_errors.txt`, errors.ndjson, "utf8");

const xlsx = await SpreadsheetFile.exportXlsx(workbook);
await xlsx.save(`${outputDir}/수요재고기반_구매계획_발주관리_프로세스.xlsx`);

console.log(JSON.stringify({output:`${outputDir}/수요재고기반_구매계획_발주관리_프로세스.xlsx`, keyInspect:keyInspect.ndjson.slice(0,2000), errors:errors.ndjson.slice(0,1000)}, null, 2));
