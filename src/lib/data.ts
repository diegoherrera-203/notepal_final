export type Note = {
  id: string;
  pdfContent: string;
  audioTranscription: string;
  userNotes: string;
  summary: string;
  createdAt: Date;
};

export type Class = {
  id: string;
  name: string;
  icon: any; // In a real app, this would be more specific
  notes: Note[];
};

export const MOCK_CLASSES: Class[] = [
  {
    id: 'hist-101',
    name: 'History 101',
    icon: 'Book',
    notes: [
      {
        id: 'note-1',
        pdfContent: 'The Renaissance was a period of great cultural change and achievement in Europe that began in the 14th century in Italy.',
        audioTranscription: 'Remember to focus on the key figures of the Renaissance like Leonardo da Vinci and Michelangelo.',
        userNotes: 'Key themes: Humanism, art, science. Important city: Florence.',
        summary: 'The Renaissance, starting in 14th century Italy (notably Florence), was a pivotal European era marked by cultural shifts in art and science. Key figures like Leonardo da Vinci and Michelangelo were central, with humanism as a core theme.',
        createdAt: new Date('2023-10-01T10:00:00Z'),
      },
    ],
  },
  {
    id: 'phy-202',
    name: 'Physics 202',
    icon: 'Atom',
    notes: [],
  },
  {
    id: 'chem-301',
    name: 'Chemistry 301',
    icon: 'FlaskConical',
    notes: [],
  },
];
