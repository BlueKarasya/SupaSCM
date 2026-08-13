import { PlanningWorkspace } from "./planning-workspace";

export default function PlanningPage() {
  return <main className="subpage planning-page"><div className="subpage-head"><div><p className="section-kicker">WORKFLOW · DEMAND & INVENTORY</p><h1>수요·재고 확인</h1><p>OL, SFDC, Bulk-deal 수요와 전월 말 재고·Open PO를 한 화면에서 확인합니다.</p></div></div><PlanningWorkspace /></main>;
}
