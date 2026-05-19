import { SidebarToggle } from "./Sidebar";

export function Topbar() {
  return (
    <header className="flex h-16 items-center border-b border-border bg-card px-4 lg:hidden">
      <SidebarToggle />
    </header>
  );
}
