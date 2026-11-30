import { useState } from 'react';
import type { ActivityItem, CurriculumSubject } from '@/src/types/spark';
import { CheckCircle2, XCircle } from 'lucide-react';

interface ActivitiesTabProps {
  subject: CurriculumSubject;
  onEarnPoints: (pts: number) => void;
}

export function ActivitiesTab({ subject, onEarnPoints }: ActivitiesTabProps) {
  const [interactiveStarted, setInteractiveStarted] = useState(false);
  const [answers, setAnswers] = useState<Record<string, string>>({});
  const [checked, setChecked] = useState<Record<string, boolean>>({});
  const [matchingState, setMatchingState] = useState<Record<string, Record<string, string>>>({});
  const [orderingState, setOrderingState] = useState<Record<string, string[]>>({});

  const isCorrect = (item: ActivityItem): boolean => {
    if (item.type === 'matching' && item.pairs) {
      const st = matchingState[item.id] ?? {};
      return item.pairs.every((p) => st[p.left] === p.right);
    }
    if (item.type === 'ordering' && item.orderItems) {
      const current = orderingState[item.id] ?? [...item.orderItems].reverse();
      return item.orderItems.every((val, i) => current[i] === val);
    }
    const val = (answers[item.id] ?? '').trim();
    if (item.type === 'short-answer' && item.acceptedKeywords) {
      return item.acceptedKeywords.some((k) => val.includes(k));
    }
    return val === (item.correctAnswer ?? '');
  };

  const handleCheck = (item: ActivityItem) => {
    if (checked[item.id]) return;
    setChecked((p) => ({ ...p, [item.id]: true }));
    if (isCorrect(item)) {
      onEarnPoints(10);
    }
  };

  const moveOrderItem = (itemId: string, defaultItems: string[], idx: number, dir: -1 | 1) => {
    const arr = [...(orderingState[itemId] ?? [...defaultItems].reverse())];
    const target = idx + dir;
    if (target < 0 || target >= arr.length) return;
    const [el] = arr.splice(idx, 1);
    arr.splice(target, 0, el);
    setOrderingState((p) => ({ ...p, [itemId]: arr }));
  };

  return (
    <div className="rounded-2xl bg-white border border-[#2C3C4B]/10 p-6 space-y-5">
      {/* Preserved Activities Presentation Layout */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h3 className="text-lg font-bold text-[#2C3C4B]">
            أنشطة وتدريبات تفاعلية في {subject.name}
          </h3>
          <p className="text-sm text-[#2C3C4B]/70 mt-1">
            تضم تمارين وألعاباً تعليمية متنوعة حسب الدرس والمرحلة لتثبيت الفهم بأسلوب ممتع.
          </p>
        </div>

        <button
          type="button"
          onClick={() => setInteractiveStarted((v) => !v)}
          className="px-5 py-2.5 rounded-xl bg-[#2C3C4B] hover:bg-[#22303D] text-white text-sm font-bold whitespace-nowrap shrink-0 transition-colors"
        >
          {interactiveStarted ? 'عرض الملخص' : 'بدء الأنشطة التفاعلية'}
        </button>
      </div>

      {!interactiveStarted ? (
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          {subject.activities.map((act) => (
            <div
              key={act.id}
              className="rounded-xl bg-[#FCFBF8] border border-[#2C3C4B]/10 p-4 space-y-1"
            >
              <p className="text-xs font-semibold text-[#2C3C4B]/60">{act.title}</p>
              <p className="text-sm font-bold text-[#2C3C4B]">{act.prompt}</p>
            </div>
          ))}
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {subject.activities.map((item) => {
            const done = !!checked[item.id];
            const ok = done && isCorrect(item);
            const currentOrder =
              orderingState[item.id] ?? (item.orderItems ? [...item.orderItems].reverse() : []);

            return (
              <div
                key={item.id}
                className="rounded-2xl bg-[#FCFBF8] border border-[#2C3C4B]/10 p-5 space-y-4 flex flex-col justify-between"
              >
                <div className="space-y-3">
                  <p className="text-xs font-bold text-[#2C3C4B]/60">{item.title}</p>
                  <h4 className="text-sm sm:text-base font-bold text-[#2C3C4B]">{item.prompt}</h4>

                  {(item.type === 'mcq' || item.type === 'true-false') && item.options && (
                    <div className="space-y-2">
                      {item.options.map((opt) => (
                        <button
                          key={opt}
                          type="button"
                          disabled={done}
                          onClick={() => setAnswers((p) => ({ ...p, [item.id]: opt }))}
                          className={`w-full text-right px-3.5 py-2.5 rounded-xl border text-xs sm:text-sm font-semibold transition-colors ${
                            answers[item.id] === opt
                              ? 'bg-[#2C3C4B] text-white border-[#2C3C4B]'
                              : 'bg-white text-[#2C3C4B] border-[#2C3C4B]/15'
                          }`}
                        >
                          {opt}
                        </button>
                      ))}
                    </div>
                  )}

                  {(item.type === 'fill-blank' || item.type === 'short-answer') && (
                    <input
                      type="text"
                      disabled={done}
                      value={answers[item.id] ?? ''}
                      onChange={(e) => setAnswers((p) => ({ ...p, [item.id]: e.target.value }))}
                      placeholder="اكتب إجابتك هنا..."
                      className="w-full px-3.5 py-2.5 rounded-xl border border-[#2C3C4B]/20 bg-white text-sm"
                    />
                  )}

                  {item.type === 'matching' && item.pairs && (
                    <div className="space-y-2">
                      {item.pairs.map((pair) => (
                        <div
                          key={pair.left}
                          className="flex items-center justify-between gap-2 bg-white p-2.5 rounded-xl border border-[#2C3C4B]/10"
                        >
                          <span className="text-xs font-bold" dir="ltr">
                            {pair.left}
                          </span>
                          <select
                            disabled={done}
                            value={matchingState[item.id]?.[pair.left] ?? ''}
                            onChange={(e) =>
                              setMatchingState((prev) => ({
                                ...prev,
                                [item.id]: {
                                  ...(prev[item.id] ?? {}),
                                  [pair.left]: e.target.value,
                                },
                              }))
                            }
                            className="px-2.5 py-1.5 rounded-lg border border-[#2C3C4B]/20 text-xs font-semibold"
                          >
                            <option value="">اختر الحل</option>
                            {item.pairs?.map((op) => (
                              <option key={op.right} value={op.right}>
                                {op.right}
                              </option>
                            ))}
                          </select>
                        </div>
                      ))}
                    </div>
                  )}

                  {item.type === 'ordering' && item.orderItems && (
                    <div className="space-y-2">
                      {currentOrder.map((stepText, idx) => (
                        <div
                          key={stepText}
                          className="flex items-center justify-between gap-2 bg-white p-2.5 rounded-xl border border-[#2C3C4B]/10 text-xs font-semibold"
                        >
                          <span>
                            {idx + 1}. {stepText}
                          </span>
                          {!done && (
                            <div className="flex gap-1 shrink-0">
                              <button
                                type="button"
                                onClick={() =>
                                  moveOrderItem(item.id, item.orderItems!, idx, -1)
                                }
                                className="px-2 py-1 rounded bg-[#F7EBD5] text-[11px] font-bold"
                              >
                                للأعلى
                              </button>
                              <button
                                type="button"
                                onClick={() =>
                                  moveOrderItem(item.id, item.orderItems!, idx, 1)
                                }
                                className="px-2 py-1 rounded bg-[#F7EBD5] text-[11px] font-bold"
                              >
                                للأسفل
                              </button>
                            </div>
                          )}
                        </div>
                      ))}
                    </div>
                  )}
                </div>

                {!done ? (
                  <button
                    type="button"
                    onClick={() => handleCheck(item)}
                    className="w-full py-2.5 rounded-xl bg-[#2C3C4B] text-white text-xs sm:text-sm font-bold"
                  >
                    تحقق من الإجابة
                  </button>
                ) : (
                  <div
                    className={`rounded-xl p-3 border text-xs space-y-1 ${
                      ok
                        ? 'bg-emerald-50 border-emerald-200 text-emerald-900'
                        : 'bg-amber-50 border-amber-200 text-amber-950'
                    }`}
                  >
                    <div className="flex items-center gap-1.5 font-bold">
                      {ok ? (
                        <>
                          <CheckCircle2 className="w-4 h-4" />
                          <span>أحسنت! (+١٠ نقاط)</span>
                        </>
                      ) : (
                        <>
                          <XCircle className="w-4 h-4" />
                          <span>الإجابة الصحيحة: {item.correctAnswer ?? 'راجع الترتيب'}</span>
                        </>
                      )}
                    </div>
                    <p>{item.explanation}</p>
                  </div>
                )}
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
