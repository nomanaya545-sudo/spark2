import { useState } from 'react';
import type { CurriculumLesson, CurriculumSubject } from '@/src/types/spark';
import {
  ArrowLeft,
  ArrowRight,
  BookOpen,
  ChevronDown,
  ChevronUp,
  RotateCcw,
  ZoomIn,
  ZoomOut,
} from 'lucide-react';

interface SchoolBookTabProps {
  subject: CurriculumSubject;
}

export function SchoolBookTab({ subject }: SchoolBookTabProps) {
  const [expandedUnitId, setExpandedUnitId] = useState<string>(subject.units[0]?.id ?? '');
  const [selectedLesson, setSelectedLesson] = useState<CurriculumLesson>(
    subject.units[0]?.lessons[0]
  );
  const [pageIdx, setPageIdx] = useState(0);
  const [zoom, setZoom] = useState(100);

  const pages = selectedLesson?.textbookPages ?? [];
  const activePage = pages[pageIdx] ?? pages[0];

  const handleOpenLessonPdf = (lesson: CurriculumLesson) => {
    setSelectedLesson(lesson);
    setPageIdx(0);
  };

  return (
    <div className="space-y-5">
      <div className="rounded-2xl bg-[#F7EBD5]/55 border border-[#2C3C4B]/10 p-5">
        <h3 className="text-lg font-extrabold text-[#2C3C4B]">{subject.textbookTitle}</h3>
        <p className="text-xs sm:text-sm text-[#2C3C4B]/75 mt-1">
          الكتاب الدراسي مرجع قرائي منظم حسب الوحدات والدروس لفتح ملف الدرس وتصفح صفحاته.
        </p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* Units -> Separate Lessons Index */}
        <aside className="lg:col-span-4 space-y-3">
          {subject.units.map((unit) => {
            const isOpen = expandedUnitId === unit.id;
            return (
              <div
                key={unit.id}
                className="rounded-2xl bg-white border border-[#2C3C4B]/10 overflow-hidden"
              >
                <button
                  type="button"
                  onClick={() => setExpandedUnitId(isOpen ? '' : unit.id)}
                  className="w-full px-4 py-3.5 text-right flex items-center justify-between gap-2 bg-[#FCFBF8] hover:bg-[#F7EBD5]/40 transition-colors"
                >
                  <span className="text-sm font-bold text-[#2C3C4B]">{unit.title}</span>
                  {isOpen ? (
                    <ChevronUp className="w-4 h-4 shrink-0" />
                  ) : (
                    <ChevronDown className="w-4 h-4 shrink-0" />
                  )}
                </button>

                {isOpen && (
                  <div className="p-3 space-y-2 border-t border-[#2C3C4B]/10">
                    {unit.lessons.map((lesson) => {
                      const active = selectedLesson?.id === lesson.id;
                      return (
                        <button
                          key={lesson.id}
                          type="button"
                          onClick={() => handleOpenLessonPdf(lesson)}
                          className={`w-full text-right px-3.5 py-2.5 rounded-xl border text-xs sm:text-sm transition-colors flex items-center justify-between gap-2 ${
                            active
                              ? 'bg-[#2C3C4B] text-white border-[#2C3C4B] font-bold'
                              : 'bg-[#FCFBF8] text-[#2C3C4B] border-[#2C3C4B]/10 hover:bg-[#F7EBD5]/50 font-semibold'
                          }`}
                        >
                          <span className="truncate">{lesson.title}</span>
                          <span className="text-[11px] opacity-75 tabular-nums shrink-0">
                            ص {lesson.textbookPageStart}
                          </span>
                        </button>
                      );
                    })}
                  </div>
                )}
              </div>
            );
          })}
        </aside>

        {/* Lesson PDF Reading Frame (No read/completed toggles) */}
        <section className="lg:col-span-8 rounded-2xl bg-white border border-[#2C3C4B]/15 overflow-hidden">
          <div className="px-4 sm:px-5 py-3 bg-[#FCFBF8] border-b border-[#2C3C4B]/10 flex flex-wrap items-center justify-between gap-3">
            <div className="flex items-center gap-2 text-xs sm:text-sm font-bold text-[#2C3C4B]">
              <BookOpen className="w-4 h-4" />
              <span className="truncate max-w-[260px]">
                ملف الدرس: {selectedLesson?.title}
              </span>
            </div>

            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={() => setZoom((z) => Math.max(80, z - 10))}
                className="p-2 rounded-lg border border-[#2C3C4B]/15 bg-white hover:bg-[#F7EBD5]/50"
                aria-label="تصغير الصفحة"
              >
                <ZoomOut className="w-4 h-4" />
              </button>
              <span className="text-xs font-bold tabular-nums min-w-[42px] text-center">
                {zoom}%
              </span>
              <button
                type="button"
                onClick={() => setZoom((z) => Math.min(140, z + 10))}
                className="p-2 rounded-lg border border-[#2C3C4B]/15 bg-white hover:bg-[#F7EBD5]/50"
                aria-label="تكبير الصفحة"
              >
                <ZoomIn className="w-4 h-4" />
              </button>
              <button
                type="button"
                onClick={() => setZoom(100)}
                className="p-2 rounded-lg border border-[#2C3C4B]/15 bg-white hover:bg-[#F7EBD5]/50"
                aria-label="إعادة الضبط"
              >
                <RotateCcw className="w-4 h-4" />
              </button>
            </div>
          </div>

          <div className="p-6 sm:p-10 bg-[#EDEBE4]/55 min-h-[420px] flex items-center justify-center overflow-auto">
            {activePage ? (
              <div
                style={{ transform: `scale(${zoom / 100})`, transformOrigin: 'top center' }}
                className="w-full max-w-[640px] bg-white rounded-xl border border-[#2C3C4B]/15 shadow-sm p-7 sm:p-10 space-y-5 transition-transform"
              >
                <div className="flex items-center justify-between text-xs text-[#2C3C4B]/60 border-b border-[#2C3C4B]/10 pb-3">
                  <span>
                    {subject.name} · {selectedLesson.title}
                  </span>
                  <span className="font-bold tabular-nums">صفحة {activePage.pageNumber}</span>
                </div>

                <h4 className="text-xl font-extrabold text-[#2C3C4B]">{activePage.heading}</h4>

                <div className="space-y-4 text-base text-[#2C3C4B]/85 leading-loose">
                  {activePage.paragraphs.map((para, i) => (
                    <p key={i}>{para}</p>
                  ))}
                </div>

                {activePage.calloutNote && (
                  <div className="rounded-xl bg-[#F7EBD5]/70 border border-[#2C3C4B]/10 p-4 text-xs text-[#2C3C4B]/80">
                    {activePage.calloutNote}
                  </div>
                )}
              </div>
            ) : (
              <p className="text-sm text-[#2C3C4B]/65">لا توجد صفحات مرفقة لهذا الدرس.</p>
            )}
          </div>

          <div className="px-5 py-3.5 bg-[#FCFBF8] border-t border-[#2C3C4B]/10 flex items-center justify-between">
            <button
              type="button"
              disabled={pageIdx <= 0}
              onClick={() => setPageIdx((i) => Math.max(0, i - 1))}
              className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-white border border-[#2C3C4B]/15 text-xs font-bold disabled:opacity-40"
            >
              <ArrowRight className="w-4 h-4" />
              <span>الصفحة السابقة</span>
            </button>

            <span className="text-xs font-bold text-[#2C3C4B] tabular-nums">
              {pages.length > 0 ? `${pageIdx + 1} من ${pages.length}` : '0'}
            </span>

            <button
              type="button"
              disabled={pageIdx >= pages.length - 1}
              onClick={() => setPageIdx((i) => Math.min(pages.length - 1, i + 1))}
              className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-[#2C3C4B] text-white text-xs font-bold disabled:opacity-40"
            >
              <span>الصفحة التالية</span>
              <ArrowLeft className="w-4 h-4" />
            </button>
          </div>
        </section>
      </div>
    </div>
  );
}
