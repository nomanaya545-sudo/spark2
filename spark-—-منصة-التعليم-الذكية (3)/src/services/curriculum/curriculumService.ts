import { YEMEN_SAMPLE_CURRICULUM } from '@/src/data/yemenCurriculum';
import type {
  CurriculumLesson,
  CurriculumSubject,
  CurriculumUnit,
  GradeNumber,
  SchoolLevel,
} from '@/src/types/spark';

export function getLevelFromGrade(grade: GradeNumber): SchoolLevel {
  if (grade <= 6) return 'primary';
  if (grade <= 9) return 'middle';
  return 'secondary';
}

export function getArabicLevelLabel(level: SchoolLevel): string {
  switch (level) {
    case 'primary':
      return 'المرحلة الأساسية (الصفوف ١–٦)';
    case 'middle':
      return 'المرحلة الإعدادية (الصفوف ٧–٩)';
    case 'secondary':
      return 'المرحلة الثانوية (الصفوف ١٠–١٢)';
  }
}

export function getArabicGradeLabel(grade: GradeNumber): string {
  const labels: Record<GradeNumber, string> = {
    1: 'الصف الأول الأساسي',
    2: 'الصف الثاني الأساسي',
    3: 'الصف الثالث الأساسي',
    4: 'الصف الرابع الأساسي',
    5: 'الصف الخامس الأساسي',
    6: 'الصف السادس الأساسي',
    7: 'الصف السابع الأساسي',
    8: 'الصف الثامن الأساسي',
    9: 'الصف التاسع الأساسي',
    10: 'الصف الأول الثانوي',
    11: 'الصف الثاني الثانوي',
    12: 'الصف الثالث الثانوي',
  };
  return labels[grade];
}

export const curriculumService = {
  getSubjectsForGrade(grade: GradeNumber): CurriculumSubject[] {
    return YEMEN_SAMPLE_CURRICULUM.filter((subj) => subj.grades.includes(grade));
  },

  getSubjectById(subjectId: string): CurriculumSubject | undefined {
    return YEMEN_SAMPLE_CURRICULUM.find((subj) => subj.id === subjectId);
  },

  getLessonById(
    subjectId: string,
    lessonId: string
  ): { subject: CurriculumSubject; unit: CurriculumUnit; lesson: CurriculumLesson } | undefined {
    const subject = this.getSubjectById(subjectId);
    if (!subject) return undefined;
    for (const unit of subject.units) {
      const lesson = unit.lessons.find((l) => l.id === lessonId);
      if (lesson) {
        return { subject, unit, lesson };
      }
    }
    return undefined;
  },

  getAdjacentLessons(
    subjectId: string,
    lessonId: string
  ): { prev?: CurriculumLesson; next?: CurriculumLesson } {
    const subject = this.getSubjectById(subjectId);
    if (!subject) return {};
    const flatLessons = subject.units.flatMap((u) => u.lessons);
    const idx = flatLessons.findIndex((l) => l.id === lessonId);
    if (idx === -1) return {};
    return {
      prev: idx > 0 ? flatLessons[idx - 1] : undefined,
      next: idx < flatLessons.length - 1 ? flatLessons[idx + 1] : undefined,
    };
  },
};
