
import { Doctor, Conversation, Notification, MedicalReport } from './types';

export const MOCK_DOCTORS: Doctor[] = [
  {
    id: '1',
    name: 'Dr. Sarah Johnson',
    specialty: 'Cardiologist',
    hospital: 'St. George Hospital, NY',
    rating: 4.8,
    reviews: 120,
    experience: 12,
    patients: '1.5k+',
    image: 'https://picsum.photos/seed/doc1/400/400',
    online: true,
    price: 50
  },
  {
    id: '2',
    name: 'Dr. Mark Stevens',
    specialty: 'Neurologist',
    hospital: 'City Central Clinic',
    rating: 4.9,
    reviews: 85,
    experience: 8,
    patients: '1.2k+',
    image: 'https://picsum.photos/seed/doc2/400/400',
    online: false,
    price: 65
  },
  {
    id: '3',
    name: 'Dr. Emily Chen',
    specialty: 'Dermatologist',
    hospital: 'Skin Care Institute',
    rating: 4.7,
    reviews: 210,
    experience: 5,
    patients: '3.1k+',
    image: 'https://picsum.photos/seed/doc3/400/400',
    online: true,
    price: 45
  },
  {
    id: '4',
    name: 'Dr. James Wilson',
    specialty: 'General Surgeon',
    hospital: 'Community Hospital',
    rating: 4.9,
    reviews: 154,
    experience: 15,
    patients: '2.5k+',
    image: 'https://picsum.photos/seed/doc4/400/400',
    online: true,
    price: 75
  }
];

export const MOCK_CONVERSATIONS: Conversation[] = [
  {
    id: 'c1',
    doctor: MOCK_DOCTORS[0],
    lastMessage: 'Please take your blood pressure and l...',
    time: '2 min ago',
    unreadCount: 2,
    status: 'active'
  },
  {
    id: 'c2',
    doctor: MOCK_DOCTORS[2],
    lastMessage: 'Your prescription has been sent to th...',
    time: '10:45 AM',
    unreadCount: 1,
    status: 'active'
  },
  {
    id: 'c3',
    doctor: MOCK_DOCTORS[1],
    lastMessage: 'The rash looks much better. See you next...',
    time: 'Yesterday',
    unreadCount: 0,
    status: 'past'
  }
];

export const MOCK_MESSAGES: Record<string, { text: string; isMe: boolean }[]> = {
  c1: [
    { text: 'Good morning! I need to check my blood pressure readings.', isMe: true },
    { text: 'Good morning! Of course. Please take your blood pressure and let me know the results.', isMe: false },
    { text: 'Sure, let me check it now.', isMe: true },
    { text: 'My reading is 128/85. Is that okay?', isMe: true },
    { text: 'That looks good! 128/85 is within normal range. Continue your current medication and monitor weekly.', isMe: false },
  ],
  c2: [
    { text: 'Hi Dr. Chen, I need a refill for my prescription.', isMe: true },
    { text: 'Your prescription has been sent to the pharmacy. You can pick it up tomorrow.', isMe: false },
    { text: 'Thank you! What time will it be ready?', isMe: true },
    { text: 'After 10 AM. Call ahead to confirm.', isMe: false },
  ],
  c3: [
    { text: 'The cream you prescribed has been working well.', isMe: true },
    { text: 'The rash looks much better. See you next week for a follow-up.', isMe: false },
    { text: 'Great, see you then!', isMe: true },
  ],
};

export const MOCK_NOTIFICATIONS: Notification[] = [
  {
    id: 'n1',
    type: 'prescription',
    title: 'Prescription Ready',
    description: 'Your Amoxicillin refill is ready for pickup at CVS Pharmacy #4291.',
    time: '30m ago',
    isRead: false
  },
  {
    id: 'n2',
    type: 'lab',
    title: 'New Lab Results',
    description: 'Blood work analysis from your visit on Oct 24 is now complete and available.',
    time: '5h ago',
    isRead: false
  },
  {
    id: 'n3',
    type: 'insurance',
    title: 'Insurance Update',
    description: 'Please update your insurance card information before your next visit.',
    time: '2d ago',
    isRead: true
  }
];

export const MOCK_REPORTS: MedicalReport[] = [
  {
    id: 'r1',
    title: 'Full Blood Count',
    doctorName: 'Dr. Sarah Johnson',
    date: 'Oct 24, 2023',
    type: 'Laboratory Report',
    notes: 'Hemoglobin levels are within normal range. Platelet count is slightly elevated, suggesting minor inflammation.'
  },
  {
    id: 'r2',
    title: 'Chest X-Ray',
    doctorName: 'Dr. James Wilson',
    date: 'Sep 12, 2023',
    type: 'Radiology Report',
    notes: 'Lungs are clear. No evidence of pulmonary congestion or pleural effusion noted.'
  }
];
