import { redirect } from 'next/navigation';
import { createClient } from '@/lib/supabase/server';
import Navbar from '@/components/layout/navbar';
import Sidebar from '@/components/layout/sidebar';
import type { UserRole } from '@/types/database';

export default async function DashboardLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();

  if (!user) {
    redirect('/login');
  }

  const { data: profile } = await supabase
    .from('profiles')
    .select('*')
    .eq('id', user.id)
    .single();

  const role: UserRole = profile?.role ?? 'client';

  const navUser = {
    id: user.id,
    email: user.email ?? '',
    full_name: profile?.full_name ?? null,
    role,
  };

  return (
    <div className="min-h-screen bg-gray-50">
      <Navbar user={navUser} />
      <div className="flex">
        <Sidebar role={role} />
        <main className="flex-1 lg:ml-64 min-h-[calc(100vh-4rem)] p-6">
          {children}
        </main>
      </div>
    </div>
  );
}
