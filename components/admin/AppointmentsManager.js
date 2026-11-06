"use client";

import { useEffect, useMemo, useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import {
  CalendarClock,
  CheckCheck,
  CheckCircle2,
  ChevronLeft,
  ChevronRight,
  Download,
  Loader2,
  Phone,
  Printer,
  Search,
  StickyNote,
  UserX,
  X,
  XCircle,
} from "lucide-react";
import { toast } from "sonner";
import { StatusBadge } from "@/components/ui/Badges";
import {
  APPOINTMENT_STATUS,
  APPOINTMENT_STATUS_KEYS,
  SOURCE_LABELS,
} from "@/lib/constants";
import {
  formatJalaliDate,
  formatJalaliDateTime,
  formatJalaliTime,
  todayISO,
} from "@/lib/jalali";
import { formatClock, formatPhoneFa, toFaDigits } from "@/lib/digits";
import JalaliDateInput from "./JalaliDateInput";
import JalaliCalendar from "@/components/booking/JalaliCalendar";

const PAGE_SIZE = 12;

export default function AppointmentsManager({
  appointments = [],
  services = [],
  doctors = [],
  canManage = false,
  actions,
}) {
  const router = useRouter();
  const [query, setQuery] = useState("");
  const [status, setStatus] = useState("");
  const [serviceId, setServiceId] = useState("");
  const [doctorId, setDoctorId] = useState("");
  const [fromDate, setFromDate] = useState("");
  const [toDate, setToDate] = useState("");
  const [dayFilter, setDayFilter] = useState("all");
  const [page, setPage] = useState(0);
  const [selected, setSelected] = useState(null);
  const [note, setNote] = useState("");
  const [rescheduleOpen, setRescheduleOpen] = useState(false);
  const [rescheduleDate, setRescheduleDate] = useState("");
  const [slots, setSlots] = useState([]);
  const [slotsState, setSlotsState] = useState("idle");
  const [pending, startTransition] = useTransition();

  const today = todayISO();

  useEffect(() => {
    setPage(0);
  }, [query, status, serviceId, doctorId, fromDate, toDate, dayFilter]);

  const filtered = useMemo(() => {
    const text = query.trim().toLowerCase();
    return appointments.filter((appointment) => {
      if (status && appointment.status !== status) return false;
      if (serviceId && appointment.service_id !== serviceId) return false;
      if (doctorId && (appointment.doctor_id || "") !== doctorId) return false;
      if (fromDate && (appointment.dateISO || "") < fromDate) return false;
      if (toDate && (appointment.dateISO || "") > toDate) return false;
      if (dayFilter === "today" && appointment.dateISO !== today) return false;
      if (dayFilter === "upcoming" && (appointment.dateISO || "") < today)
        return false;
      if (dayFilter === "pending" && appointment.status !== "pending")
        return false;
      if (!text) return true;
      return [
        appointment.tracking_code,
        appointment.patient_name,
        appointment.phone,
        appointment.service_title,
        appointment.doctor_name,
      ]
        .filter(Boolean)
        .some((value) => String(value).toLowerCase().includes(text));
    });
  }, [
    appointments,
    query,
    status,
    serviceId,
    doctorId,
    fromDate,
    toDate,
    dayFilter,
    today,
  ]);

  const pageCount = Math.max(1, Math.ceil(filtered.length / PAGE_SIZE));
  const visible = filtered.slice(
    page * PAGE_SIZE,
    page * PAGE_SIZE + PAGE_SIZE,
  );

  const openDetails = (appointment) => {
    setSelected(appointment);
    setNote(appointment.staff_note || "");
    setRescheduleOpen(false);
    setRescheduleDate(appointment.dateISO || "");
    setSlots([]);
    setSlotsState("idle");
  };

  useEffect(() => {
    if (!rescheduleOpen || !selected || !rescheduleDate) return undefined;
    let active = true;
    setSlotsState("loading");
    const params = new URLSearchParams({
      service_id: selected.service_id,
      date: rescheduleDate,
    });
    if (selected.doctor_id) params.set("doctor_id", selected.doctor_id);
    fetch(`/api/appointments/slots?${params}`)
      .then((response) => response.json())
      .then((data) => {
        if (!active) return;
        setSlots(data.slots || []);
        setSlotsState(data.ok ? "ready" : "error");
      })
      .catch(() => {
        if (!active) return;
        setSlots([]);
        setSlotsState("error");
      });
    return () => {
      active = false;
    };
  }, [rescheduleOpen, selected, rescheduleDate]);

  const changeStatus = (nextStatus) => {
    if (!selected) return;
    startTransition(async () => {
      const result = await actions.updateStatus({
        id: selected.id,
        status: nextStatus,
        note,
      });
      if (!result?.ok) {
        toast.error(result?.message || "به‌روزرسانی انجام نشد.");
        return;
      }
      toast.success(result.message);
      setSelected((prev) =>
        prev
          ? { ...prev, status: nextStatus, staff_note: note || prev.staff_note }
          : prev,
      );
      router.refresh();
    });
  };

  const saveNote = () => {
    if (!selected) return;
    startTransition(async () => {
      const result = await actions.saveNote({ id: selected.id, note });
      if (!result?.ok) {
        toast.error(result?.message || "ذخیره یادداشت انجام نشد.");
        return;
      }
      toast.success(result.message);
      router.refresh();
    });
  };

  const applyReschedule = (time) => {
    if (!selected || !rescheduleDate) return;
    startTransition(async () => {
      const result = await actions.reschedule({
        id: selected.id,
        dateISO: rescheduleDate,
        time,
      });
      if (!result?.ok) {
        toast.error(result?.message || "تغییر زمان انجام نشد.");
        return;
      }
      toast.success(result.message);
      setRescheduleOpen(false);
      setSelected(null);
      router.refresh();
    });
  };

  return (
    <section>
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div>
          <h1 className="text-lg font-extrabold text-brand-950">
            مدیریت نوبت‌ها
          </h1>
          <p className="mt-1 text-xs text-slate-500">
            بررسی، تأیید، تغییر زمان و پیگیری نوبت‌های ثبت‌شده. هر تغییر در
            تاریخچه و گزارش ممیزی ثبت می‌شود.
          </p>
        </div>
        <div className="flex flex-wrap gap-2">
          <Link
            href="/admin/appointments/export"
            className="btn-outline !py-2 text-xs"
            prefetch={false}
          >
            <Download size={14} aria-hidden />
            خروجی CSV
          </Link>
        </div>
      </div>

      <div className="mt-4 grid gap-3 rounded-2xl border border-slate-200 bg-white p-3 sm:grid-cols-2 lg:grid-cols-6">
        <label className="relative lg:col-span-2">
          <span className="sr-only">جستجو</span>
          <Search
            size={15}
            className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400"
            aria-hidden
          />
          <input
            value={query}
            onChange={(event) => setQuery(event.target.value)}
            placeholder="جستجو: کد پیگیری، نام، شماره…"
            className="input !py-2 pr-9 text-xs"
          />
        </label>
        <select
          value={status}
          onChange={(event) => setStatus(event.target.value)}
          className="input !py-2 text-xs"
        >
          <option value="">همه وضعیت‌ها</option>
          {APPOINTMENT_STATUS_KEYS.map((key) => (
            <option key={key} value={key}>
              {APPOINTMENT_STATUS[key].label}
            </option>
          ))}
        </select>
        <select
          value={serviceId}
          onChange={(event) => setServiceId(event.target.value)}
          className="input !py-2 text-xs"
        >
          <option value="">همه خدمات</option>
          {services.map((service) => (
            <option key={service.id} value={service.id}>
              {service.title}
            </option>
          ))}
        </select>
        <select
          value={doctorId}
          onChange={(event) => setDoctorId(event.target.value)}
          className="input !py-2 text-xs"
        >
          <option value="">همه پزشکان</option>
          {doctors.map((doctor) => (
            <option key={doctor.id} value={doctor.id}>
              {doctor.title_prefix} {doctor.full_name}
            </option>
          ))}
        </select>
        <div className="flex gap-1 rounded-xl border border-slate-200 p-1 text-[11px]">
          {[
            { key: "all", label: "همه" },
            { key: "today", label: "امروز" },
            { key: "upcoming", label: "آینده" },
            { key: "pending", label: "در انتظار" },
          ].map((item) => (
            <button
              key={item.key}
              type="button"
              onClick={() => setDayFilter(item.key)}
              className={`flex-1 rounded-lg px-2 py-1.5 font-medium transition ${
                dayFilter === item.key
                  ? "bg-brand-800 text-white"
                  : "text-slate-500 hover:bg-slate-50"
              }`}
            >
              {item.label}
            </button>
          ))}
        </div>
        <div className="lg:col-span-3">
          <label className="label !mb-1 !text-[10px]">از تاریخ</label>
          <JalaliDateInput value={fromDate} onChange={setFromDate} clearable />
        </div>
        <div className="lg:col-span-3">
          <label className="label !mb-1 !text-[10px]">تا تاریخ</label>
          <JalaliDateInput value={toDate} onChange={setToDate} clearable />
        </div>
      </div>

      <div className="mt-4 overflow-hidden rounded-2xl border border-slate-200 bg-white">
        <div className="overflow-x-auto">
          <table className="w-full min-w-[52rem] text-right text-xs">
            <thead className="bg-slate-50 text-[11px] text-slate-500">
              <tr>
                <th className="px-4 py-3 font-medium">کد پیگیری</th>
                <th className="px-4 py-3 font-medium">مراجعه‌کننده</th>
                <th className="px-4 py-3 font-medium">خدمت / پزشک</th>
                <th className="px-4 py-3 font-medium">زمان نوبت</th>
                <th className="px-4 py-3 font-medium">وضعیت</th>
                <th className="px-4 py-3 font-medium">عملیات</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {visible.map((appointment) => (
                <tr
                  key={appointment.id}
                  className="transition hover:bg-slate-50/70"
                >
                  <td className="px-4 py-3 font-mono text-[11px] font-bold tracking-wider text-brand-900">
                    {appointment.tracking_code}
                  </td>
                  <td className="px-4 py-3">
                    <p className="font-semibold text-slate-700">
                      {appointment.patient_name}
                    </p>
                    <p className="mt-0.5 text-[11px] text-slate-400" dir="ltr">
                      {formatPhoneFa(appointment.phone)}
                    </p>
                  </td>
                  <td className="px-4 py-3">
                    <p className="text-slate-700">
                      {appointment.service_title || "—"}
                    </p>
                    <p className="mt-0.5 text-[11px] text-slate-400">
                      {appointment.doctor_name || "بدون پزشک"}
                    </p>
                  </td>
                  <td className="whitespace-nowrap px-4 py-3 text-slate-600">
                    {formatJalaliDate(appointment.slot_start, {
                      withWeekday: true,
                    })}
                    <span className="mr-1 text-[11px] text-slate-400">
                      — {formatJalaliTime(appointment.slot_start)}
                    </span>
                  </td>
                  <td className="px-4 py-3">
                    <StatusBadge status={appointment.status} />
                  </td>
                  <td className="whitespace-nowrap px-4 py-3">
                    <button
                      type="button"
                      onClick={() => openDetails(appointment)}
                      className="inline-flex items-center gap-1 rounded-lg border border-slate-200 px-2.5 py-1.5 text-[11px] font-medium text-slate-600 transition hover:border-brand-300 hover:text-brand-800"
                    >
                      جزئیات
                    </button>
                  </td>
                </tr>
              ))}
              {visible.length === 0 && (
                <tr>
                  <td
                    colSpan={6}
                    className="px-4 py-12 text-center text-slate-400"
                  >
                    نوبتی با این فیلترها یافت نشد.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>

        <div className="flex flex-wrap items-center justify-between gap-2 border-t border-slate-100 px-4 py-3 text-[11px] text-slate-500">
          <span>
            {toFaDigits(filtered.length)} نوبت — صفحه {toFaDigits(page + 1)} از{" "}
            {toFaDigits(pageCount)}
          </span>
          <div className="flex items-center gap-1">
            <button
              type="button"
              onClick={() => setPage((prev) => Math.max(0, prev - 1))}
              disabled={page === 0}
              className="inline-flex h-8 items-center gap-1 rounded-lg border border-slate-200 px-2 disabled:opacity-40"
            >
              <ChevronRight size={14} /> قبلی
            </button>
            <button
              type="button"
              onClick={() =>
                setPage((prev) => Math.min(pageCount - 1, prev + 1))
              }
              disabled={page >= pageCount - 1}
              className="inline-flex h-8 items-center gap-1 rounded-lg border border-slate-200 px-2 disabled:opacity-40"
            >
              بعدی <ChevronLeft size={14} />
            </button>
          </div>
        </div>
      </div>

      {selected && (
        <div className="fixed inset-0 z-50 flex items-start justify-center overflow-y-auto bg-slate-900/50 p-4">
          <div className="my-4 w-full max-w-3xl rounded-3xl bg-white shadow-lift">
            <div className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-100 px-5 py-4">
              <div>
                <p className="text-[10px] text-slate-400">کد پیگیری</p>
                <p className="font-mono text-sm font-extrabold tracking-widest text-brand-900">
                  {selected.tracking_code}
                </p>
              </div>
              <div className="flex items-center gap-2">
                <StatusBadge status={selected.status} />
                <button
                  type="button"
                  onClick={() => setSelected(null)}
                  className="inline-flex h-8 w-8 items-center justify-center rounded-lg text-slate-400 hover:bg-slate-100"
                  aria-label="بستن"
                >
                  <X size={18} />
                </button>
              </div>
            </div>

            <div className="max-h-[75vh] space-y-5 overflow-y-auto px-5 py-4">
              <dl className="grid gap-4 sm:grid-cols-2">
                <div>
                  <dt className="text-[10px] text-slate-400">مراجعه‌کننده</dt>
                  <dd className="mt-0.5 text-xs font-semibold text-brand-900">
                    {selected.patient_name}
                  </dd>
                </div>
                <div>
                  <dt className="text-[10px] text-slate-400">شماره تماس</dt>
                  <dd
                    className="mt-0.5 flex items-center gap-2 text-xs font-semibold text-brand-900"
                    dir="ltr"
                  >
                    <a
                      href={`tel:${selected.phone}`}
                      className="inline-flex items-center gap-1 text-brand-700 underline"
                    >
                      <Phone size={12} aria-hidden />
                      {formatPhoneFa(selected.phone)}
                    </a>
                  </dd>
                </div>
                <div>
                  <dt className="text-[10px] text-slate-400">خدمت</dt>
                  <dd className="mt-0.5 text-xs text-slate-700">
                    {selected.service_title || "—"}
                  </dd>
                </div>
                <div>
                  <dt className="text-[10px] text-slate-400">پزشک</dt>
                  <dd className="mt-0.5 text-xs text-slate-700">
                    {selected.doctor_name || "بدون پزشک"}
                  </dd>
                </div>
                <div>
                  <dt className="text-[10px] text-slate-400">زمان نوبت</dt>
                  <dd className="mt-0.5 text-xs font-semibold text-brand-900">
                    {formatJalaliDateTime(selected.slot_start)}
                  </dd>
                </div>
                <div>
                  <dt className="text-[10px] text-slate-400">منبع ثبت</dt>
                  <dd className="mt-0.5 text-xs text-slate-700">
                    {SOURCE_LABELS[selected.source] || selected.source}
                  </dd>
                </div>
                {selected.national_id && (
                  <div>
                    <dt className="text-[10px] text-slate-400">کد ملی</dt>
                    <dd className="mt-0.5 text-xs text-slate-700" dir="ltr">
                      {toFaDigits(selected.national_id)}
                    </dd>
                  </div>
                )}
                <div className="sm:col-span-2">
                  <dt className="text-[10px] text-slate-400">
                    توضیحات مراجعه‌کننده
                  </dt>
                  <dd className="mt-0.5 whitespace-pre-line text-xs leading-6 text-slate-600">
                    {selected.notes || "—"}
                  </dd>
                </div>
                {selected.created_at && (
                  <div>
                    <dt className="text-[10px] text-slate-400">تاریخ ثبت</dt>
                    <dd className="mt-0.5 text-xs text-slate-600">
                      {formatJalaliDate(selected.created_at)}
                    </dd>
                  </div>
                )}
              </dl>

              {canManage && (
                <>
                  <div className="rounded-2xl border border-slate-200 p-4">
                    <h3 className="text-xs font-bold text-slate-700">
                      تغییر وضعیت
                    </h3>
                    <div className="mt-3 flex flex-wrap gap-2">
                      <button
                        type="button"
                        onClick={() => changeStatus("confirmed")}
                        disabled={pending}
                        className="btn-teal !py-1.5 text-[11px]"
                      >
                        <CheckCircle2 size={14} aria-hidden /> تأیید نوبت
                      </button>
                      <button
                        type="button"
                        onClick={() => changeStatus("completed")}
                        disabled={pending}
                        className="btn-outline !py-1.5 text-[11px]"
                      >
                        <CheckCheck size={14} aria-hidden /> انجام شد
                      </button>
                      <button
                        type="button"
                        onClick={() => changeStatus("no_show")}
                        disabled={pending}
                        className="btn-outline !py-1.5 text-[11px]"
                      >
                        <UserX size={14} aria-hidden /> عدم مراجعه
                      </button>
                      <button
                        type="button"
                        onClick={() => changeStatus("cancelled")}
                        disabled={pending}
                        className="inline-flex items-center gap-1 rounded-xl border border-rose-200 bg-rose-50 px-3 py-1.5 text-[11px] font-semibold text-rose-700"
                      >
                        <XCircle size={14} aria-hidden /> لغو نوبت
                      </button>
                      <button
                        type="button"
                        onClick={() => changeStatus("pending")}
                        disabled={pending}
                        className="btn-ghost !py-1.5 text-[11px]"
                      >
                        بازگشت به «در انتظار تأیید»
                      </button>
                    </div>
                  </div>

                  <div className="rounded-2xl border border-slate-200 p-4">
                    <h3 className="inline-flex items-center gap-1.5 text-xs font-bold text-slate-700">
                      <StickyNote size={14} aria-hidden /> یادداشت داخلی
                    </h3>
                    <textarea
                      rows={2}
                      value={note}
                      onChange={(event) => setNote(event.target.value)}
                      maxLength={500}
                      placeholder="این یادداشت فقط برای کارکنان نمایش داده می‌شود."
                      className="textarea mt-2 text-xs"
                    />
                    <button
                      type="button"
                      onClick={saveNote}
                      disabled={pending}
                      className="btn-outline mt-2 !py-1.5 text-[11px]"
                    >
                      {pending && (
                        <Loader2
                          size={13}
                          className="animate-spin"
                          aria-hidden
                        />
                      )}
                      ذخیره یادداشت
                    </button>
                  </div>

                  <div className="rounded-2xl border border-slate-200 p-4">
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <h3 className="inline-flex items-center gap-1.5 text-xs font-bold text-slate-700">
                        <CalendarClock size={14} aria-hidden /> تغییر زمان نوبت
                      </h3>
                      <button
                        type="button"
                        onClick={() => setRescheduleOpen((prev) => !prev)}
                        className="text-[11px] font-semibold text-brand-700 underline"
                      >
                        {rescheduleOpen ? "بستن" : "انتخاب زمان جدید"}
                      </button>
                    </div>

                    {rescheduleOpen && (
                      <div className="mt-3 grid gap-3 sm:grid-cols-[18rem_1fr]">
                        <JalaliCalendar
                          value={rescheduleDate}
                          onChange={setRescheduleDate}
                        />
                        <div>
                          {slotsState === "loading" && (
                            <div className="grid grid-cols-3 gap-2">
                              {Array.from({ length: 6 }).map((_, index) => (
                                <div key={index} className="skeleton h-9" />
                              ))}
                            </div>
                          )}
                          {slotsState === "error" && (
                            <p className="rounded-xl bg-rose-50 px-3 py-2 text-[11px] text-rose-700">
                              دریافت ساعت‌های آزاد انجام نشد.
                            </p>
                          )}
                          {slotsState === "ready" && slots.length === 0 && (
                            <p className="rounded-xl bg-amber-50 px-3 py-2 text-[11px] text-amber-800">
                              برای این تاریخ ساعت آزادی ثبت نشده است.
                            </p>
                          )}
                          {slotsState === "ready" && slots.length > 0 && (
                            <div className="grid grid-cols-3 gap-2">
                              {slots.map((slot) => {
                                // ساعت پرشده (نوبت‌های فعالِ دیگران) غیرفعال است؛ ساعت فعلی خود نوبت همچنان قابل انتخاب می‌ماند
                                // مقایسه زمانی (نه متنی) تا تفاوت فرمت ISO (Z / +00:00) شناسایی را خراب نکند
                                const isOwnSlot =
                                  new Date(slot.startsAt).getTime() ===
                                  new Date(selected.slot_start).getTime();
                                const isFull =
                                  slot.remaining <= 0 && !isOwnSlot;
                                return (
                                  <button
                                    key={slot.startsAt}
                                    type="button"
                                    disabled={pending || isFull}
                                    aria-disabled={pending || isFull}
                                    title={
                                      isFull
                                        ? "این ساعت رزرو شده و غیرفعال است"
                                        : isOwnSlot
                                          ? "زمان فعلی این نوبت"
                                          : undefined
                                    }
                                    onClick={() => applyReschedule(slot.time)}
                                    className={`rounded-lg border px-2 py-2 text-[11px] font-semibold transition ${
                                      isOwnSlot
                                        ? "border-brand-300 bg-brand-50 text-brand-800"
                                        : isFull
                                          ? "cursor-not-allowed border-slate-100 bg-slate-50 text-slate-300 line-through decoration-slate-300"
                                          : "border-slate-200 text-slate-700 hover:border-brand-300 hover:bg-brand-50"
                                    } disabled:opacity-40`}
                                  >
                                    {formatClock(slot.time)}
                                    {isFull && (
                                      <span className="mt-0.5 block text-[9px] font-normal no-underline">
                                        پر شده
                                      </span>
                                    )}
                                  </button>
                                );
                              })}
                            </div>
                          )}
                          <p className="mt-2 text-[10px] leading-5 text-slate-400">
                            با انتخاب ساعت، زمان نوبت تغییر می‌کند و در تاریخچه
                            ثبت می‌شود.
                          </p>
                        </div>
                      </div>
                    )}
                  </div>
                </>
              )}
            </div>

            <div className="flex flex-wrap items-center justify-between gap-2 border-t border-slate-100 px-5 py-3">
              <Link
                href={`/admin/appointments/${selected.id}/receipt`}
                target="_blank"
                className="btn-outline !py-1.5 text-[11px]"
              >
                <Printer size={14} aria-hidden /> چاپ رسید
              </Link>
              <button
                type="button"
                onClick={() => setSelected(null)}
                className="btn-ghost !py-1.5 text-[11px]"
              >
                بستن
              </button>
            </div>
          </div>
        </div>
      )}
    </section>
  );
}
