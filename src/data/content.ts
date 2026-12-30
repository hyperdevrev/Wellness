/**
 * Content and media. All of this is sample content for the POC.
 * Later, it comes from Liferay CMS (text) and Liferay DAM (letters, images, video).
 */
import type { ImageSourcePropType } from 'react-native';
import type { ArtName } from '@/ui/art';
import type { IconName } from '@/ui/icons';
import type { StepId } from './types';

export const IMG = {
  plant: require('../../assets/img/plant.jpg'),
  townhall: require('../../assets/img/townhall.jpg'),
  invicto: require('../../assets/img/invicto.jpg'),
  arjun: require('../../assets/img/arjun.jpg'),
  vikram: require('../../assets/img/vikram.jpg'),
  priya: require('../../assets/img/priya.jpg'),
  karan: require('../../assets/img/karan.jpg'),
  sana: require('../../assets/img/sana.jpg'),
  logo: require('../../assets/img/logo.png'),
  vitara: require('../../assets/img/vitara.jpg'),
  brezza: require('../../assets/img/brezza.jpg'),
  dzire: require('../../assets/img/dzire.jpg'),
  alto: require('../../assets/img/alto.jpg'),
  spresso: require('../../assets/img/spresso.jpg'),
  evitara: require('../../assets/img/evitara.jpg'),
} satisfies Record<string, ImageSourcePropType>;

export const EMPLOYEE = { name: 'Arjun Mehta', first: 'Arjun', title: 'Mr. Arjun Mehta', role: 'Graduate Engineer Trainee', area: 'Press Shop', plant: 'Plant A', joining: 'Thu 7 Jan 2027', photo: IMG.arjun };
export const MANAGER = { name: 'Vikram Rao', title: 'Mr. Vikram Rao', role: 'Manager', area: 'Press Shop', plant: 'Plant A', photo: IMG.vikram };

type Route = '/offer' | '/stay' | '/bus' | '/area' | '/progress';
export const STEP_INFO: Record<StepId, { label: string; icon: IconName; route: Route; art: ArtName | 'press'; eyebrow: string; title: string; text: string; cta: string; roadTitle: string; roadDate: string; listTitle: string; listText: string; hint: string }> = {
  offer: { label: 'Offer', icon: 'pen', route: '/offer', art: 'offer', eyebrow: 'Start here', title: 'Welcome to Maruti Suzuki, Arjun', text: 'Your offer letter is ready. Read it and sign on your phone.', cta: 'View offer letter', roadTitle: 'Offer signed', roadDate: 'Thu 17 Dec', listTitle: 'Offer signed', listText: 'Thu 17 Dec', hint: 'Next: sign your offer' },
  stay: { label: 'Stay', icon: 'bed', route: '/stay', art: 'stay', eyebrow: 'Next for you', title: 'Your stay is arranged', text: 'Company hotel for your first 10 days, close to Plant A.', cta: 'See where you will stay', roadTitle: 'Reach your hotel', roadDate: 'Wed 6 Jan', listTitle: 'Stay confirmed', listText: 'Wed 6 Jan', hint: 'Next: confirm your stay' },
  bus: { label: 'Bus', icon: 'bus', route: '/bus', art: 'bus', eyebrow: 'Next for you', title: 'Your bus leaves at 7:15 AM', text: 'Pick-up from the hotel on Thu 7 Jan. Induction starts at 8:30.', cta: 'See bus and induction', roadTitle: 'Bus and induction', roadDate: 'Thu 7 Jan, 7:15 AM', listTitle: 'Bus and schedule checked', listText: 'Thu 7 Jan', hint: 'Next: check your bus and schedule' },
  area: { label: 'Press Shop', icon: 'press', route: '/area', art: 'press', eyebrow: 'Next for you', title: 'Get to know the Press Shop', text: 'Safety rules, PPE and how the press line works.', cta: 'Open Press Shop', roadTitle: 'Meet the Press Shop', roadDate: 'From Mon 11 Jan', listTitle: 'Press Shop introduction', listText: 'Safety, PPE, press line, people', hint: 'Next: meet the Press Shop' },
  induction: { label: 'Induction', icon: 'list', route: '/progress', art: 'press', eyebrow: 'Last step', title: 'One step left: induction', text: 'Mark it complete after you attend both days.', cta: 'View my progress', roadTitle: 'Complete onboarding', roadDate: 'By Wed 13 Jan', listTitle: 'Induction attended', listText: 'Thu 7 and Fri 8 Jan', hint: 'Next: attend induction' },
};

export const OFFER = {
  date: '17 Dec 2026',
  paragraphs: [
    'We are pleased to offer you the role of Graduate Engineer Trainee in the Press Shop at Plant A.',
    'Please report at 8:30 AM on Thursday, 7 January 2027. Your stay and bus for the first 10 days are arranged by the company.',
  ],
  annexure: 'Compensation and terms are in the annexure.',
};

export const STAY = {
  title: '10 nights, room arranged',
  text: 'Breakfast and dinner are included.',
  facts: [['Check-in', 'Wed 6 Jan, 2:00 PM'], ['Check-out', 'Sat 16 Jan, 11:00 AM'], ['Room', 'Single occupancy'], ['Carry', 'Photo ID, signed offer']],
};

export const BUS = {
  timings: [['To Plant A', 'Hotel lobby', '7:15 AM'], ['Back to hotel', 'Plant A, Gate 2', '6:45 PM'], ['Late bus', 'Plant A, Gate 2', '8:30 PM']],
};

export const INDUCTION: { day: string; date: string; title: string; hours: string; sessions: [string, string, string, IconName][] }[] = [
  { day: 'Thu', date: '7', title: 'Day 1: your company', hours: '8:30 AM to 5:00 PM', sessions: [['8:30', 'Reporting and ID card', 'Gate 2 reception', 'id'], ['9:30', 'Welcome session', 'Training hall', 'people'], ['11:30', 'Safety induction', 'Training hall', 'shield'], ['1:00', 'Lunch', 'Plant canteen', 'food'], ['2:00', 'Plant orientation', 'Plant A walk', 'pin']] },
  { day: 'Fri', date: '8', title: 'Day 2: your Press Shop', hours: '8:30 AM to 4:00 PM', sessions: [['8:30', 'Press Shop walk', 'With your buddy', 'press'], ['11:00', 'Collect your PPE', 'Store, Press Shop', 'shirt'], ['1:00', 'Lunch', 'Plant canteen', 'food'], ['2:00', 'Meet your manager', 'Mr. Vikram Rao', 'people']] },
];

export const SAFETY_VIDEO = { title: 'Press Shop safety', seconds: 24, captions: ['Wear your PPE before you enter.', 'Stay behind the yellow line.', 'Never reach into the die area.', 'Press the red button to stop.'] };
export const SAFETY_RULES: [IconName, string][] = [
  ['shield', 'Wear full PPE before you cross the yellow line.'],
  ['x', 'Never put your hand inside the die area.'],
  ['press', 'Know the nearest red emergency stop button.'],
  ['people', 'Stay with your buddy for the first two weeks.'],
  ['chat', 'Report every near miss, big or small.'],
];
export const PPE = ['Safety helmet', 'Safety goggles', 'Ear plugs', 'Cut-resistant gloves', 'Safety shoes'];
export const PRESS_LINE: { name: string; text: string; path: string }[] = [
  { name: "Coil", text: "A steel coil is loaded and unrolled.", path: "M40 60a26 26 0 1 0 .1 0M40 70a16 16 0 1 0 .1 0M66 112h90" },
  { name: "Blank", text: "The sheet is cut to a flat shape.", path: "M30 96h120M36 88l12-14h86l12 14z" },
  { name: "Draw", text: "The press forms it into a panel.", path: "M26 70h34l14 26h32l14-26h34M60 36h60v16H60zM90 52v12" },
  { name: "Trim", text: "Extra metal at the edges is removed.", path: "M40 66h20l14 26h32l14-26h20M34 56l-10 10M146 56l10 10M34 78l-10-8M146 78l10-8" },
  { name: "Pierce", text: "Holes are made for fitting.", path: "M36 92h108M60 92a5 5 0 1 0 .1 0M90 92a5 5 0 1 0 .1 0M120 92a5 5 0 1 0 .1 0M90 40v36M82 68l8 8 8-8" },
  { name: "Inspect", text: "Every panel is checked before the body shop.", path: "M50 96l14-30h52l14 30zM122 52a16 16 0 1 0 .1 0M134 80l14 14" },
];
export const AREA_PEOPLE = [
  { name: 'Mr. Vikram Rao', role: 'Your manager, Press Shop', photo: IMG.vikram },
  { name: 'Mr. Karan Malhotra', role: 'Your buddy for the first two weeks', photo: IMG.karan },
  { name: 'Ms. Sana Qureshi', role: 'Safety officer, Press Shop', photo: IMG.sana },
];
export const HR_PARTNER = { name: 'Ms. Priya Nair', role: 'Your HR partner, for stay and joining', photo: IMG.priya };

export const LEAVE_POLICY = 'Casual leave needs approval from the reporting manager before the first day of leave. Holidays and weekly offs are not counted.';

export type Presence = 'Present' | 'Home' | 'Leave';
export const TEAM_PEOPLE: { name: string; role: string; at: Presence; compliance?: boolean; certificate?: boolean; photo?: ImageSourcePropType }[] = [
  { name: 'Arjun Mehta', role: 'Graduate Engineer Trainee', at: 'Present', compliance: true, certificate: true, photo: IMG.arjun },
  { name: 'Karan Malhotra', role: 'Press operator', at: 'Present', certificate: true, photo: IMG.karan },
  { name: 'Sana Qureshi', role: 'Safety officer', at: 'Home', photo: IMG.sana },
  { name: 'Rohan Sharma', role: 'Die maintenance', at: 'Present', compliance: true },
  { name: 'Deepak Yadav', role: 'Press operator', at: 'Leave', compliance: true, certificate: true },
  { name: 'Neha Kapoor', role: 'Quality engineer', at: 'Present' },
  { name: 'Arvind Menon', role: 'Planning', at: 'Home', compliance: true, certificate: true },
  { name: 'Tanvi Shah', role: 'Shift engineer', at: 'Present', compliance: true, certificate: true },
];

/** Sample numbers from the HR Assist design. Replace with the plant directory. */
export const DIALS: { key: string; title: string; icon: IconName; plants: [string, string[]][] }[] = [
  { key: 'doctor', title: 'Doctor', icon: 'hosp', plants: [['MPT Engine Plant', ['0124 400 2101']], ['Gurgaon Plant', ['0124 400 2201']], ['Manesar Plant', ['0124 400 2301']], ['MPT Casting Plant', ['0124 400 2401']], ['Kharkhoda Plant', ['0130 400 2601']]] },
  { key: 'fire', title: 'Fire control', icon: 'fire', plants: [['MPT Engine Plant', ['0124 400 1101']], ['Gurgaon Plant', ['0124 400 1201', '0124 400 1202', '0124 400 1203']], ['Manesar Plant', ['0124 400 1301', '0124 400 1302']], ['Kharkhoda Plant', ['0130 400 1401']]] },
  { key: 'vigilance', title: 'Vigilance', icon: 'shield', plants: [['MPT Engine Plant', ['0124 400 3101']], ['Gurgaon Plant', ['0124 400 3201', '0124 400 3202']], ['Manesar Plant', ['0124 400 3301']], ['MPT Casting Plant', ['0124 400 3401', '0124 400 3402']], ['Rohtak Plant', ['0126 400 3501']], ['Kharkhoda Plant', ['0130 400 3601']]] },
  { key: 'electricity', title: 'Electricity', icon: 'bolt', plants: [['MPT Engine Plant', ['0124 400 4101']], ['Gurgaon Plant', ['0124 400 4201', '0124 400 4202']], ['Manesar Plant', ['0124 400 4301']], ['MPT Casting Plant', ['0124 400 4401']], ['Rohtak Plant', ['0126 400 4501']], ['Kharkhoda Plant', ['0130 400 4601']]] },
];
