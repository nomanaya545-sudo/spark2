import { SparkLogo } from '@/src/components/common/SparkLogo';
import { ArrowRight, Calendar, Newspaper } from 'lucide-react';

interface PlatformNewsScreenProps {
  isStandalonePreAuth?: boolean;
  onBack?: () => void;
}

export function PlatformNewsScreen({
  isStandalonePreAuth = false,
  onBack,
}: PlatformNewsScreenProps) {
  const content = (
    <div className="space-y-6">
      <section className="rounded-3xl bg-[#F7EBD5]/75 border border-[#2C3C4B]/10 p-6 sm:p-8 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div className="space-y-1.5">
          <div className="flex items-center gap-2 text-xs font-bold text-[#2C3C4B]/65">
            <Newspaper className="w-4 h-4" />
            <span>قسم مستقل · إعلانات وتحديثات المنصة</span>
          </div>
          <h2 className="text-2xl sm:text-3xl font-extrabold text-[#2C3C4B]">
            جديد المنصة والأخبار
          </h2>
          <p className="text-sm text-[#2C3C4B]/80 max-w-2xl">
            مساحة مستقلة لعرض آخر أخبار منصة SPARK، التحديثات المنهجية، والإعلانات الموجهة للطلبة
            وأولياء الأمور.
          </p>
        </div>
      </section>

      {/* Clean Ready / Empty Announcements State */}
      <section className="rounded-3xl bg-white border border-[#2C3C4B]/10 p-8 sm:p-12 text-center space-y-4">
        <div className="w-16 h-16 rounded-2xl bg-[#A2BAD6]/35 text-[#2C3C4B] flex items-center justify-center mx-auto">
          <Calendar className="w-8 h-8" />
        </div>
        <h3 className="text-xl font-extrabold text-[#2C3C4B]">
          لا توجد منشورات جديدة حالياً
        </h3>
        <p className="text-sm text-[#2C3C4B]/75 max-w-md mx-auto leading-relaxed">
          هذه المساحة مخصصة ومهيأة لنشر التحديثات والإعلانات التعليمية الجديدة لمنصة SPARK فور
          إصدارها.
        </p>
      </section>
    </div>
  );

  if (!isStandalonePreAuth) {
    return content;
  }

  return (
    <div className="min-h-screen bg-[#FCFBF8] text-[#2C3C4B] flex flex-col">
      <header className="w-full max-w-[1100px] mx-auto px-4 sm:px-6 h-20 flex items-center justify-between border-b border-[#2C3C4B]/10">
        <SparkLogo size="sm" />
        {onBack && (
          <button
            type="button"
            onClick={onBack}
            className="inline-flex items-center gap-2 text-sm font-bold text-[#2C3C4B]/75 hover:text-[#2C3C4B]"
          >
            <ArrowRight className="w-4 h-4" />
            <span>العودة للواجهة الرئيسية</span>
          </button>
        )}
      </header>
      <main className="flex-1 w-full max-w-[1000px] mx-auto px-4 sm:px-6 py-8">
        {content}
      </main>
    </div>
  );
}
