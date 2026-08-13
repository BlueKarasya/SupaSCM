import fs from "node:fs/promises";
import { SpreadsheetFile, Workbook } from "@oai/artifact-tool";

const outputDir = "outputs/019ff8b7-90c4-7a00-a168-51a35feade3b";
const outputPath = `${outputDir}/SupaSCM_1년치_더미데이터.xlsx`;
const previewDir = `${outputDir}/dummy_workbook_previews`;
const months = ["2025-09", "2025-10", "2025-11", "2025-12", "2026-01", "2026-02", "2026-03", "2026-04", "2026-05", "2026-06", "2026-07", "2026-08"];
const items = [
  ["MFP-A3-01", "PRT", "Apeos C7070", "A3 컬러 복합기", "Supplier Shanghai", "중국", "KRW", 4200000],
  ["MFP-A3-02", "PRT", "Apeos C5570", "A3 컬러 복합기", "Supplier Shenzhen", "중국", "KRW", 3500000],
  ["MFP-A4-01", "PRT", "Apeos C4030", "A4 컬러 복합기", "Supplier Vietnam", "베트남", "KRW", 1800000],
  ["MFP-A4-02", "PRT", "Apeos B7130", "A4 흑백 복합기", "Supplier Tokyo", "일본", "KRW", 2100000],
  ["OPT-FIN-01", "OPTION", "Apeos C7070", "피니셔", "Supplier Shanghai", "중국", "KRW", 380000],
  ["OPT-FIN-02", "OPTION", "Apeos C5570", "피니셔", "Supplier Shenzhen", "중국", "KRW", 320000],
  ["OPT-LCT-01", "OPTION", "Common", "대용량 트레이", "Supplier Vietnam", "베트남", "KRW", 290000],
  ["OPT-FAX-01", "OPTION", "Common", "팩스 키트", "Supplier Tokyo", "일본", "KRW", 150000],
  ["SUP-TNR-01", "SUPPLY", "Common", "블랙 토너", "Supplier Hong Kong", "홍콩", "KRW", 92000],
  ["SUP-TNR-02", "SUPPLY", "Common", "시안 토너", "Supplier Hong Kong", "홍콩", "KRW", 105000],
  ["SUP-DRM-01", "SUPPLY", "Common", "드럼 키트", "Supplier Yokohama", "일본", "KRW", 230000],
  ["SUP-PAP-01", "SUPPLY", "Common", "전용 용지", "Supplier Nagoya", "일본", "KRW", 18000],
];
const deviceCodes = items.filter((item) => item[1] === "PRT").map((item) => item[0]);
const optionCodes = items.filter((item) => item[1] !== "PRT").map((item) => item[0]);
const sourceTypes = ["OL", "SFDC", "BULK_DEAL"];

function monthDate(month, day = 1) {
  const [year, m] = month.split("-").map(Number);
  return new Date(Date.UTC(year, m - 1, day));
}
function cellCol(index) {
  let value = index + 1; let result = "";
  while (value) { const remainder = (value - 1) % 26; result = String.fromCharCode(65 + remainder) + result; value = Math.floor((value - 1) / 26); }
  return result;
}
function writeTable(sheet, name, headers, rows) {
  const end = cellCol(headers.length - 1);
  sheet.getRange(`A1:${end}${rows.length + 1}`).values = [headers, ...rows];
  sheet.getRange(`A1:${end}1`).format = { fill: "#165EE8", font: { bold: true, color: "#FFFFFF" }, wrapText: true };
  sheet.getRange(`A1:${end}${rows.length + 1}`).format.borders = { preset: "all", style: "thin", color: "#DDE5EF" };
  sheet.getRange(`A1:${end}${rows.length + 1}`).format.font = { name: "Arial", size: 10 };
  sheet.getRange(`A1:${end}1`).format.rowHeight = 28;
  sheet.freezePanes.freezeRows(1);
  sheet.tables.add(`A1:${end}${rows.length + 1}`, true, name);
  sheet.showGridLines = false;
}
function styleSheet(sheet, widths) {
  widths.forEach((width, index) => { sheet.getRange(`${cellCol(index)}:${cellCol(index)}`).format.columnWidth = width; });
}

await fs.mkdir(outputDir, { recursive: true });
await fs.mkdir(previewDir, { recursive: true });
const workbook = Workbook.create();
const readme = workbook.worksheets.add("README");
readme.getRange("A1:F8").values = [
  ["SupaSCM 1년치 더미데이터", null, null, null, null, null],
  ["기준기간", "2025-09 ~ 2026-08", null, null, null, null],
  ["목적", "수요·재고 확인, 발주량 산출, Flex/MOQ 검증용 샘플 데이터", null, null, null, null],
  ["사용순서", "PlanningCycles → Items → Demand/ActualTrend → Inventory/OpenPO → BOM/Attachment/Usage/Rules", null, null, null, null],
  ["가용재고 공식", "정상재고 - 예약재고 - Blocked재고 + Open PO", null, null, null, null],
  ["주의", "더미데이터이며 실제 발주·Supplier 제출 전 검증이 필요합니다.", null, null, null, null],
  ["생성일", new Date(), null, null, null, null],
  ["시스템", "SupaSCM Local SQLite MVP", null, null, null, null],
];
readme.getRange("A1:F1").merge();
readme.getRange("A1:F1").format = { fill: "#165EE8", font: { bold: true, color: "#FFFFFF", size: 16 } };
readme.getRange("A2:B8").format.borders = { preset: "all", style: "thin", color: "#DDE5EF" };
readme.getRange("A2:A8").format = { fill: "#F3F7FC", font: { bold: true, color: "#30425D" } };
readme.getRange("B2:B8").format.wrapText = true;
styleSheet(readme, [18, 55, 12, 12, 12, 12]);
readme.showGridLines = false;

const cycles = workbook.worksheets.add("PlanningCycles");
writeTable(cycles, "PlanningCyclesTable", ["cycle_id", "plan_month", "status", "version", "due_date", "created_by"], months.map((month, index) => [`CYCLE-${month}`, month, index === months.length - 1 ? "DRAFT" : "CLOSED", 1, monthDate(month, 10), "SCM Demo"]));
cycles.getRange(`E2:E${months.length + 1}`).format.numberFormat = "yyyy-mm-dd"; styleSheet(cycles, [20, 14, 14, 10, 16, 16]);

const itemRows = items.map((item, index) => [`ITEM-${String(index + 1).padStart(3, "0")}`, ...item, 1]);
const itemSheet = workbook.worksheets.add("Items");
writeTable(itemSheet, "ItemsTable", ["item_id", "item_code", "item_type", "model_name", "item_name", "supplier_name", "origin", "currency", "unit_price", "active"], itemRows);
itemSheet.getRange(`I2:I${itemRows.length + 1}`).format.numberFormat = "#,##0"; styleSheet(itemSheet, [16, 16, 12, 20, 20, 22, 12, 10, 15, 10]);

const demandRows = [];
for (let mi = 0; mi < months.length; mi += 1) {
  deviceCodes.forEach((code, di) => {
    const base = 18 + ((mi * 7 + di * 11) % 35);
    demandRows.push([`D-${months[mi]}-${code}-OL`, `CYCLE-${months[mi]}`, "OL", code, "영업본부", `정기 OL ${months[mi]}`, base, months[mi], 0.92, "CONFIRMED"]);
    demandRows.push([`D-${months[mi]}-${code}-SFDC`, `CYCLE-${months[mi]}`, "SFDC", code, "영업본부", `파이프라인 ${months[mi]}`, Math.round(base * 0.35), months[mi], 0.68, "CONFIRMED"]);
  });
  if (mi % 3 === 1) demandRows.push([`D-${months[mi]}-BULK`, `CYCLE-${months[mi]}`, "BULK_DEAL", "MFP-A3-01", "대형고객", `Bulk deal ${months[mi]}`, 24 + mi, months[mi], 0.75, "CONFIRMED"]);
}
const demandSheet = workbook.worksheets.add("Demand");
writeTable(demandSheet, "DemandTable", ["demand_id", "cycle_id", "source_type", "item_code", "customer", "project", "quantity", "need_month", "confidence", "status"], demandRows);
demandSheet.getRange(`G2:G${demandRows.length + 1}`).format.numberFormat = "#,##0"; demandSheet.getRange(`I2:I${demandRows.length + 1}`).format.numberFormat = "0%"; styleSheet(demandSheet, [24, 18, 14, 16, 15, 22, 12, 14, 12, 14]);

const trendRows = [];
for (let mi = 0; mi < months.length; mi += 1) deviceCodes.forEach((code, di) => trendRows.push([months[mi], code, 12 + ((mi * 5 + di * 9) % 28), 15 + ((mi * 4 + di * 7) % 32), 10 + ((mi * 3 + di * 6) % 25)]));
const trendSheet = workbook.worksheets.add("ActualTrend");
writeTable(trendSheet, "ActualTrendTable", ["actual_month", "item_code", "actual_qty", "rolling_3m_avg", "rolling_12m_avg"], trendRows);
trendSheet.getRange(`D2:D${trendRows.length + 1}`).formulasR1C1 = [["=AVERAGE(RC[-1]:RC[-1])"]];
trendSheet.getRange(`D2:D${trendRows.length + 1}`).fillDown();
trendSheet.getRange(`E2:E${trendRows.length + 1}`).formulasR1C1 = [["=AVERAGE(RC[-2]:RC[-2])"]]; trendSheet.getRange(`E2:E${trendRows.length + 1}`).fillDown();
trendSheet.getRange(`C2:E${trendRows.length + 1}`).format.numberFormat = "#,##0.0"; styleSheet(trendSheet, [16, 16, 14, 17, 17]);

const poRows = items.map((item, index) => [`PO-2026-${String(index + 1).padStart(3, "0")}`, item[0], item[4], 20 + (index * 7) % 45, 10 + (index * 5) % 30, monthDate("2026-08", 12 + index), "CONFIRMED"]);
const inventoryRows = [];
for (let mi = 0; mi < months.length; mi += 1) items.forEach((item, ii) => {
  const normal = item[1] === "PRT" ? 30 + ((mi * 3 + ii * 5) % 35) : 80 + ((mi * 5 + ii * 7) % 110);
  const reserved = item[1] === "PRT" ? 5 + ((mi + ii) % 9) : 12 + ((mi * 2 + ii) % 18);
  const blocked = (mi + ii) % 7 === 0 ? 3 : 0;
  inventoryRows.push([`INV-${months[mi]}-${item[0]}`, months[mi], monthDate(months[mi], 0), item[0], normal, reserved, blocked, null, null, null]);
});
const inventorySheet = workbook.worksheets.add("Inventory");
writeTable(inventorySheet, "InventoryTable", ["inventory_id", "plan_month", "as_of_date", "item_code", "normal_qty", "reserved_qty", "blocked_qty", "open_po_qty", "demand_qty", "available_qty"], inventoryRows);
for (let row = 2; row <= inventoryRows.length + 1; row += 1) {
  inventorySheet.getRange(`H${row}`).formulas = [[`=SUMIFS('OpenPO'!$E$2:$E$${poRows.length + 1},'OpenPO'!$B$2:$B$${poRows.length + 1},D${row})`]];
  inventorySheet.getRange(`I${row}`).formulas = [[`=SUMIFS('Demand'!$G$2:$G$${demandRows.length + 1},'Demand'!$D$2:$D$${demandRows.length + 1},D${row},'Demand'!$H$2:$H$${demandRows.length + 1},B${row})`]];
  inventorySheet.getRange(`J${row}`).formulas = [[`=MAX(0,E${row}-F${row}-G${row}+H${row})`]];
}
inventorySheet.getRange(`C2:C${inventoryRows.length + 1}`).format.numberFormat = "yyyy-mm-dd"; inventorySheet.getRange(`E2:J${inventoryRows.length + 1}`).format.numberFormat = "#,##0"; styleSheet(inventorySheet, [24, 14, 16, 17, 14, 14, 14, 14, 14, 16]);

const poSheet = workbook.worksheets.add("OpenPO");
writeTable(poSheet, "OpenPOTable", ["po_no", "item_code", "supplier_name", "ordered_qty", "open_qty", "eta", "status"], poRows);
poSheet.getRange(`F2:F${poRows.length + 1}`).format.numberFormat = "yyyy-mm-dd"; poSheet.getRange(`D2:E${poRows.length + 1}`).format.numberFormat = "#,##0"; styleSheet(poSheet, [18, 18, 22, 14, 14, 16, 14]);

const bomRows = [["Apeos C7070", "OPT-FIN-01", 1, 1, 0], ["Apeos C5570", "OPT-FIN-02", 1, 1, 0], ["Apeos C7070", "OPT-LCT-01", 1, 0, 1], ["Apeos C5570", "OPT-LCT-01", 1, 0, 1], ["Apeos C4030", "OPT-FAX-01", 1, 0, 1], ["Apeos B7130", "OPT-FAX-01", 1, 1, 1]];
const bomSheet = workbook.worksheets.add("BOM"); writeTable(bomSheet, "BOMTable", ["parent_model", "child_item_code", "bom_qty", "required_yn", "common_yn"], bomRows); styleSheet(bomSheet, [20, 20, 12, 14, 12]);

const rateRows = deviceCodes.flatMap((code, index) => optionCodes.slice(0, 3).map((option, oi) => [code, option, 0.35 + ((index + oi) % 4) / 10, 0.4 + ((index + oi) % 3) / 10, 0.45 + ((index + oi) % 2) / 10, "6M"]));
const rateSheet = workbook.worksheets.add("AttachmentRates"); writeTable(rateSheet, "AttachmentRatesTable", ["model_code", "option_code", "rate_3m", "rate_6m", "rate_12m", "selected_period"], rateRows); rateSheet.getRange(`C2:E${rateRows.length + 1}`).format.numberFormat = "0%"; styleSheet(rateSheet, [18, 18, 12, 12, 12, 16]);

const usageRows = optionCodes.map((code, index) => [code, 2 + index, 3 + index, 4 + index, "6M"]);
const usageSheet = workbook.worksheets.add("UsageAverage"); writeTable(usageSheet, "UsageAverageTable", ["item_code", "avg_3m", "avg_6m", "avg_12m", "selected_period"], usageRows); usageSheet.getRange(`B2:D${usageRows.length + 1}`).format.numberFormat = "#,##0.0"; styleSheet(usageSheet, [18, 14, 14, 14, 16]);

const ruleRows = items.map((item, index) => [item[0], item[1] === "PRT" ? 10 : 20, item[1] === "PRT" ? 5 : 10, 30 + (index % 4) * 5, 0.2, 0.3, monthDate("2025-09"), null]);
const ruleSheet = workbook.worksheets.add("PurchasingRules"); writeTable(ruleSheet, "PurchasingRulesTable", ["item_code", "moq", "pack_size", "lead_time_days", "flex_prev_month", "flex_prev_prev_month", "valid_from", "valid_to"], ruleRows); ruleSheet.getRange(`E2:F${ruleRows.length + 1}`).format.numberFormat = "0%"; ruleSheet.getRange(`G2:H${ruleRows.length + 1}`).format.numberFormat = "yyyy-mm-dd"; styleSheet(ruleSheet, [18, 12, 12, 16, 18, 24, 16, 16]);

const summary = workbook.worksheets.add("Summary");
summary.getRange("A1:F1").merge(); summary.getRange("A1:F1").values = [["SupaSCM 수요·재고 더미데이터 요약"]]; summary.getRange("A1:F1").format = { fill: "#165EE8", font: { bold: true, color: "#FFFFFF", size: 15 } };
summary.getRange("A3:F3").values = [["월도", "OL 수요", "SFDC 수요", "Bulk-deal 수요", "전체 수요", "실적 합계"]]; summary.getRange("A3:F3").format = { fill: "#EAF2FF", font: { bold: true, color: "#234B86" } };
summary.getRange(`A4:A${months.length + 3}`).values = months.map((month) => [month]);
for (let row = 4; row <= months.length + 3; row += 1) {
  const monthCell = `A${row}`;
  summary.getRange(`B${row}`).formulas = [[`=SUMIFS('Demand'!$G$2:$G$${demandRows.length + 1},'Demand'!$H$2:$H$${demandRows.length + 1},${monthCell},'Demand'!$C$2:$C$${demandRows.length + 1},"OL")`]];
  summary.getRange(`C${row}`).formulas = [[`=SUMIFS('Demand'!$G$2:$G$${demandRows.length + 1},'Demand'!$H$2:$H$${demandRows.length + 1},${monthCell},'Demand'!$C$2:$C$${demandRows.length + 1},"SFDC")`]];
  summary.getRange(`D${row}`).formulas = [[`=SUMIFS('Demand'!$G$2:$G$${demandRows.length + 1},'Demand'!$H$2:$H$${demandRows.length + 1},${monthCell},'Demand'!$C$2:$C$${demandRows.length + 1},"BULK_DEAL")`]];
  summary.getRange(`E${row}`).formulas = [[`=SUM(B${row}:D${row})`]];
  summary.getRange(`F${row}`).formulas = [[`=SUMIFS('ActualTrend'!$C$2:$C$${trendRows.length + 1},'ActualTrend'!$A$2:$A$${trendRows.length + 1},${monthCell})`]];
}
summary.getRange(`A3:F${months.length + 3}`).format.borders = { preset: "all", style: "thin", color: "#DDE5EF" }; summary.getRange(`B4:F${months.length + 3}`).format.numberFormat = "#,##0"; styleSheet(summary, [16, 14, 14, 16, 14, 14]); summary.freezePanes.freezeRows(3); summary.showGridLines = false;

for (const sheet of workbook.worksheets.items) {
  const preview = await workbook.render({ sheetName: sheet.name, autoCrop: "all", scale: 1, format: "png" });
  await fs.writeFile(`${previewDir}/${sheet.name}.png`, new Uint8Array(await preview.arrayBuffer()));
}
const keyCheck = await workbook.inspect({ kind: "table", sheetId: "Summary", range: "A1:F15", include: "values,formulas", tableMaxRows: 15, tableMaxCols: 6 });
await fs.writeFile(`${previewDir}/summary-inspect.ndjson`, keyCheck.ndjson, "utf8");
const errors = await workbook.inspect({ kind: "match", searchTerm: "#REF!|#DIV/0!|#VALUE!|#NAME\\?|#N/A", options: { useRegex: true, maxResults: 300 }, summary: "dummy workbook formula error scan" });
await fs.writeFile(`${previewDir}/formula-errors.ndjson`, errors.ndjson, "utf8");
const output = await SpreadsheetFile.exportXlsx(workbook);
await output.save(outputPath);
console.log(JSON.stringify({ outputPath, sheets: workbook.worksheets.items.map((sheet) => sheet.name), errorScan: errors.ndjson.trim() || "none" }, null, 2));
