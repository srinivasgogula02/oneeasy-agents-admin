import { getProjects } from '@/lib/supabase';
import Dashboard from './Dashboard';

export const dynamic = 'force-dynamic';

export default function Page() {
  const projects = getProjects();

  return <Dashboard initialProjects={projects} />;
}
