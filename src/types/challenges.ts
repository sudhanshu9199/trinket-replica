export interface Challenge {
  id: string;
  title: string;
  difficulty: 'Level 1' | 'Level 2' | 'Level 3' | 'Master';
  description: string;
  goal: string;
  hint: string;
  starterCode: string;
  solutionKeywords: string[];
}

