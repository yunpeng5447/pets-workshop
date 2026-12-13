export interface WordEntry {
  id: string;
  word: string;
  partOfSpeech: string;
  meaning: string;
  example: string;
  usIpa: string;
  ukIpa: string;
  syllables: string[];
  stressedSyllable: number;
}

export const words: WordEntry[] = [
  {
    id: 'curious',
    word: 'curious',
    partOfSpeech: 'adjective',
    meaning: '好奇的；求知欲强的',
    example: 'The curious child asked many questions.',
    usIpa: '/ˈkjʊriəs/',
    ukIpa: '/ˈkjʊəriəs/',
    syllables: ['cu', 'ri', 'ous'],
    stressedSyllable: 0,
  },
  {
    id: 'journey',
    word: 'journey',
    partOfSpeech: 'noun',
    meaning: '旅行；旅程',
    example: 'The journey takes about two hours.',
    usIpa: '/ˈdʒɝːni/',
    ukIpa: '/ˈdʒɜːni/',
    syllables: ['jour', 'ney'],
    stressedSyllable: 0,
  },
  {
    id: 'discover',
    word: 'discover',
    partOfSpeech: 'verb',
    meaning: '发现；找到',
    example: 'We hope to discover a new path.',
    usIpa: '/dɪˈskʌvər/',
    ukIpa: '/dɪˈskʌvə/',
    syllables: ['dis', 'cov', 'er'],
    stressedSyllable: 1,
  },
  {
    id: 'important',
    word: 'important',
    partOfSpeech: 'adjective',
    meaning: '重要的',
    example: 'Sleep is important for your health.',
    usIpa: '/ɪmˈpɔːrtənt/',
    ukIpa: '/ɪmˈpɔːtənt/',
    syllables: ['im', 'por', 'tant'],
    stressedSyllable: 1,
  },
  {
    id: 'practice',
    word: 'practice',
    partOfSpeech: 'noun / verb',
    meaning: '练习；实践',
    example: 'A little practice every day makes a difference.',
    usIpa: '/ˈpræktɪs/',
    ukIpa: '/ˈpræktɪs/',
    syllables: ['prac', 'tice'],
    stressedSyllable: 0,
  },
  {
    id: 'comfortable',
    word: 'comfortable',
    partOfSpeech: 'adjective',
    meaning: '舒服的；自在的',
    example: 'These shoes are comfortable to walk in.',
    usIpa: '/ˈkʌmftərbəl/',
    ukIpa: '/ˈkʌmftəbəl/',
    syllables: ['com', 'fort', 'a', 'ble'],
    stressedSyllable: 0,
  },
  {
    id: 'environment',
    word: 'environment',
    partOfSpeech: 'noun',
    meaning: '环境；周围状况',
    example: 'We should protect the environment.',
    usIpa: '/ɪnˈvaɪrənmənt/',
    ukIpa: '/ɪnˈvaɪərənmənt/',
    syllables: ['en', 'vi', 'ron', 'ment'],
    stressedSyllable: 1,
  },
  {
    id: 'improve',
    word: 'improve',
    partOfSpeech: 'verb',
    meaning: '改善；提高',
    example: 'Reading can improve your vocabulary.',
    usIpa: '/ɪmˈpruːv/',
    ukIpa: '/ɪmˈpruːv/',
    syllables: ['im', 'prove'],
    stressedSyllable: 1,
  },
  {
    id: 'confident',
    word: 'confident',
    partOfSpeech: 'adjective',
    meaning: '自信的；有把握的',
    example: 'She feels confident before the interview.',
    usIpa: '/ˈkɑːnfɪdənt/',
    ukIpa: '/ˈkɒnfɪdənt/',
    syllables: ['con', 'fi', 'dent'],
    stressedSyllable: 0,
  },
  {
    id: 'remember',
    word: 'remember',
    partOfSpeech: 'verb',
    meaning: '记得；记住',
    example: 'Can you remember where you put the keys?',
    usIpa: '/rɪˈmembər/',
    ukIpa: '/rɪˈmembə/',
    syllables: ['re', 'mem', 'ber'],
    stressedSyllable: 1,
  },
];
