import TopNav from '../TopNav';
import { SidebarProvider } from '@/components/ui/sidebar';

export default function TopNavExample() {
  return (
    <SidebarProvider>
      <div className="w-full">
        <TopNav userName="Farah Cheaib" userEmail="fcheaib@serrala.com" notificationCount={3} />
      </div>
    </SidebarProvider>
  );
}
