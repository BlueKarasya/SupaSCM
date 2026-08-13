export type NavigationItem = { label: string; href: string };

export const appShell = {
  navigation: [
    { label: "대시보드", href: "/" },
    { label: "수요관리", href: "/planning" },
    { label: "발주계획", href: "/planning" },
    { label: "마스터 관리", href: "/masters" },
    { label: "예외·승인", href: "/approvals" },
  ] satisfies NavigationItem[],
};
