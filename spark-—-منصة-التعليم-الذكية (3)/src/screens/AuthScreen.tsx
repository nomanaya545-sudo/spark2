import { useState, type FormEvent } from 'react';
import type { GradeNumber } from '@/src/types/spark';
import type { StoredAuthAccount } from '@/src/services/auth/authService';
import { getArabicGradeLabel } from '@/src/services/curriculum/curriculumService';
import { SparkLogo } from '@/src/components/common/SparkLogo';
import { SparkMascot } from '@/src/components/mascot/SparkMascot';
import { ArrowRight, CheckCircle2, Eye, EyeOff, Users } from 'lucide-react';

interface AuthScreenProps {
  initialMode?: 'register' | 'login';
  deviceAccounts: StoredAuthAccount[];
  onBack: () => void;
  onRegister: (data: {
    name: string;
    emailOrPhone: string;
    password: string;
    grade: GradeNumber;
    hasGuardian: boolean;
    guardianEmail?: string;
    schoolName?: string;
  }) => string | null;
  onLogin: (data: { emailOrPhone: string; password: string }) => string | null;
  onSwitchAccount: (accountId: string) => void;
}

const ALL_GRADES: GradeNumber[] = [1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12];

export function AuthScreen({
  initialMode = 'register',
  deviceAccounts,
  onBack,
  onRegister,
  onLogin,
  onSwitchAccount,
}: AuthScreenProps) {
  const [mode, setMode] = useState<'register' | 'login' | 'forgot'>(initialMode);
  const [name, setName] = useState('');
  const [emailOrPhone, setEmailOrPhone] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [grade, setGrade] = useState<GradeNumber>(8);
  const [schoolName, setSchoolName] = useState('');
  const [hasGuardian, setHasGuardian] = useState<boolean>(false);
  const [guardianEmail, setGuardianEmail] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [resetSent, setResetSent] = useState(false);

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    setError(null);

    if (mode === 'forgot') {
      if (!emailOrPhone.trim()) {
        setError('يرجى إدخال البريد الإلكتروني أو رقم الهاتف أولاً.');
        return;
      }
      setResetSent(true);
      return;
    }

    if (!emailOrPhone.trim()) {
      setError('يرجى إدخال البريد الإلكتروني أو رقم الهاتف.');
      return;
    }
    if (password.length < 6) {
      setError('يجب أن تتكون كلمة المرور من 6 أحرف على الأقل.');
      return;
    }

    if (mode === 'register') {
      if (name.trim().length < 2) {
        setError('يرجى كتابة اسم الطالب الكامل.');
        return;
      }
      if (password !== confirmPassword) {
        setError('كلمتا المرور غير متطابقتين.');
        return;
      }
      if (hasGuardian && !guardianEmail.trim().includes('@')) {
        setError('يرجى إدخال بريد إلكتروني صحيح لولي الأمر أو المتابع.');
        return;
      }
      const err = onRegister({
        name,
        emailOrPhone,
        password,
        grade,
        hasGuardian,
        guardianEmail: hasGuardian ? guardianEmail : undefined,
        schoolName,
      });
      if (err) setError(err);
    } else {
      const err = onLogin({ emailOrPhone, password });
      if (err) setError(err);
    }
  };

  return (
    <div className="min-h-screen bg-[#FCFBF8] text-[#2C3C4B] flex flex-col">
      <header className="w-full max-w-[1100px] mx-auto px-4 sm:px-6 h-20 flex items-center justify-between">
        <SparkLogo size="sm" />
        <button
          type="button"
          onClick={onBack}
          className="inline-flex items-center gap-2 text-sm font-semibold text-[#2C3C4B]/75 hover:text-[#2C3C4B]"
        >
          <ArrowRight className="w-4 h-4" />
          <span>العودة للرئيسية</span>
        </button>
      </header>

      <main className="flex-1 w-full max-w-[1060px] mx-auto px-4 sm:px-6 py-6">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
          {/* Mascot & Multi-Student Device Accounts Panel */}
          <div className="lg:col-span-5 space-y-5">
            <div className="rounded-3xl bg-[#F7EBD5]/75 border border-[#2C3C4B]/10 p-6 text-center flex flex-col items-center gap-3">
              <SparkMascot mood={mode === 'register' ? 'waving' : 'explaining'} size="md" />
              <h2 className="text-lg font-bold text-[#2C3C4B]">
                {mode === 'register'
                  ? 'أنشئ حسابك التعليمي في SPARK'
                  : 'مرحباً بعودتك إلى يومك الدراسي'}
              </h2>
              <p className="text-xs text-[#2C3C4B]/75 leading-relaxed">
                يمكن لأكثر من طالب أو أخوة استخدام نفس الجهاز، ولكل طالب صفه ومواده وجدوله
                وحديقته المستقلة تماماً.
              </p>
            </div>

            {/* Separate Student Accounts on Same Device */}
            <div className="rounded-3xl bg-white border border-[#2C3C4B]/10 p-5 space-y-3">
              <div className="flex items-center gap-2 text-sm font-bold text-[#2C3C4B]">
                <Users className="w-4 h-4" />
                <span>حسابات الطلبة المسجلة على هذا الجهاز</span>
              </div>
              <p className="text-xs text-[#2C3C4B]/65">
                اختر أي حساب للدخول الفوري إلى جلسة التخطيط اليومي الخاصة به:
              </p>

              <div className="space-y-2">
                {deviceAccounts.map((acc) => (
                  <button
                    key={acc.id}
                    type="button"
                    onClick={() => onSwitchAccount(acc.id)}
                    className="w-full rounded-xl bg-[#FCFBF8] hover:bg-[#A2BAD6]/25 border border-[#2C3C4B]/12 px-4 py-3 text-right flex items-center justify-between gap-3 transition-colors"
                  >
                    <div className="min-w-0">
                      <p className="text-sm font-bold text-[#2C3C4B] truncate">{acc.name}</p>
                      <p className="text-xs text-[#2C3C4B]/65">
                        {getArabicGradeLabel(acc.grade)}
                      </p>
                    </div>
                    <span className="text-xs font-bold text-[#2C3C4B] shrink-0">دخول ←</span>
                  </button>
                ))}
              </div>
            </div>
          </div>

          {/* Auth Form */}
          <div className="lg:col-span-7 rounded-3xl bg-white border border-[#2C3C4B]/10 p-6 sm:p-8">
            {mode !== 'forgot' && (
              <div className="flex items-center gap-1 p-1 bg-[#F7EBD5]/60 rounded-xl mb-6">
                <button
                  type="button"
                  onClick={() => {
                    setMode('register');
                    setError(null);
                  }}
                  className={`flex-1 py-2.5 text-sm font-bold rounded-lg transition-colors ${
                    mode === 'register'
                      ? 'bg-[#2C3C4B] text-white shadow-xs'
                      : 'text-[#2C3C4B]/70 hover:text-[#2C3C4B]'
                  }`}
                >
                  حساب طالب جديد
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setMode('login');
                    setError(null);
                  }}
                  className={`flex-1 py-2.5 text-sm font-bold rounded-lg transition-colors ${
                    mode === 'login'
                      ? 'bg-[#2C3C4B] text-white shadow-xs'
                      : 'text-[#2C3C4B]/70 hover:text-[#2C3C4B]'
                  }`}
                >
                  تسجيل الدخول
                </button>
              </div>
            )}

            {mode === 'forgot' && (
              <div className="mb-6">
                <h2 className="text-xl font-bold text-[#2C3C4B]">استعادة كلمة المرور</h2>
                <p className="text-sm text-[#2C3C4B]/70 mt-1">
                  أدخل بريدك الإلكتروني أو رقم هاتفك المسجل.
                </p>
              </div>
            )}

            {error && (
              <div
                role="alert"
                className="mb-4 rounded-xl bg-red-50 border border-red-200 px-4 py-3 text-sm text-red-800 font-medium"
              >
                {error}
              </div>
            )}

            {resetSent && mode === 'forgot' && (
              <div className="mb-4 rounded-xl bg-emerald-50 border border-emerald-200 px-4 py-3 text-sm text-emerald-900 flex items-center gap-2">
                <CheckCircle2 className="w-4 h-4 shrink-0" />
                <span>تمت محاكاة إرسال رمز الاستعادة في النموذج الأولي.</span>
              </div>
            )}

            <form onSubmit={handleSubmit} className="space-y-4">
              {mode === 'register' && (
                <>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <div>
                      <label htmlFor="student-name" className="block text-sm font-semibold mb-1.5">
                        اسم الطالب الكامل
                      </label>
                      <input
                        id="student-name"
                        type="text"
                        value={name}
                        onChange={(e) => setName(e.target.value)}
                        placeholder="مثال: سارة عبد الله اليافعي"
                        className="w-full px-4 py-3 rounded-xl border border-[#2C3C4B]/20 bg-[#FCFBF8] text-sm focus:outline-none focus:ring-2 focus:ring-[#A2BAD6]"
                      />
                    </div>

                    <div>
                      <label htmlFor="school-name" className="block text-sm font-semibold mb-1.5">
                        اسم المدرسة (اختياري)
                      </label>
                      <input
                        id="school-name"
                        type="text"
                        value={schoolName}
                        onChange={(e) => setSchoolName(e.target.value)}
                        placeholder="مثال: مدرسة ٢٦ سبتمبر"
                        className="w-full px-4 py-3 rounded-xl border border-[#2C3C4B]/20 bg-[#FCFBF8] text-sm focus:outline-none focus:ring-2 focus:ring-[#A2BAD6]"
                      />
                    </div>
                  </div>

                  {/* Grade Selection 1 - 12 */}
                  <div>
                    <label htmlFor="grade-select" className="block text-sm font-semibold mb-1.5">
                      الصف الدراسي (الصف ١ إلى ١٢)
                    </label>
                    <select
                      id="grade-select"
                      value={grade}
                      onChange={(e) => setGrade(Number(e.target.value) as GradeNumber)}
                      className="w-full px-4 py-3 rounded-xl border border-[#2C3C4B]/20 bg-[#FCFBF8] text-sm font-semibold focus:outline-none focus:ring-2 focus:ring-[#A2BAD6]"
                    >
                      {ALL_GRADES.map((g) => (
                        <option key={g} value={g}>
                          {getArabicGradeLabel(g)}
                        </option>
                      ))}
                    </select>
                  </div>

                  {/* Conditional Guardian Question */}
                  <div className="rounded-2xl bg-[#F7EBD5]/50 border border-[#2C3C4B]/10 p-4 space-y-3">
                    <p className="text-sm font-bold text-[#2C3C4B]">
                      هل يوجد شخص يتابع تقدمك الدراسي؟
                    </p>
                    <div className="grid grid-cols-2 gap-2.5">
                      <button
                        type="button"
                        onClick={() => setHasGuardian(true)}
                        className={`py-2.5 px-4 rounded-xl text-sm font-bold border transition-colors ${
                          hasGuardian
                            ? 'bg-[#2C3C4B] text-white border-[#2C3C4B]'
                            : 'bg-white text-[#2C3C4B] border-[#2C3C4B]/15'
                        }`}
                      >
                        نعم
                      </button>
                      <button
                        type="button"
                        onClick={() => {
                          setHasGuardian(false);
                          setGuardianEmail('');
                        }}
                        className={`py-2.5 px-4 rounded-xl text-sm font-bold border transition-colors ${
                          !hasGuardian
                            ? 'bg-[#2C3C4B] text-white border-[#2C3C4B]'
                            : 'bg-white text-[#2C3C4B] border-[#2C3C4B]/15'
                        }`}
                      >
                        لا
                      </button>
                    </div>

                    {hasGuardian && (
                      <div>
                        <label
                          htmlFor="guardian-email"
                          className="block text-xs font-bold text-[#2C3C4B] mb-1.5"
                        >
                          البريد الإلكتروني لولي الأمر أو المتابع
                        </label>
                        <input
                          id="guardian-email"
                          type="email"
                          value={guardianEmail}
                          onChange={(e) => setGuardianEmail(e.target.value)}
                          placeholder="parent@example.com"
                          className="w-full px-4 py-2.5 rounded-xl border border-[#2C3C4B]/20 bg-white text-sm focus:outline-none focus:ring-2 focus:ring-[#A2BAD6]"
                        />
                      </div>
                    )}
                  </div>
                </>
              )}

              <div>
                <label htmlFor="contact-input" className="block text-sm font-semibold mb-1.5">
                  البريد الإلكتروني أو رقم الهاتف
                </label>
                <input
                  id="contact-input"
                  type="text"
                  value={emailOrPhone}
                  onChange={(e) => setEmailOrPhone(e.target.value)}
                  placeholder="student@example.com أو 77xxxxxxx"
                  className="w-full px-4 py-3 rounded-xl border border-[#2C3C4B]/20 bg-[#FCFBF8] text-sm focus:outline-none focus:ring-2 focus:ring-[#A2BAD6]"
                />
              </div>

              {mode !== 'forgot' && (
                <div>
                  <div className="flex items-center justify-between mb-1.5">
                    <label htmlFor="password-input" className="text-sm font-semibold">
                      كلمة المرور
                    </label>
                    {mode === 'login' && (
                      <button
                        type="button"
                        onClick={() => {
                          setMode('forgot');
                          setError(null);
                          setResetSent(false);
                        }}
                        className="text-xs font-semibold text-[#2C3C4B]/70 hover:text-[#2C3C4B] underline underline-offset-2"
                      >
                        نسيت كلمة المرور؟
                      </button>
                    )}
                  </div>
                  <div className="relative">
                    <input
                      id="password-input"
                      type={showPassword ? 'text' : 'password'}
                      value={password}
                      onChange={(e) => setPassword(e.target.value)}
                      placeholder="6 أحرف على الأقل"
                      className="w-full px-4 py-3 pl-11 rounded-xl border border-[#2C3C4B]/20 bg-[#FCFBF8] text-sm focus:outline-none focus:ring-2 focus:ring-[#A2BAD6]"
                    />
                    <button
                      type="button"
                      onClick={() => setShowPassword((prev) => !prev)}
                      className="absolute left-3 top-1/2 -translate-y-1/2 p-1 text-[#2C3C4B]/60 hover:text-[#2C3C4B]"
                      aria-label={showPassword ? 'إخفاء كلمة المرور' : 'إظهار كلمة المرور'}
                    >
                      {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                    </button>
                  </div>
                </div>
              )}

              {mode === 'register' && (
                <div>
                  <label htmlFor="confirm-password" className="block text-sm font-semibold mb-1.5">
                    تأكيد كلمة المرور
                  </label>
                  <input
                    id="confirm-password"
                    type={showPassword ? 'text' : 'password'}
                    value={confirmPassword}
                    onChange={(e) => setConfirmPassword(e.target.value)}
                    placeholder="أعد كتابة كلمة المرور"
                    className="w-full px-4 py-3 rounded-xl border border-[#2C3C4B]/20 bg-[#FCFBF8] text-sm focus:outline-none focus:ring-2 focus:ring-[#A2BAD6]"
                  />
                </div>
              )}

              <button
                type="submit"
                className="w-full py-3.5 px-6 rounded-xl bg-[#2C3C4B] hover:bg-[#22303D] text-white font-bold text-sm transition-colors"
              >
                {mode === 'register'
                  ? 'إنشاء الحساب والبدء بالتخطيط اليومي'
                  : mode === 'login'
                  ? 'دخول إلى جلسة اليوم'
                  : 'إرسال رمز الاستعادة'}
              </button>

              {mode === 'forgot' && (
                <button
                  type="button"
                  onClick={() => {
                    setMode('login');
                    setError(null);
                  }}
                  className="w-full py-2.5 text-sm font-semibold text-[#2C3C4B]/75 hover:text-[#2C3C4B]"
                >
                  العودة إلى تسجيل الدخول
                </button>
              )}
            </form>
          </div>
        </div>
      </main>
    </div>
  );
}
