import Link from "next/link";

const nav = [
  ["업무 홈", "/"],
  ["수요·재고", "/planning"],
  ["발주계획", "/planning"],
  ["예외·승인", "/approvals"],
  ["마스터 관리", "/masters"],
];

export function AppShell({ children }: { children: React.ReactNode }) {
  return (
    <div className="portal-frame">
      <header className="global-header">
        <div className="header-main">
          <Link href="/" className="brand-lockup"><span className="brand-mark">S</span><span><strong>SupaSCM</strong><small>Supply Planning Portal</small></span></Link>
          <span className="header-divider" />
          <span className="header-context">구매계획 관리 <em>Local Workspace</em></span>
          <nav className="global-nav">{nav.map(([label, href], index) => <Link key={label} href={href} className={index === 0 ? "selected" : ""}>{label}</Link>)}</nav>
          <div className="header-tools"><button className="search-button" aria-label="검색">⌕</button><button className="header-tool">도움말</button><button className="header-tool notification">알림<span /></button><button className="user-chip"><span className="avatar">SC</span> SCM 담당자⌄</button></div>
        </div>
      </header>
      <div className="page-shell">{children}</div>
      <footer className="portal-footer"><div><strong>SupaSCM</strong><span>수요·재고 기반 구매계획 관리</span></div><div><span className="footer-status" /> Local SQLite Workspace · 스키마 설계 단계</div></footer>
    </div>
  );
}
