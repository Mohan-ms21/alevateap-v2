import TopNav from '../TopNav';
import { SidebarProvider } from '@/components/ui/sidebar';

export default function TopNavExample() {
  return (
    <SidebarProvider>
      <div className="w-full">
        <TopNav userName="Mohanraja Sivakumar" userEmail="mohanraja.sivakumar@serrala.com" notificationCount={3} />
      </div>
    </SidebarProvider>
  );
}
