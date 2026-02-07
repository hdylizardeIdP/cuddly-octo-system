import { redirect } from 'next/navigation';
import { createClient } from '@/lib/supabase/server';
import Navbar from '@/components/layout/navbar';
import Sidebar from '@/components/layout/sidebar';

export const metadata = {
  title: 'Admin - Chinstrap Tech',
  description: 'Chinstrap Tech administration panel',
};

export default async function AdminLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const supabase = await createClient();

  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    redirect('/login');
  }

  const { data: profile } = await supabase
    .from('profiles')
    .select('*')
    .eq('id', user.id)
    .single();

  if (!profile || profile.role !== 'admin') {
    redirect('/dashboard');
  }

  const navUser = {
    id: user.id,
    email: user.email!,
    full_name: profile.full_name,
    role: profile.role,
  };

  return (
    <div className="min-h-screen bg-gray-50">
      <Navbar user={navUser} />
      <Sidebar role="admin" />
      <main className="lg:pl-64">
        <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8">
          {children}
        </div>
      </main>
    </div>
  );
}
