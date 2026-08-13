import fs from "node:fs/promises";
import { FileBlob, SpreadsheetFile } from "@oai/artifact-tool";

const outputDir = "C:/Users/Demo/Desktop/SupaSCM/outputs/019ff8b7-90c4-7a00-a168-51a35feade3b";
const file = `${outputDir}/수요재고기반_구매계획_발주관리_프로세스.xlsx`;
const input = await FileBlob.load(file);
const workbook = await SpreadsheetFile.importXlsx(input);
const sheetNames = ["00_사용안내","01_프로세스맵","02_단계별상세","03_업무규칙","04_데이터사전","05_RACI","06_KPI","07_상태값","08_발주계획_입력","09_보고요약_템플릿"];
for (const sheetName of sheetNames) {
  const blob = await workbook.render({sheetName, autoCrop:"all", scale:1, format:"png"});
  await fs.writeFile(`${outputDir}/verify_${sheetName}.png`, new Uint8Array(await blob.arrayBuffer()));
}
const errors = await workbook.inspect({kind:"match", searchTerm:"#REF!|#DIV/0!|#VALUE!|#NAME\\?|#N/A", options:{useRegex:true,maxResults:300}, summary:"verification formula error scan"});
const summary = await workbook.inspect({kind:"table", sheetId:"09_보고요약_템플릿", range:"A5:B10", include:"values,formulas", tableMaxRows:10, tableMaxCols:2, maxChars:4000});
await fs.writeFile(`${outputDir}/verify_errors.txt`, errors.ndjson, "utf8");
await fs.writeFile(`${outputDir}/verify_summary.txt`, summary.ndjson, "utf8");
console.log(JSON.stringify({errors:errors.ndjson, summary:summary.ndjson}, null, 2));
