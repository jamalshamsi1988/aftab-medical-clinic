import Link from 'next/link';
import { ArrowLeft, CalendarCheck, Clock } from 'lucide-react';
import SmartImage from './SmartImage';
import { SampleBadge } from '@/components/ui/Badges';
import { activeDaysText, weeklyScheduleText } from '@/lib/schedule';
import { isDemoMode } from '@/lib/env';

export default function DoctorCard({ doctor, schedules = [], services = [] }) {
  const showSample = doctor.is_sample && isDemoMode;
  const displayName = doctor.full_name?.startsWith('دکتر')
    ? doctor.full_name
    : `${doctor.title_prefix || 'دکتر'} ${doctor.full_name}`;

  return (
    <article className="card-hover group overflow-hidden">
      <div className="relative h-52 overflow-hidden bg-brand-50">
        <SmartImage
          src={doctor.photo_url}
          alt={`تصویرسازی پروفایل ${displayName}`}
          className="h-full w-full object-cover transition duration-500 group-hover:scale-[1.03]"
        />
        <div className="absolute inset-x-0 bottom-0 h-16 bg-gradient-to-t from-brand-950/45 to-transparent" />
        <div className="absolute right-3 top-3 flex flex-col gap-1.5">
          {showSample && <SampleBadge />}
        </div>
        <span className="absolute bottom-3 right-4 rounded-full bg-white/95 px-3 py-1 text-[11px] font-semibold text-brand-800 shadow-card">
          {doctor.specialty}
        </span>
      </div>

      <div className="p-5">
        <h3 className="text-base font-extrabold text-brand-950">{displayName}</h3>
        {!showSample && doctor.bio && (
          <p className="mt-2 line-clamp-2 text-xs leading-6 text-slate-500">{doctor.bio}</p>
        )}
        <dl className="mt-4 space-y-2 text-xs text-slate-600">
          <div className="flex items-start gap-2">
            <Clock size={14} className="mt-0.5 shrink-0 text-tealish-500" aria-hidden />
            <div>
              <dt className="sr-only">روزهای حضور</dt>
              <dd>روزهای حضور: {activeDaysText(schedules, doctor.id)}</dd>
              <dd className="mt-0.5 text-[11px] text-slate-400">{weeklyScheduleText(schedules, doctor.id)}</dd>
            </div>
          </div>
        </dl>

        {services.length > 0 && (
          <div className="mt-3 flex flex-wrap gap-1.5">
            {services.slice(0, 3).map((service) => (
              <span key={service.id} className="chip">
                {service.title}
              </span>
            ))}
          </div>
        )}

        <div className="mt-5 flex items-center gap-2">
          <Link href={`/doctors/${doctor.slug}`} className="btn-outline flex-1 !py-2 text-xs">
            مشاهده پروفایل
            <ArrowLeft size={14} aria-hidden />
          </Link>
          <Link
            href={`/appointment?doctor=${doctor.id}`}
            className="btn-primary flex-1 !py-2 text-xs"
          >
            <CalendarCheck size={14} aria-hidden />
            دریافت نوبت
          </Link>
        </div>
      </div>
    </article>
  );
}
