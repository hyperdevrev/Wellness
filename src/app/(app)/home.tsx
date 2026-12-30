import { useStore } from '@/state/store';
import { EmployeeHome } from '@/screens/EmployeeHome';
import { ManagerHome } from '@/screens/ManagerHome';

/** One Home. The role decides what it shows. */
export default function Home() {
  return useStore().s.role === 'manager' ? <ManagerHome /> : <EmployeeHome />;
}
