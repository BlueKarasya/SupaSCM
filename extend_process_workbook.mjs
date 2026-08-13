import fs from "node:fs/promises";
import { FileBlob, SpreadsheetFile } from "@oai/artifact-tool";

const baseDir = "C:/Users/Demo/Desktop/SupaSCM/outputs/019ff8b7-90c4-7a00-a168-51a35feade3b";
const sourceFile = `${baseDir}/수요재고기반_구매계획_발주관리_프로세스.xlsx`;
const outputFile = `${baseDir}/수요재고기반_구매계획_발주관리_프로세스_구현정보입력본.xlsx`;
const input = await FileBlob.load(sourceFile);
const wb = await SpreadsheetFile.importXlsx(input);

const C = { navy:"#17365D", blue:"#1F4E78", lightBlue:"#D9EAF7", teal:"#0F766E", lightTeal:"#D9EDEB", yellow:"#FFF2CC", orange:"#FCE4D6", gray:"#F2F2F2", border:"#D9E1F2", white:"#FFFFFF", darkGray:"#666666", green:"#E2F0D9", red:"#F4CCCC" };
function title(s, text, lastCol){s.mergeCells(`A1:${lastCol}1`);s.getRange("A1").values=[[text]];s.getRange(`A1:${lastCol}1`).format={fill:C.navy,font:{bold:true,color:C.white,size:16},horizontalAlignment:"center",verticalAlignment:"center"};s.getRange(`A1:${lastCol}1`).format.rowHeight=30;}
function subtitle(s, text, lastCol){s.mergeCells(`A2:${lastCol}2`);s.getRange("A2").values=[[text]];s.getRange(`A2:${lastCol}2`).format={fill:C.lightBlue,font:{color:C.darkGray,italic:true},wrapText:true,verticalAlignment:"center"};s.getRange(`A2:${lastCol}2`).format.rowHeight=28;}
function header(s, range){s.getRange(range).format={fill:C.blue,font:{bold:true,color:C.white},horizontalAlignment:"center",verticalAlignment:"center",wrapText:true,borders:{preset:"all",style:"thin",color:C.white}};}
function body(s, range){s.getRange(range).format={verticalAlignment:"top",wrapText:true,borders:{preset:"inside",style:"thin",color:C.border}};}
function section(s, range, text){s.mergeCells(range);s.getRange(range.split(":")[0]).values=[[text]];s.getRange(range).format={fill:C.teal,font:{bold:true,color:C.white},verticalAlignment:"center"};}
function widths(s, obj){for(const [c,w] of Object.entries(obj))s.getRange(`${c}:${c}`).format.columnWidth=w;}

const add = (name) => wb.worksheets.add(name);

// 10. 운영기준 및 수요확정 입력
{
  const s=add("10_운영기준_입력"); title(s,"10. 운영기준·수요확정 입력","H"); subtitle(s,"현재 업무 기준과 시스템 도입 시 확정해야 할 운영조건을 입력합니다. 노란색 영역이 입력영역입니다.","H");
  section(s,"A4:H4","기본 운영기준");
  s.getRange("A5:H5").values=[["항목","현재 기준/입력값","단위·형식","확정 여부","담당 부서","시스템 출처","적용 시작일","비고"]]; header(s,"A5:H5");
  const rows=[
    ["OL 제출 주기","월 1회","월/주/일","미확정","영업/SCM","OL 원본","",""],
    ["OL 제출 마감일","","일자","미확정","영업","OL 원본","",""],
    ["계획 기간","당월 + 향후 2개월","개월","미확정","SCM","발주계획","",""],
    ["수요 확정일","","일자","미확정","수급회의","회의록","",""],
    ["수급회의 주기","월 1회","월/주","확정","SCM","회의록","",""],
    ["필요월도 정의","고객 출고 예측월도","문자","확정","영업/SCM","OL","",""],
    ["전월말 재고 기준일","전월 말일","일자","확정","물류","ERP/창고","",""],
    ["FX-LIVE 역할","최종 발주량 FIX 및 Supplier 제출","문자","확정","SCM/구매","FX-LIVE","",""],
    ["후속 물류관리 범위","선적·통관·입고·검수·PO Match·지급","문자","미확정","물류/재무","복수시스템","",""],
    ["수요 변경 재승인 기준","","문자","미확정","SCM/경영진","Workflow","",""],
  ]; s.getRange("A6:H15").values=rows; body(s,"A6:H15"); s.getRange("B6:D15").format.fill=C.yellow;
  section(s,"A18:F18","수요 출처 우선순위 및 반영기준");
  s.getRange("A19:F19").values=[["수요 출처","우선순위(1=최우선)","기본 반영률","확정 필요 여부","담당자","비고"]]; header(s,"A19:F19");
  s.getRange("A20:F24").values=[
    ["확정 OL",1,1,"Y","영업/SCM",""],
    ["SFDC 수주확정",2,1,"Y","영업",""],
    ["SFDC 중요 Pipeline",3,0.7,"Y","영업/수급회의",""],
    ["Bulk-deal",4,1,"Y","영업/수급회의","선행재고 승인 필요 여부 입력"],
    ["과거 Trend",5,0,"N","SCM","참고 또는 안전재고 산정용"],
  ]; body(s,"A20:F24"); s.getRange("B20:B24").format.fill=C.yellow; s.getRange("C20:C24").format.fill=C.yellow; s.getRange("C20:C24").format.numberFormat="0.0%";
  s.getRange("D6:D15").dataValidation={rule:{type:"list",values:["확정","미확정"]}}; s.getRange("D20:D24").dataValidation={rule:{type:"list",values:["Y","N"]}};
  widths(s,{A:24,B:30,C:16,D:14,E:18,F:22,G:16,H:32}); s.freezePanes.freezeRows(5); s.showGridLines=false;
}

// 11. 산출규칙 입력
{
  const s=add("11_산출규칙_입력"); title(s,"11. 산출규칙·정책값 입력","G"); subtitle(s,"입력한 정책값은 발주계획 수식과 시스템 설계의 기준으로 사용합니다.","G");
  section(s,"A4:D4","핵심 산출 파라미터");
  s.getRange("A5:D5").values=[["파라미터","현재값","단위·형식","설명"]]; header(s,"A5:D5");
  s.getRange("A6:D17").values=[
    ["계획기간",3,"개월","발주계획에 포함할 향후 월수"],
    ["Trend 기준기간","6M","3M/6M/12M","평균 사용량·수요 Trend 기준"],
    ["확정 Open PO 반영률",1,"%","입고확정 Open PO 반영률"],
    ["지연 Open PO 반영률",0.5,"%","납기 지연 Open PO 반영률"],
    ["전월 OL Flex 허용범위",0.2,"%","전월 OL 대비 변경 허용범위"],
    ["전전월 OL Flex 허용범위",0.3,"%","전전월 OL 대비 변경 허용범위"],
    ["Flex 비교 기준","수량","수량/금액","Flex를 수량 또는 금액 기준으로 판단"],
    ["안전재고 사용 여부","Y","Y/N","안전재고를 산출에 포함할지 여부"],
    ["MOQ 반올림 방식","ROUNDUP","ROUNDUP/CEILING","MOQ 단위 올림 방식"],
    ["전월 OL 0 처리","비교불가","비교불가/신규기준","전월 OL이 0인 경우"],
    ["Bulk-deal 기본 반영률",1,"%","수급회의 승인 Bulk-deal 기본값"],
    ["발주 금액 기준","구매가","구매가/Landed Cost","보고서 금액 기준"],
  ]; body(s,"A6:D17"); s.getRange("B6:B17").format.fill=C.yellow; s.getRange("B8:B9").format.numberFormat="0.0%"; s.getRange("B10:B11").format.numberFormat="0.0%"; s.getRange("B16:B16").format.numberFormat="0.0%";
  section(s,"F4:G4","주요 적용규칙"); s.getRange("F5:G12").values=[
    ["업무영역","확정할 내용"],
    ["수요","OL·SFDC·Bulk-deal 우선순위와 반영률"],
    ["재고","예약·보류·전시·불량·장기재고 차감기준"],
    ["Open PO","확정/지연/취소 PO 반영기준"],
    ["기기","안전재고·대체기종·PRT MOQ"],
    ["옵션","BOM·장착율·평균사용량·필수품"],
    ["Flex","신규품·OL 0·Bulk-deal·초과승인"],
    ["금액","환율·운송비·관세·Landed Cost 포함여부"],
  ]; header(s,"F5:G5"); body(s,"F6:G12");
  section(s,"A20:F20","SFDC Pipeline 단계별 반영률"); s.getRange("A21:F21").values=[["Pipeline 단계","수주확률","발주 반영률","확정 필요","승인자","비고"]]; header(s,"A21:F21"); s.getRange("A22:F26").values=[
    ["수주/계약확정",1,1,"Y","영업/SCM",""],
    ["협상/견적",0.7,0.7,"Y","수급회의",""],
    ["제안/검토",0.3,0,"Y","수급회의","참고수요"],
    ["초기기회",0.1,0,"N","영업",""],
    ["취소/실패",0,0,"Y","영업","수요 제외"],
  ]; body(s,"A22:F26"); s.getRange("B22:C26").format.fill=C.yellow; s.getRange("B22:C26").format.numberFormat="0.0%";
  widths(s,{A:28,B:20,C:16,D:42,E:18,F:22,G:46}); s.freezePanes.freezeRows(5); s.showGridLines=false;
}

// 12. 마스터 입력
{
  const s=add("12_마스터_입력"); title(s,"12. 품목·Supplier·BOM·장착율 마스터 입력","T"); subtitle(s,"실제 시스템 계산에 필요한 품목·구매조건과 BOM·장착율을 입력합니다.","T");
  section(s,"A4:N4","품목·Supplier·구매조건 마스터");
  s.getRange("A5:N5").values=[["품목코드","구분","기종/옵션명","품목명","Supplier","출하지","MOQ","포장단위","단가","통화","Lead Time(일)","긴급운송","Flex 정책","유효기간"]]; header(s,"A5:N5");
  const itemRows=Array.from({length:8},()=>["","기기","","","","",null,null,null,"",null,"","전월±20% / 전전월±30%",""]); s.getRange("A6:N13").values=itemRows; body(s,"A6:N13"); s.getRange("A6:N13").format.fill=C.yellow; s.getRange("B6:B100").dataValidation={rule:{type:"list",values:["기기","옵션","소모품","부품"]}}; s.getRange("L6:L100").dataValidation={rule:{type:"list",values:["Y","N"]}};
  section(s,"A16:T16","BOM·장착율·평균사용량 마스터");
  s.getRange("A17:T17").values=[["상위기종","옵션코드","옵션명","BOM소요수량","필수여부","Common품","장착율 3M","장착율 6M","장착율 12M","평균사용량 3M","평균사용량 6M","평균사용량 12M","대체품목","적용 시작일","적용 종료일","조건/고객","근거","확정여부","담당자","비고"]]; header(s,"A17:T17");
  s.getRange("A18:T25").values=Array.from({length:8},()=>["","","",null,"N","N",null,null,null,null,null,null,"","","","","","미확정","",""]); body(s,"A18:T25"); s.getRange("A18:T25").format.fill=C.yellow; s.getRange("E18:F100").dataValidation={rule:{type:"list",values:["Y","N"]}}; s.getRange("R18:R100").dataValidation={rule:{type:"list",values:["확정","미확정"]}}; s.getRange("G18:I100").format.numberFormat="0.0%";
  widths(s,{A:18,B:16,C:22,D:16,E:12,F:12,G:13,H:13,I:13,J:16,K:16,L:16,M:16,N:16,O:16,P:18,Q:22,R:14,S:16,T:26}); s.freezePanes.freezeRows(5); s.showGridLines=false;
}

// 13. 승인권한 입력
{
  const s=add("13_승인권한_입력"); title(s,"13. 승인·권한·예외처리 입력","H"); subtitle(s,"금액·Flex·MOQ·Bulk-deal·긴급발주 등 승인기준을 입력합니다.","H");
  s.getRange("A4:H4").values=[["조건/업무유형","기준값","단위","1차 승인자","2차 승인자","최종 승인자","재승인 필요","비고"]]; header(s,"A4:H4");
  s.getRange("A5:H16").values=[
    ["일반 발주","","금액","부서장","구매책임자","","N",""],
    ["발주금액 상한","","금액","부서장","임원","경영진","Y",""],
    ["Flex 초과","전월 ±20% 또는 전전월 ±30%","%","구매책임자","부서장","","Y","사유·Supplier 협의 필수"],
    ["MOQ 과잉발주","","금액","구매책임자","부서장","","Y","초과금액 입력"],
    ["Bulk-deal 선행발주","","수량/금액","수급회의","부서장","경영진","Y","선행재고 승인"],
    ["SFDC 미확정 수요","","수량","수급회의","부서장","","Y","반영률 적용"],
    ["Lead Time 부족","","일수","구매책임자","부서장","","Y","긴급·대체 검토"],
    ["긴급발주","","건/금액","부서장","구매책임자","","Y","사후보고 여부"],
    ["모델 변경","","품목","SCM","구매책임자","부서장","Y","대체기종 승인"],
    ["수요 확정","","버전","SCM","수급회의","","Y","회의록 연결"],
    ["FX-LIVE 재입력","","건","SCM","구매책임자","","Y","입력결과 대사"],
    ["PO Match 예외","","금액/수량","구매","재무","","Y","지급보류·클레임"],
  ]; body(s,"A5:H16"); s.getRange("B5:G16").format.fill=C.yellow; s.getRange("G5:G100").dataValidation={rule:{type:"list",values:["Y","N"]}}; widths(s,{A:24,B:28,C:16,D:18,E:18,F:18,G:16,H:38}); s.freezePanes.freezeRows(4); s.showGridLines=false;
}

// 14. 연계 요구사항 입력
{
  const s=add("14_연계요구사항_입력"); title(s,"14. 시스템 연계 요구사항 입력","J"); subtitle(s,"OL·SFDC·ERP·재고·FX-LIVE·물류·재무 시스템 간 연계대상을 정의합니다.","J");
  s.getRange("A4:J4").values=[["시스템","연계 방향","업무 객체","주요 필드","주기/시점","연계 방식","Source/Target 담당","오류 처리","재처리 방식","필수 여부"]]; header(s,"A4:J4");
  const rows=[
    ["OL","수신","수요","부서·품목·수량·필요월도","월","Excel/API","영업→SCM","검증 오류 목록","수정 후 재업로드","필수"],
    ["SFDC","수신","Pipeline","고객·단계·확률·수량·예상월도","일/주","API/파일","영업→SCM","코드·중복 오류","재수신","필수"],
    ["ERP/재고","수신","전월재고","품목·상태·수량·기준일","월","DB/API","ERP→SCM","재고불일치","재고조정 후 재수신","필수"],
    ["ERP/구매","수신","Open PO","PO·잔량·납기·Supplier","일","API/파일","구매→SCM","중복 PO","PO 상태 재조회","필수"],
    ["FX-LIVE","송신/수신","승인발주","Supplier·품목·수량·단가·필요월도","월","API/Excel","SCM↔FX-LIVE","입력실패·차이","오류품목 재전송","필수"],
    ["물류/포워더","수신","선적·도착","선적일·운송편·도착예정","일","API/파일","포워더→SCM","지연·누락","수기 보완 후 재조회","선택"],
    ["통관","수신","통관","Invoice·B/L·통관상태","건별","파일/화면","통관사→물류","서류누락","서류 보완","선택"],
    ["창고","송수신","입고·검수","입고수량·상태·Serial","입고시","API/파일","창고↔SCM","수량·파손","검수결과 수정","선택"],
    ["재무","송수신","PO Match·지급","PO·입고·Invoice·지급상태","입고시","API/파일","재무↔SCM","금액차이","Invoice 수정","선택"],
  ]; s.getRange(`A5:J${4+rows.length}`).values=rows; body(s,`A5:J${4+rows.length}`); s.getRange(`J5:J${4+rows.length}`).dataValidation={rule:{type:"list",values:["필수","선택"]}}; s.getRange(`J5:J${4+rows.length}`).conditionalFormats.add("containsText",{text:"필수",format:{fill:C.orange,font:{bold:true}}}); widths(s,{A:18,B:16,C:20,D:40,E:16,F:18,G:24,H:26,I:26,J:12}); s.freezePanes.freezeRows(4); s.showGridLines=false;
}

// 15. 화면 요구사항 입력
{
  const s=add("15_화면요구사항_입력"); title(s,"15. 화면·리포트 요구사항 입력","J"); subtitle(s,"실제 사용자 화면과 보고서의 목적·필드·권한·출력형식을 정의합니다.","J");
  s.getRange("A4:J4").values=[["화면/리포트명","사용자 역할","목적","주요 조회조건","입력 항목","출력 항목","주요 액션","출력 형식","우선순위","비고"]]; header(s,"A4:J4");
  s.getRange("A5:J15").values=[
    ["OL 업로드","영업/SCM","부서별 OL 취합","월·부서·버전","OL 파일","통합 OL·오류","업로드·검증·확정","Excel/화면","1",""],
    ["수요 검증","SCM","OL·SFDC·Trend 비교","월·기종·출처","조정수량·사유","차이·경고","수정·승인","화면/Excel","1",""],
    ["수급회의 관리","수급회의","회의 안건·결정 관리","회의일·상태","결정·담당·기한","회의록·후속조치","확정·반려","화면/PDF","1",""],
    ["재고·Open PO 조회","SCM/물류","가용공급 확인","기준일·품목·Supplier","상태 조정","가용재고·입고예정","조회·조정","화면/Excel","1",""],
    ["기기 발주량 산출","SCM/구매","기기 발주 계산","월·기종·Supplier","안전재고·MOQ","순소요·최종발주","계산·조정","화면/Excel","1",""],
    ["옵션 발주량 산출","SCM/구매","옵션 발주 계산","월·옵션·기종","BOM·장착율·평균","소요·Common·필수품","계산·조정","화면/Excel","1",""],
    ["예외·승인","부서장/경영진","Flex·MOQ·납기 예외 승인","예외유형·금액","사유·승인","예외목록·이력","승인·반려","화면/PDF","1",""],
    ["사장 보고","경영진","발주계획 요약","월·Supplier","보고문구","금액·증감·OL차이","출력·승인","Excel/PDF","1",""],
    ["FX-LIVE 전송","SCM/구매","최종 발주 제출","승인번호·월","전송자료","성공·실패·PO번호","전송·재처리","화면/Excel","1",""],
    ["물류·입고 Tracking","물류/창고","선적·통관·입고 관리","PO·Supplier·기간","일정·상태","지연·검수·입고","상태변경·알림","화면/Excel","2",""],
    ["PO Match·지급","구매/재무","지급대상 대사","PO·Invoice","차이·클레임","Match·지급상태","승인·보류","화면/Excel","2",""],
  ]; body(s,"A5:J15"); s.getRange("I5:I15").format.fill=C.yellow; widths(s,{A:24,B:18,C:30,D:28,E:30,F:34,G:24,H:16,I:12,J:30}); s.freezePanes.freezeRows(4); s.showGridLines=false;
}

// 16. 테스트 체크리스트
{
  const s=add("16_테스트체크리스트_입력"); title(s,"16. 시스템 산출 검증·테스트 체크리스트","H"); subtitle(s,"과거 실제 사례를 입력하여 기존 수작업 결과와 시스템 산출 결과를 비교합니다.","H");
  s.getRange("A4:H4").values=[["Test ID","테스트 시나리오","입력 조건/사례","예상 결과","실제 결과","판정","담당자","증빙/비고"]]; header(s,"A4:H4");
  const rows=[
    ["T-001","기기 기본 발주","수요 100·재고 40·Open PO 20·안전재고 10","순소요 50 및 MOQ 적용 발주","","미실시","SCM",""],
    ["T-002","PRT MOQ 반올림","순소요 135·MOQ 50","최종 발주 150","","미실시","구매",""],
    ["T-003","옵션 장착율","기기수요 100·BOM 1·장착율 60%","연동소요 60","","미실시","SCM",""],
    ["T-004","Common품 합산","기종 A·B 동일 옵션 사용","옵션코드 기준 합산 후 재고 1회 차감","","미실시","SCM",""],
    ["T-005","옵션 필수품","특정 옵션 출하수량 80","필수품 80 이상 확보","","미실시","SCM",""],
    ["T-006","Flex 정상","전월 OL 100·발주 115","정상 판정","","미실시","구매",""],
    ["T-007","Flex 초과","전월 OL 100·발주 140","Flex 초과 및 승인 필요","","미실시","구매",""],
    ["T-008","Open PO 지연","Open PO 100 중 입고확정 50","반영량 50 또는 정책값 적용","","미실시","물류",""],
    ["T-009","Lead Time 부족","필요월도까지 총 LT 부족","납기위험 예외 발생","","미실시","SCM",""],
    ["T-010","PO Match 차이","Invoice 수량이 입고수량과 불일치","지급보류 및 예외 생성","","미실시","재무",""],
  ]; s.getRange("A5:H14").values=rows; body(s,"A5:H14"); s.getRange("F5:F100").dataValidation={rule:{type:"list",values:["미실시","통과","실패","보류"]}}; s.getRange("F5:F100").conditionalFormats.add("containsText",{text:"통과",format:{fill:C.green,font:{bold:true}}}); s.getRange("F5:F100").conditionalFormats.add("containsText",{text:"실패",format:{fill:C.red,font:{bold:true}}}); widths(s,{A:12,B:24,C:40,D:38,E:34,F:14,G:16,H:32}); s.freezePanes.freezeRows(4); s.showGridLines=false;
}

// 기존 안내 시트에 추가 시트 안내
{
  const s=wb.worksheets.getItem("00_사용안내");
  s.getRange("A22:H22").merge(); s.getRange("A22").values=[["추가 입력 시트"]]; s.getRange("A22:H22").format={fill:C.teal,font:{bold:true,color:C.white}};
  s.getRange("A23:C29").values=[
    ["시트","입력 목적","우선순위"],
    ["10_운영기준_입력","수요 출처 우선순위·운영 마감·시스템 범위","1"],
    ["11_산출규칙_입력","Flex·Trend·Open PO·안전재고·금액 정책","1"],
    ["12_마스터_입력","품목·Supplier·MOQ·LT·BOM·장착율","1"],
    ["13_승인권한_입력","금액·예외·재승인 권한","2"],
    ["14_연계요구사항_입력","시스템별 데이터 연계·오류·재처리","2"],
    ["15~16","화면/리포트 및 테스트 시나리오","3"],
  ]; header(s,"A23:C23"); body(s,"A24:C29"); s.getRange("A23:C29").format.wrapText=true; s.getRange("A23:C29").format.borders={preset:"all",style:"thin",color:C.border};
}

// 발주계획 Flex 산식을 정책값 참조로 변경
{
  const s=wb.worksheets.getItem("08_발주계획_입력");
  for(let r=5;r<=10;r++){
    s.getRange(`Y${r}`).formulas=[[`=IF(X${r}="","비교불가",IF(ABS(X${r})<='11_산출규칙_입력'!$B$10,"정상",IF(ABS(X${r})<='11_산출규칙_입력'!$B$11,"전전월 기준 확인","Flex 초과")))`]];
  }
  s.getRange("A13:Z13").merge(); s.getRange("A13").values=[["정책 연계: Flex 허용범위는 '11_산출규칙_입력'의 전월/전전월 값을 참조합니다. 정책값 변경 후 본 시트의 Flex 판정이 자동으로 바뀝니다."]]; s.getRange("A13:Z13").format={fill:C.lightBlue,wrapText:true,font:{italic:true,color:C.darkGray}}; s.getRange("A13:Z13").format.rowHeight=28;
}

const verifyDir=baseDir;
for(const sheetName of ["10_운영기준_입력","11_산출규칙_입력","12_마스터_입력","13_승인권한_입력","14_연계요구사항_입력","15_화면요구사항_입력","16_테스트체크리스트_입력","08_발주계획_입력","09_보고요약_템플릿"]){
  const blob=await wb.render({sheetName,autoCrop:"all",scale:1,format:"png"});
  await fs.writeFile(`${verifyDir}/extended_${sheetName}.png`,new Uint8Array(await blob.arrayBuffer()));
}
const errors=await wb.inspect({kind:"match",searchTerm:"#REF!|#DIV/0!|#VALUE!|#NAME\\?|#N/A",options:{useRegex:true,maxResults:300},summary:"extended workbook formula error scan"});
const check=await wb.inspect({kind:"table",sheetId:"11_산출규칙_입력",range:"A5:D17",include:"values,formulas",tableMaxRows:20,tableMaxCols:4,maxChars:6000});
await fs.writeFile(`${verifyDir}/extended_errors.txt`,errors.ndjson,"utf8"); await fs.writeFile(`${verifyDir}/extended_check.txt`,check.ndjson,"utf8");
const out=await SpreadsheetFile.exportXlsx(wb); await out.save(outputFile);
console.log(JSON.stringify({output:outputFile,errors:errors.ndjson,check:check.ndjson},null,2));
