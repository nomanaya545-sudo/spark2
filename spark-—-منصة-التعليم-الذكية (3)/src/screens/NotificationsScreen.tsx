import type { PlatformNotificationItem } from '@/src/types/spark';
import {
  Award,
  Bell,
  CalendarClock,
  CheckCheck,
  ClipboardCheck,
  Clock,
  Flower2,
  Sparkles,
} from 'lucide-react';

interface NotificationsScreenProps {
  notifications: PlatformNotificationItem[];
  onMarkAllRead: () => void;
  onMarkOneRead: (id: string) => void;
}

const TYPE_META: Record<
  PlatformNotificationItem['type'],
  { label: string; icon: typeof Bell }
> = {
  study_time: { label: 'موعد الدراسة', icon: Clock },
  remaining_tasks: { label: 'المهام المتبقية', icon: CalendarClock },
  lesson_assessment: { label: 'اختبار ما بعد الدرس', icon: ClipboardCheck },
  achievement: { label: 'تهنئة بالإنجاز', icon: Award },
  garden_care: { label: 'رعاية الحديقة', icon: Flower2 },
  absence_reminder: { label: 'تشجيع العودة', icon: Sparkles },
};

export function NotificationsScreen({
  notifications,
  onMarkAllRead,
  onMarkOneRead,
}: NotificationsScreenProps) {
  const unreadCount = notifications.filter((n) => !n.read).length;

  return (
    <div className="space-y-6">
      <section className="rounded-3xl bg-[#F7EBD5]/75 border border-[#2C3C4B]/10 p-6 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div className="space-y-1">
          <p className="text-xs font-semibold text-[#2C3C4B]/65">
            مجدولة تلقائياً من جدولك الدراسي اليومي · مهيأة لإشعارات المتصفح مستقبلاً
          </p>
          <h2 className="text-2xl font-extrabold text-[#2C3C4B]">مركز الإشعارات والتذكيرات</h2>
          <p className="text-sm text-[#2C3C4B]/75">
            تظهر هنا تذكيرات مواعيد المذاكرة، المهام المتبقية، اختبارات الدروس، وتنبيهات حديقتك
            تلقائياً دون حاجة لضبط أوقات يدوياً.
          </p>
        </div>

        {unreadCount > 0 && (
          <button
            type="button"
            onClick={onMarkAllRead}
            className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-[#2C3C4B] hover:bg-[#22303D] text-white text-xs sm:text-sm font-bold shrink-0"
          >
            <CheckCheck className="w-4 h-4" />
            <span>تحديد الكل كمقروء</span>
          </button>
        )}
      </section>

      <div className="space-y-3">
        {notifications.map((item) => {
          const meta = TYPE_META[item.type];
          const IconComp = meta.icon;
          return (
            <div
              key={item.id}
              className={`rounded-2xl border p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4 transition-colors ${
                item.read
                  ? 'bg-white border-[#2C3C4B]/10 opacity-85'
                  : 'bg-[#FCFBF8] border-[#2C3C4B]/20 shadow-xs'
              }`}
            >
              <div className="flex items-start gap-3.5">
                <div
                  className={`w-11 h-11 rounded-xl flex items-center justify-center shrink-0 ${
                    item.read ? 'bg-[#F7EBD5]/60 text-[#2C3C4B]/70' : 'bg-[#2C3C4B] text-[#F7EBD5]'
                  }`}
                >
                  <IconComp className="w-5 h-5" />
                </div>

                <div className="space-y-1">
                  <div className="flex flex-wrap items-center gap-2 text-xs">
                    <span className="font-bold text-[#2C3C4B]/65">{meta.label}</span>
                    <span aria-hidden="true">·</span>
                    <span className="text-[#2C3C4B]/60">{item.scheduledFromPlan}</span>
                    {!item.read && (
                      <span className="px-2 py-0.5 rounded-md bg-[#A2BAD6]/45 text-[#2C3C4B] text-[10px] font-extrabold">
                        جديد
                      </span>
                    )}
                  </div>
                  <h3 className="text-base font-bold text-[#2C3C4B]">{item.title}</h3>
                  <p className="text-sm text-[#2C3C4B]/80 leading-relaxed">{item.body}</p>
                </div>
              </div>

              {!item.read && (
                <button
                  type="button"
                  onClick={() => onMarkOneRead(item.id)}
                  className="px-3.5 py-2 rounded-xl bg-[#F7EBD5] hover:bg-[#EDE0C3] text-xs font-bold text-[#2C3C4B] shrink-0 self-start sm:self-center"
                >
                  تمت القراءة
                </button>
              )}
            </div>
          );
        })}
      </div>
    </div>
  );
}
