import type { CurriculumSubject } from '@/src/types/spark';
import {
  Atom,
  BookOpen,
  Calculator,
  FlaskConical,
  Globe,
  Languages,
  Microscope,
  Sparkles,
} from 'lucide-react';

export function SubjectIcon({
  iconKey,
  className = 'w-5 h-5',
}: {
  iconKey: CurriculumSubject['iconKey'];
  className?: string;
}) {
  switch (iconKey) {
    case 'math':
      return <Calculator className={className} />;
    case 'science':
      return <FlaskConical className={className} />;
    case 'arabic':
      return <BookOpen className={className} />;
    case 'english':
      return <Languages className={className} />;
    case 'social':
      return <Globe className={className} />;
    case 'physics':
      return <Atom className={className} />;
    case 'chemistry':
      return <FlaskConical className={className} />;
    case 'biology':
      return <Microscope className={className} />;
    default:
      return <Sparkles className={className} />;
  }
}
