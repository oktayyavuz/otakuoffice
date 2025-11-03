import { ReactNode } from "react";
import TitleBar from "./TitleBar";
import Sidebar from "./Sidebar";

interface LayoutProps {
  children: ReactNode;
}

export default function Layout({ children }: LayoutProps) {
  console.log('📦 Layout rendering, children:', children ? 'has children' : 'no children');
  return (
    <div className="h-screen w-screen flex flex-col overflow-hidden">
      <TitleBar />
      <div className="flex-1 flex overflow-hidden">
        <Sidebar />
        <main className="flex-1 overflow-y-auto bg-gradient-to-br from-background via-background to-muted/20">
          <div className="p-6">
            {children}
          </div>
        </main>
      </div>
    </div>
  );
}


