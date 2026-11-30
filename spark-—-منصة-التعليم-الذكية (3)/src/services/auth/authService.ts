import type { GradeNumber, StudentMemoryContext, StudentProfile } from '@/src/types/spark';
import { getLevelFromGrade } from '@/src/services/curriculum/curriculumService';
import {
  createDemoAccountStudent,
  createInitialStudentContext,
  studentContextService,
} from '@/src/services/storage/studentContextService';

export interface StoredAuthAccount {
  id: string;
  emailOrPhone: string;
  password: string;
  name: string;
  grade: GradeNumber;
}

const ACCOUNTS_KEY = 'spark_demo_accounts_v2';
const ACTIVE_SESSION_KEY = 'spark_active_student_id_v2';

function ensureSeededSiblingAccounts(): StoredAuthAccount[] {
  try {
    const raw = localStorage.getItem(ACCOUNTS_KEY);
    if (raw) {
      return JSON.parse(raw) as StoredAuthAccount[];
    }
    const seeded: StoredAuthAccount[] = [
      {
        id: 'demo-salman-8',
        emailOrPhone: 'salman@spark.demo',
        password: 'demo123',
        name: 'سلمان محمد الحميري',
        grade: 8,
      },
      {
        id: 'demo-reem-11',
        emailOrPhone: 'reem@spark.demo',
        password: 'demo123',
        name: 'ريم محمد الحميري',
        grade: 11,
      },
    ];
    localStorage.setItem(ACCOUNTS_KEY, JSON.stringify(seeded));
    studentContextService.saveContext(
      createDemoAccountStudent('demo-salman-8', 'سلمان محمد الحميري', 8, false)
    );
    studentContextService.saveContext(
      createDemoAccountStudent('demo-reem-11', 'ريم محمد الحميري', 11, false)
    );
    return seeded;
  } catch {
    return [];
  }
}

function writeAccounts(accounts: StoredAuthAccount[]): void {
  try {
    localStorage.setItem(ACCOUNTS_KEY, JSON.stringify(accounts));
  } catch {
    // Ignore storage issues
  }
}

export const authService = {
  listDeviceAccounts(): StoredAuthAccount[] {
    return ensureSeededSiblingAccounts();
  },

  getActiveStudentContext(): StudentMemoryContext | null {
    try {
      ensureSeededSiblingAccounts();
      const activeId = localStorage.getItem(ACTIVE_SESSION_KEY);
      if (!activeId) return null;
      return studentContextService.loadContext(activeId);
    } catch {
      return null;
    }
  },

  registerStudent(params: {
    name: string;
    emailOrPhone: string;
    password: string;
    grade: GradeNumber;
    hasGuardian: boolean;
    guardianEmail?: string;
    schoolName?: string;
  }): { ok: true; context: StudentMemoryContext } | { ok: false; error: string } {
    const cleanContact = params.emailOrPhone.trim().toLowerCase();
    const accounts = ensureSeededSiblingAccounts();

    if (accounts.some((a) => a.emailOrPhone === cleanContact)) {
      return { ok: false, error: 'هذا البريد أو رقم الهاتف مسجل مسبقاً على هذا الجهاز.' };
    }

    const id = `student_${Date.now()}`;
    const newAccount: StoredAuthAccount = {
      id,
      emailOrPhone: cleanContact,
      password: params.password,
      name: params.name.trim(),
      grade: params.grade,
    };
    writeAccounts([...accounts, newAccount]);

    const profile: StudentProfile = {
      id,
      emailOrPhone: cleanContact,
      name: params.name.trim(),
      level: getLevelFromGrade(params.grade),
      grade: params.grade,
      hasGuardian: params.hasGuardian,
      guardianEmail: params.hasGuardian ? params.guardianEmail?.trim() : undefined,
      schoolName: params.schoolName?.trim() || undefined,
      preferredStudyTime: 'afternoon',
      dailyStudyMinutes: 60,
    };

    const context = createInitialStudentContext(profile);
    studentContextService.saveContext(context);
    localStorage.setItem(ACTIVE_SESSION_KEY, id);
    return { ok: true, context };
  },

  loginStudent(params: {
    emailOrPhone: string;
    password: string;
  }): { ok: true; context: StudentMemoryContext } | { ok: false; error: string } {
    const cleanContact = params.emailOrPhone.trim().toLowerCase();
    const accounts = ensureSeededSiblingAccounts();
    const match = accounts.find(
      (a) => a.emailOrPhone === cleanContact && a.password === params.password
    );

    if (!match) {
      return {
        ok: false,
        error:
          'بيانات الدخول غير مطابقة لحساب مسجل. يمكنك اختيار أحد حسابات الجهاز أدناه أو إنشاء حساب جديد.',
      };
    }

    let ctx = studentContextService.loadContext(match.id);
    if (!ctx) {
      ctx = createDemoAccountStudent(match.id, match.name, match.grade, false);
      studentContextService.saveContext(ctx);
    }
    localStorage.setItem(ACTIVE_SESSION_KEY, match.id);
    return { ok: true, context: ctx };
  },

  switchToAccount(accountId: string): StudentMemoryContext | null {
    const accounts = ensureSeededSiblingAccounts();
    const acc = accounts.find((a) => a.id === accountId);
    if (!acc) return null;
    let ctx = studentContextService.loadContext(acc.id);
    if (!ctx) {
      ctx = createDemoAccountStudent(acc.id, acc.name, acc.grade, false);
      studentContextService.saveContext(ctx);
    }
    localStorage.setItem(ACTIVE_SESSION_KEY, acc.id);
    return ctx;
  },

  logout(): void {
    try {
      localStorage.removeItem(ACTIVE_SESSION_KEY);
    } catch {
      // Ignore
    }
  },
};
