import Link from "next/link";

const sections = [["01","품목·Supplier·구매조건","품목코드, 단가, MOQ, Lead Time"],["02","BOM·필수품·Common품","기종별 구성과 필수 옵션"],["03","장착율 기준","3M · 6M · 12M 장착율"],["04","평균 사용량","소모품·부품 사용량 기준"]];
export default function MastersPage(){return <main className="subpage"><div className="subpage-head"><div><p className="section-kicker">SETUP · MASTER DATA</p><h1>기준정보 관리</h1><p>정확한 발주량 산출을 위해 필요한 기준정보를 준비합니다.</p></div></div><div className="master-grid">{sections.map(([no,title,desc])=><div className="master-card" key={no}><span className="master-no">{no}</span><h2>{title}</h2><p>{desc}</p><span className="master-empty">등록된 데이터 없음</span><button>입력 준비 →</button></div>)}</div></main>}
