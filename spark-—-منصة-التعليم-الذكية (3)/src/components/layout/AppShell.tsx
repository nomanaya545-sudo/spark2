import { useState, type ReactNode } from 'react';
import type { AppRoute, StudentMemoryContext } from '@/src/types/spark';
import { getArabicGradeLabel } from '@/src/services/curriculum/curriculumService';
import { SparkLogo } from '@/src/components/common/SparkLogo';
import {
  Bell,
  BookOpen,
  BotMessageSquare,
  CalendarCheck2,
  Flower2,
  Home,
  LogOut,
  Menu,
  Newspaper,
  UserCheck,
  Users,
  X,
} from 'lucide-react';

interface AppShellProps {
  currentRoute: AppRoute;
  onNavigate: (route: AppRoute) => void;
  onSwitchAccount: () => void;
  onLogout: () => void;
  context: StudentMemoryContext;
  pageTitle: string;
  children: ReactNode;
}

interface NavItem {
  route: AppRoute;
  label: string;
  icon: ReactNode;
  badgeCount?: number;
}

export function AppShell({
  currentRoute,
  onNavigate,
  onSwitchAccount,
  onLogout,
  context,
  pageTitle,
  children,
}: AppShellProps) {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  const unreadNotifications = context.notifications.filter((n) => !n.read).length;

  const navItems: NavItem[] = [
    { route: 'dashboard', label: 'الرئيسية', icon: <Home className="w-4 h-4" /> },
    { route: 'daily-schedule', label: 'الجدول اليومي', icon: <CalendarCheck2 className="w-4 h-4" /> },
    { route: 'subjects', label: 'المواد الدراسية', icon: <BookOpen className="w-4 h-4" /> },
    { route: 'tutor', label: 'المعلم الذكي', icon: <BotMessageSquare className="w-4 h-4" /> },
    { route: 'garden', label: 'حديقتي', icon: <Flower2 className="w-4 h-4" /> },
    { route: 'parent', label: 'لوحة ولي الأمر', icon: <UserCheck className="w-4 h-4" /> },
    {
      route: 'notifications',
      label: 'الإشعارات',
      icon: <Bell className="w-4 h-4" />,
      badgeCount: unreadNotifications,
    },
    { route: 'news', label: 'جديد المنصة والأخبار', icon: <Newspaper className="w-4 h-4" /> },
  ];

  const handleNavClick = (route: AppRoute) => {
    setMobileMenuOpen(false);
    onNavigate(route);
  };

  const isActive = (route: AppRoute) => {
    if (route === 'subjects' && currentRoute === 'subject-detail') {
      return true;
    }
    return currentRoute === route;
  };

  const renderNavList = () => (
    <div className="space-y-1">
      {navItems.map((item) => {
        const active = isActive(item.route);
        return (
          <button
            key={item.route}
            type="button"
            onClick={() => handleNavClick(item.route)}
            className={`w-full flex items-center justify-between gap-2 px-3.5 py-2.5 rounded-xl text-sm font-semibold transition-colors whitespace-nowrap ${
              active
                ? 'bg-[#2C3C4B] text-white shadow-sm'
                : 'text-[#2C3C4B]/80 hover:bg-[#F7EBD5]/70 hover:text-[#2C3C4B]'
            }`}
          >
            <span className="flex items-center gap-3 min-w-0">
              <span className={active ? 'text-[#A2BAD6]' : 'text-[#2C3C4B]/60'}>
                {item.icon}
              </span>
              <span className="truncate">{item.label}</span>
            </span>
            {typeof item.badgeCount === 'number' && item.badgeCount > 0 && (
              <span
                className={`text-[11px] font-bold tabular-nums px-1.5 py-0.5 rounded-md ${
                  active ? 'bg-[#A2BAD6] text-[#2C3C4B]' : 'bg-[#F7EBD5] text-[#2C3C4B]'
                }`}
              >
                {item.badgeCount}
              </span>
            )}
          </button>
        );
      })}
    </div>
  );

  return (
    <div className="min-h-screen bg-[#FCFBF8] text-[#2C3C4B] flex flex-col lg:flex-row">
      {/* Desktop Right-Side Sidebar (RTL) with Official SPARK Logo in upper-right */}
      <aside className="hidden lg:flex lg:flex-col lg:w-64 xl:w-72 lg:shrink-0 bg-white border-l border-[#2C3C4B]/10 min-h-screen sticky top-0 max-h-screen">
        <div className="px-5 py-4 border-b border-[#2C3C4B]/10 flex items-center justify-start">
          <button
            type="button"
            onClick={() => handleNavClick('dashboard')}
            className="text-right focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#A2BAD6] rounded-lg"
          >
            <SparkLogo size="sm" />
          </button>
        </div>

        <nav className="flex-1 overflow-y-auto px-3 py-4" aria-label="القائمة الرئيسية">
          {renderNavList()}
        </nav>

        <div className="p-4 border-t border-[#2C3C4B]/10 bg-[#F7EBD5]/40 space-y-3">
          <div className="flex items-center justify-between gap-2">
            <div className="min-w-0">
              <p className="text-sm font-bold text-[#2C3C4B] truncate">
                {context.profile.name}
              </p>
              <p className="text-xs text-[#2C3C4B]/65 truncate">
                {getArabicGradeLabel(context.profile.grade)}
              </p>
            </div>
            <button
              type="button"
              onClick={onLogout}
              title="تسجيل الخروج"
              className="p-2 rounded-lg text-[#2C3C4B]/70 hover:text-[#2C3C4B] hover:bg-white transition-colors shrink-0"
              aria-label="تسجيل الخروج"
            >
              <LogOut className="w-4 h-4" />
            </button>
          </div>
          <button
            type="button"
            onClick={onSwitchAccount}
            className="w-full py-2 px-3 rounded-xl bg-white hover:bg-[#A2BAD6]/25 border border-[#2C3C4B]/10 text-xs font-bold text-[#2C3C4B] inline-flex items-center justify-center gap-1.5 transition-colors"
          >
            <Users className="w-3.5 h-3.5" />
            <span>تبديل حساب طالب على الجهاز</span>
          </button>
        </div>
      </aside>

      {/* Main Content Area */}
      <div className="flex-1 flex flex-col min-w-0 pb-20 lg:pb-0">
        {/* Clean Top Header Bar with Official SPARK Logo in upper-right on mobile/tablet & clean page title */}
        <header className="sticky top-0 z-30 bg-[#FCFBF8]/95 backdrop-blur border-b border-[#2C3C4B]/10 px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between gap-4">
          <div className="flex items-center gap-3 min-w-0">
            <button
              type="button"
              onClick={() => setMobileMenuOpen(true)}
              className="lg:hidden p-2 -mr-1 rounded-xl border border-[#2C3C4B]/10 bg-white text-[#2C3C4B] hover:bg-[#F7EBD5]/50"
              aria-label="فتح القائمة"
            >
              <Menu className="w-5 h-5" />
            </button>
            <div className="lg:hidden">
              <SparkLogo size="sm" />
            </div>
            <h1 className="hidden sm:block text-base sm:text-lg font-bold text-[#2C3C4B] truncate">
              {pageTitle}
            </h1>
          </div>

          <div className="hidden md:flex items-center gap-4 text-xs font-medium text-[#2C3C4B]/70">
            <span>{getArabicGradeLabel(context.profile.grade)}</span>
            <span aria-hidden="true">·</span>
            <span className="tabular-nums">{context.points} نقطة تعلم</span>
          </div>

          <div className="flex items-center gap-2 shrink-0">
            <button
              type="button"
              onClick={() => handleNavClick('notifications')}
              className="relative p-2.5 rounded-xl bg-white border border-[#2C3C4B]/10 text-[#2C3C4B] hover:bg-[#F7EBD5]/50"
              aria-label="الإشعارات"
            >
              <Bell className="w-4 h-4" />
              {unreadNotifications > 0 && (
                <span className="absolute -top-1 -left-1 w-4 h-4 rounded-full bg-[#2C3C4B] text-[#F7EBD5] text-[10px] font-bold flex items-center justify-center tabular-nums">
                  {unreadNotifications}
                </span>
              )}
            </button>
            <button
              type="button"
              onClick={() => handleNavClick('tutor')}
              className="inline-flex items-center gap-2 px-3.5 py-2 rounded-xl bg-[#A2BAD6]/40 hover:bg-[#A2BAD6]/65 text-[#2C3C4B] text-xs sm:text-sm font-bold transition-colors whitespace-nowrap shrink-0"
            >
              <BotMessageSquare className="w-4 h-4" />
              <span>اسأل SPARK</span>
            </button>
          </div>
        </header>

        {/* Page Viewport */}
        <main className="flex-1 w-full max-w-[1240px] mx-auto px-4 sm:px-6 lg:px-8 py-6">
          {children}
        </main>
      </div>

      {/* Mobile Slide-Over Drawer */}
      {mobileMenuOpen && (
        <div className="fixed inset-0 z-50 lg:hidden flex">
          <div
            className="fixed inset-0 bg-[#2C3C4B]/40 backdrop-blur-xs"
            onClick={() => setMobileMenuOpen(false)}
          />
          <div className="relative w-72 max-w-[85vw] bg-white h-full shadow-xl flex flex-col z-10">
            <div className="px-5 py-4 border-b border-[#2C3C4B]/10 flex items-center justify-between">
              <SparkLogo size="sm" />
              <button
                type="button"
                onClick={() => setMobileMenuOpen(false)}
                className="p-2 rounded-lg text-[#2C3C4B]/70 hover:bg-[#F7EBD5]/50"
                aria-label="إغلاق القائمة"
              >
                <X className="w-5 h-5" />
              </button>
            </div>
            <div className="flex-1 overflow-y-auto px-3 py-4">{renderNavList()}</div>
            <div className="p-4 border-t border-[#2C3C4B]/10 space-y-2.5">
              <div className="flex items-center justify-between">
                <div className="min-w-0">
                  <p className="text-sm font-bold text-[#2C3C4B] truncate">{context.profile.name}</p>
                  <p className="text-xs text-[#2C3C4B]/65 truncate">
                    {getArabicGradeLabel(context.profile.grade)}
                  </p>
                </div>
                <button
                  type="button"
                  onClick={onLogout}
                  className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg bg-[#F7EBD5] text-xs font-bold text-[#2C3C4B]"
                >
                  <LogOut className="w-3.5 h-3.5" />
                  <span>خروج</span>
                </button>
              </div>
              <button
                type="button"
                onClick={() => {
                  setMobileMenuOpen(false);
                  onSwitchAccount();
                }}
                className="w-full py-2 px-3 rounded-xl bg-[#FCFBF8] border border-[#2C3C4B]/15 text-xs font-bold text-[#2C3C4B]"
              >
                تبديل حساب طالب
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Mobile Bottom Quick Nav (compact <= 64px) */}
      <nav
        className="lg:hidden fixed bottom-0 inset-x-0 z-30 bg-white/95 backdrop-blur border-t border-[#2C3C4B]/10 h-16 px-2 flex items-center justify-around"
        aria-label="تنقل سريع"
      >
        {[
          { route: 'dashboard' as AppRoute, label: 'الرئيسية', icon: <Home className="w-5 h-5" /> },
          { route: 'subjects' as AppRoute, label: 'المواد', icon: <BookOpen className="w-5 h-5" /> },
          { route: 'tutor' as AppRoute, label: 'المعلم', icon: <BotMessageSquare className="w-5 h-5" /> },
          { route: 'garden' as AppRoute, label: 'الحديقة', icon: <Flower2 className="w-5 h-5" /> },
          { route: 'parent' as AppRoute, label: 'ولي الأمر', icon: <UserCheck className="w-5 h-5" /> },
        ].map((item) => {
          const active = isActive(item.route);
          return (
            <button
              key={item.route}
              type="button"
              onClick={() => handleNavClick(item.route)}
              className={`flex flex-col items-center justify-center gap-0.5 px-2.5 py-1.5 rounded-xl min-w-[56px] transition-colors ${
                active ? 'text-[#2C3C4B] font-bold bg-[#F7EBD5]/75' : 'text-[#2C3C4B]/60'
              }`}
            >
              {item.icon}
              <span className="text-[10px] whitespace-nowrap">{item.label}</span>
            </button>
          );
        })}
      </nav>
    </div>
  );
}
