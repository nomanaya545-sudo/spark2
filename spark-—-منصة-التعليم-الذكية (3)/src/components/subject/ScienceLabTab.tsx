import { useState } from 'react';
import type { CurriculumSubject } from '@/src/types/spark';
import { Atom, FlaskConical, Microscope } from 'lucide-react';

interface ScienceLabTabProps {
  subject: CurriculumSubject;
}

export function ScienceLabTab({ subject }: ScienceLabTabProps) {
  const [imgFailed, setImgFailed] = useState(false);

  const labTitle = subject.labTitle ?? 'المختبر العلمي';
  const labConfig =
    subject.id === 'physics'
      ? {
          image: '/src/assets/images/lab_physics_preview_1795687141705.jpg',
          icon: Atom,
          experiments: [
            'تحليل الضوء عبر المنشور',
            'الدوائر الكهربائية على التوالي والتوازي',
            'حركة البندول وقوانين نيوتن',
          ],
        }
      : subject.id === 'chemistry'
      ? {
          image: '/src/assets/images/lab_chemistry_preview_1795687142757.jpg',
          icon: FlaskConical,
          experiments: [
            'تفاعلات الأحماض والقواعد',
            'موازنة المعادلات الكيميائية عملياً',
            'نماذج الروابط الجزيئية',
          ],
        }
      : {
          image: '/src/assets/images/lab_biology_preview_1795687142821.jpg',
          icon: Microscope,
          experiments: [
            'استكشاف مجسم الخلية ثلاثي الأبعاد',
            'مراحل البناء الضوئي',
            'فحص العضيات الخلوية',
          ],
        };

  const IconComp = labConfig.icon;

  return (
    <div className="rounded-3xl bg-white border border-[#2C3C4B]/10 overflow-hidden grid grid-cols-1 lg:grid-cols-12 items-stretch">
      <div className="lg:col-span-6 bg-[#F7EBD5]/55 flex items-center justify-center min-h-[280px] border-b lg:border-b-0 lg:border-l border-[#2C3C4B]/10">
        {!imgFailed ? (
          <img
            src={labConfig.image}
            alt={labTitle}
            referrerPolicy="no-referrer"
            onError={() => setImgFailed(true)}
            className="w-full h-full object-cover"
          />
        ) : (
          <div className="p-8 flex flex-col items-center gap-3 text-[#2C3C4B]/70">
            <IconComp className="w-12 h-12" />
            <span className="text-sm font-bold">{labTitle}</span>
          </div>
        )}
      </div>

      <div className="lg:col-span-6 p-6 sm:p-8 flex flex-col justify-center space-y-4">
        <p className="text-xs font-bold text-[#2C3C4B]/65">قيد التطوير · قريبًا</p>
        <h3 className="text-2xl font-extrabold text-[#2C3C4B]">{labTitle}</h3>
        <p className="text-sm text-[#2C3C4B]/80 leading-relaxed">
          بيئة محاكاة علمية آمنة مدمجة داخل مادة {subject.name} لتجربة المفاهيم العملية دون أدوات
          حقيقية. سيتم تفعيل التجارب التفاعلية في المرحلة القادمة.
        </p>

        <div className="space-y-2 pt-2">
          <p className="text-xs font-bold text-[#2C3C4B]">التجارب المخطط إطلاقها:</p>
          <ul className="space-y-1.5 text-sm text-[#2C3C4B]/80 list-disc pr-5">
            {labConfig.experiments.map((exp) => (
              <li key={exp}>{exp}</li>
            ))}
          </ul>
        </div>
      </div>
    </div>
  );
}
