import type { Href } from 'expo-router';
import { daysText, range } from '@/data/dates';
import type { IconName } from '@/ui/icons';
import { useStore } from './store';

export interface Note { id: string; icon: IconName; title: string; text: string; route: Href; isNew: boolean }

/** One notification list, built from the state of the signed-in role. */
export function useInbox(): Note[] {
  const { s } = useStore();
  const n: Omit<Note, 'isNew'>[] = [];
  const L = s.leave;
  if (s.role === 'employee') {
    if (L && L.status !== 'With manager') n.push({ id: 'decision', icon: 'leave', title: `Leave ${L.status.toLowerCase()}`, text: range(L.from, L.to) + (L.changed ? '. Dates changed by Vikram Rao' : ''), route: '/leave-status' });
    if (s.firstFriday) n.push({ id: 'friday', icon: 'clock', title: '9 h 30 min left this week', text: 'Complete 49 hours. See when you can leave today', route: '/week' });
    if (s.done.offer) n.push({ id: 'roadmap', icon: 'pin', title: 'Your roadmap is ready', text: 'Stay, bus and induction details are open', route: '/roadmap' });
    n.push(s.done.offer ? { id: 'signed', icon: 'doc', title: 'Offer signed', text: 'A signed copy is saved', route: '/offer' } : { id: 'offer', icon: 'doc', title: 'Your offer letter is ready', text: 'View and sign it in the app', route: '/offer' });
  } else {
    if (L) n.push({ id: 'request', icon: 'leave', title: L.status === 'With manager' ? 'Leave request from Arjun Mehta' : `Arjun Mehta: leave ${L.status.toLowerCase()}`, text: `${range(L.from, L.to)} · ${daysText(L.from, L.to)}`, route: '/request' });
    n.push({ id: 'compliance', icon: 'shield', title: '7 compliance activities pending', text: 'Press Shop team', route: '/team?tab=1' });
  }
  return n.map((x) => ({ ...x, isNew: !s.read[x.id] }));
}
