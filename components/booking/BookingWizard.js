"use client";

import { useEffect, useMemo, useState } from "react";
import { useRouter } from "next/navigation";
import {
  ArrowLeft,
  ArrowRight,
  CalendarCheck,
  Check,
  CircleHelp,
  ClipboardList,
  Clock,
  Loader2,
  Stethoscope,
  UserRound,
} from "lucide-react";
import { toast } from "sonner";
import JalaliCalendar from "./JalaliCalendar";
import { appointmentInputSchema, fieldErrors } from "@/lib/validation";
import { toEnDigits, formatClock } from "@/lib/digits";
import { formatJalaliDate } from "@/lib/jalali";
import { formatPrice } from "@/lib/digits";

const STEP_LABELS = [
  "انتخاب خدمت",
  "انتخاب پزشک",
  "انتخاب تاریخ",
  "انتخاب ساعت",
  "اطلاعات مراجعه‌کننده",
];

export default function BookingWizard({
  services = [],
  doctors = [],
  doctorServices = [],
  closedWeekdays = [],
  closedDates = [],
  maxDaysAhead = 45,
  initialServiceId = "",
  initialDoctorId = "",
}) {
  const router = useRouter();
  const [step, setStep] = useState(0);
  const [serviceId, setServiceId] = useState(initialServiceId);
  const [doctorId, setDoctorId] = useState(initialDoctorId || null);
  const [dateISO, setDateISO] = useState("");
  const [slot, setSlot] = useState(null);
  const [slots, setSlots] = useState([]);
  const [slotsState, setSlotsState] = useState("idle");
  const [slotsMessage, setSlotsMessage] = useState("");
  const [form, setForm] = useState({
    patient_name: "",
    phone: "",
    national_id: "",
    notes: "",
  });
  const [errors, setErrors] = useState({});
  const [submitting, setSubmitting] = useState(false);
  const [stepError, setStepError] = useState("");

  const service = useMemo(
    () => services.find((item) => item.id === serviceId) || null,
    [services, serviceId],
  );

  const eligibleDoctors = useMemo(() => {
    if (!service) return [];
    const ids = new Set(
      doctorServices
        .filter((row) => row.service_id === service.id)
        .map((row) => row.doctor_id),
    );
    return doctors.filter((doctor) => ids.has(doctor.id));
  }, [service, doctorServices, doctors]);

  const selectedDoctor = useMemo(
    () => doctors.find((item) => item.id === doctorId) || null,
    [doctors, doctorId],
  );

  useEffect(() => {
    if (service && !service.requires_doctor) setDoctorId(null);
  }, [service]);

  useEffect(() => {
    if (step !== 3 || !serviceId || !dateISO) return undefined;
    let active = true;
    setSlotsState("loading");
    setSlotsMessage("");
    const params = new URLSearchParams({
      service_id: serviceId,
      date: dateISO,
    });
    if (doctorId) params.set("doctor_id", doctorId);

    fetch(`/api/appointments/slots?${params.toString()}`)
      .then((response) => response.json())
      .then((data) => {
        if (!active) return;
        if (!data.ok) {
          setSlots([]);
          setSlotsState("error");
          setSlotsMessage(data.message || "دریافت ساعت‌های آزاد انجام نشد.");
          return;
        }
        setSlots(data.slots || []);
        setSlotsState((data.slots || []).length ? "ready" : "empty");
        setSlotsMessage(data.reason || "");
      })
      .catch(() => {
        if (!active) return;
        setSlots([]);
        setSlotsState("error");
        setSlotsMessage("ارتباط با سرور برقرار نشد.");
      });

    return () => {
      active = false;
    };
  }, [step, serviceId, doctorId, dateISO]);

  const goNext = () => {
    setStepError("");
    if (step === 0) {
      if (!serviceId) return setStepError("برای ادامه، یک خدمت انتخاب کنید.");
      return setStep(1);
    }
    if (step === 1) {
      if (service?.requires_doctor && !doctorId) {
        return setStepError("برای این خدمت باید پزشک را انتخاب کنید.");
      }
      return setStep(2);
    }
    if (step === 2) {
      if (!dateISO)
        return setStepError("تاریخ مورد نظر را از تقویم انتخاب کنید.");
      return setStep(3);
    }
    if (step === 3) {
      if (!slot) return setStepError("یکی از ساعت‌های آزاد را انتخاب کنید.");
      return setStep(4);
    }
    return undefined;
  };

  const goBack = () => {
    setStepError("");
    setStep((value) => Math.max(0, value - 1));
  };

  const submit = async () => {
    setErrors({});
    setStepError("");
    const payload = {
      service_id: serviceId,
      doctor_id: doctorId || null,
      slot_start: slot?.startsAt || "",
      patient_name: form.patient_name,
      phone: toEnDigits(form.phone),
      national_id: toEnDigits(form.national_id),
      notes: form.notes,
    };
    const parsed = appointmentInputSchema.safeParse(payload);
    if (!parsed.success) {
      setErrors(fieldErrors(parsed.error));
      toast.error("اطلاعات واردشده را بررسی کنید.");
      return;
    }

    setSubmitting(true);
    try {
      const response = await fetch("/api/appointments", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(parsed.data),
      });
      const data = await response.json();
      if (!response.ok || !data.ok) {
        toast.error(data.message || "ثبت نوبت انجام نشد.");
        if (data.errors) setErrors(data.errors);
        if (data.code === "SLOT_FULL" || data.code === "INVALID_SLOT") {
          setSlot(null);
          setStep(3);
        }
        return;
      }

      const receipt = {
        tracking_code: data.appointment.tracking_code,
        slot_start: data.appointment.slot_start,
        slot_end: data.appointment.slot_end,
        service_title: service?.title || "",
        doctor_name: selectedDoctor
          ? `${selectedDoctor.title_prefix || "دکتر"} ${selectedDoctor.full_name}`
          : "",
        patient_name: parsed.data.patient_name,
        phone: parsed.data.phone,
        notes: parsed.data.notes,
        price: service?.price || 0,
      };
      try {
        sessionStorage.setItem("hamvatan:lastReceipt", JSON.stringify(receipt));
      } catch {
        // ذخیره‌سازی مرورگر در دسترس نیست؛ صفحه پیگیری همچنان کار می‌کند.
      }
      router.push("/appointment/success");
    } catch {
      toast.error("ارتباط با سرور برقرار نشد. لطفاً دوباره تلاش کنید.");
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="grid gap-6 lg:grid-cols-[1fr_20rem]">
      <div className="card overflow-hidden">
        <ol className="flex flex-wrap items-center gap-2 border-b border-slate-100 bg-slate-50/60 px-4 py-3 sm:px-6">
          {STEP_LABELS.map((label, index) => {
            const isDone = index < step;
            const isCurrent = index === step;
            return (
              <li key={label} className="flex items-center gap-2">
                <span
                  className={`inline-flex h-6 w-6 items-center justify-center rounded-full text-[11px] font-bold ${
                    isDone
                      ? "bg-tealish-600 text-white"
                      : isCurrent
                        ? "bg-brand-800 text-white"
                        : "bg-white text-slate-400 ring-1 ring-slate-200"
                  }`}
                >
                  {isDone ? <Check size={13} /> : index + 1}
                </span>
                <span
                  className={`text-[11px] ${isCurrent ? "font-bold text-brand-900" : "text-slate-500"}`}
                >
                  {label}
                </span>
                {index < STEP_LABELS.length - 1 && (
                  <span className="mx-1 hidden h-px w-4 bg-slate-200 sm:block" />
                )}
              </li>
            );
          })}
        </ol>

        <div className="p-5 sm:p-6">
          {stepError && (
            <p className="mb-4 rounded-xl border border-amber-200 bg-amber-50 px-4 py-3 text-xs font-medium text-amber-800">
              {stepError}
            </p>
          )}

          {step === 0 && (
            <div>
              <h2 className="text-base font-extrabold text-brand-950">
                کدام خدمت را نیاز دارید؟
              </h2>
              <p className="mt-1 text-xs text-slate-500">
                فقط خدمات فعال و منتشرشده نمایش داده می‌شوند.
              </p>
              <div className="mt-4 grid gap-3 sm:grid-cols-2">
                {services.map((item) => (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => {
                      setServiceId(item.id);
                      setDoctorId(null);
                      setDateISO("");
                      setSlot(null);
                    }}
                    className={`rounded-2xl border p-4 text-start transition ${
                      serviceId === item.id
                        ? "border-brand-500 bg-brand-50/70 ring-2 ring-brand-100"
                        : "border-slate-200 hover:border-brand-300 hover:bg-slate-50"
                    }`}
                  >
                    <div className="flex items-start justify-between gap-2">
                      <span className="text-sm font-bold text-brand-950">
                        {item.title}
                      </span>
                      {serviceId === item.id && (
                        <Check size={16} className="text-brand-700" />
                      )}
                    </div>
                    <p className="mt-1.5 line-clamp-2 text-[11px] leading-5 text-slate-500">
                      {item.short_description}
                    </p>
                    <div className="mt-3 flex flex-wrap items-center gap-2 text-[10px] text-slate-400">
                      <span className="inline-flex items-center gap-1">
                        <Clock size={12} /> {item.duration_minutes} دقیقه
                      </span>
                      <span>•</span>
                      <span>{formatPrice(item.price)}</span>
                    </div>
                  </button>
                ))}
              </div>
              {services.length === 0 && (
                <p className="rounded-xl bg-amber-50 px-4 py-3 text-xs text-amber-800">
                  در حال حاضر خدمتی برای نوبت‌دهی منتشر نشده است. لطفاً تلفنی
                  هماهنگ کنید.
                </p>
              )}
            </div>
          )}

          {step === 1 && (
            <div>
              <h2 className="text-base font-extrabold text-brand-950">
                پزشک مورد نظر را انتخاب کنید
              </h2>
              <p className="mt-1 text-xs text-slate-500">
                {service?.requires_doctor
                  ? "برای این خدمت، انتخاب پزشک الزامی است."
                  : "برای این خدمت می‌توانید بدون انتخاب پزشک نوبت بگیرید."}
              </p>
              <div className="mt-4 grid gap-3 sm:grid-cols-2">
                {!service?.requires_doctor && (
                  <button
                    type="button"
                    onClick={() => setDoctorId(null)}
                    className={`rounded-2xl border p-4 text-start transition ${
                      !doctorId
                        ? "border-brand-500 bg-brand-50/70 ring-2 ring-brand-100"
                        : "border-slate-200 hover:border-brand-300"
                    }`}
                  >
                    <div className="flex items-center justify-between">
                      <span className="text-sm font-bold text-brand-950">
                        بدون پزشک مشخص
                      </span>
                      {!doctorId && (
                        <Check size={16} className="text-brand-700" />
                      )}
                    </div>
                    <p className="mt-1.5 text-[11px] leading-5 text-slate-500">
                      پذیرش، در زمان مراجعه پزشک مناسب را هماهنگ می‌کند.
                    </p>
                  </button>
                )}
                {eligibleDoctors.map((doctor) => (
                  <button
                    key={doctor.id}
                    type="button"
                    onClick={() => setDoctorId(doctor.id)}
                    className={`rounded-2xl border p-4 text-start transition ${
                      doctorId === doctor.id
                        ? "border-brand-500 bg-brand-50/70 ring-2 ring-brand-100"
                        : "border-slate-200 hover:border-brand-300"
                    }`}
                  >
                    <div className="flex items-center justify-between">
                      <span className="text-sm font-bold text-brand-950">
                        {doctor.title_prefix || "دکتر"} {doctor.full_name}
                      </span>
                      {doctorId === doctor.id && (
                        <Check size={16} className="text-brand-700" />
                      )}
                    </div>
                    <p className="mt-1.5 text-[11px] text-slate-500">
                      {doctor.specialty}
                    </p>
                    {doctor.is_sample && (
                      <span className="mt-2 inline-block rounded-full bg-amber-50 px-2 py-0.5 text-[10px] font-bold text-amber-800">
                        اطلاعات نمونه - غیرواقعی
                      </span>
                    )}
                  </button>
                ))}
              </div>
              {service?.requires_doctor && eligibleDoctors.length === 0 && (
                <div className="mt-4 rounded-xl bg-amber-50 px-4 py-3 text-xs leading-6 text-amber-800">
                  برای این خدمت پزشکی برای نوبت‌دهی ثبت نشده است. لطفاً با پذیرش
                  تماس بگیرید.
                </div>
              )}
            </div>
          )}

          {step === 2 && (
            <div>
              <h2 className="text-base font-extrabold text-brand-950">
                تاریخ مراجعه را انتخاب کنید
              </h2>
              <p className="mt-1 text-xs text-slate-500">
                تاریخ‌ها شمسی هستند. روزهای تعطیل و خارج از بازه مجاز قابل
                انتخاب نیستند.
              </p>
              <div className="mt-4 max-w-md">
                <JalaliCalendar
                  value={dateISO}
                  onChange={(value) => {
                    setDateISO(value);
                    setSlot(null);
                  }}
                  closedWeekdays={closedWeekdays}
                  closedDates={closedDates}
                  maxDaysAhead={maxDaysAhead}
                />
              </div>
            </div>
          )}

          {step === 3 && (
            <div>
              <h2 className="text-base font-extrabold text-brand-950">
                ساعت نوبت را انتخاب کنید
              </h2>
              <p className="mt-1 text-xs text-slate-500">
                {dateISO
                  ? `تاریخ انتخابی: ${formatJalaliDate(dateISO, { withWeekday: true })}`
                  : ""}
              </p>
              {slotsState === "loading" && (
                <div className="mt-4 grid grid-cols-3 gap-2 sm:grid-cols-4">
                  {Array.from({ length: 8 }).map((_, index) => (
                    <div key={index} className="skeleton h-11" />
                  ))}
                </div>
              )}
              {slotsState === "error" && (
                <p className="mt-4 rounded-xl border border-rose-200 bg-rose-50 px-4 py-3 text-xs text-rose-700">
                  {slotsMessage || "دریافت ساعت‌های آزاد انجام نشد."}
                </p>
              )}
              {(slotsState === "empty" ||
                (slotsState === "ready" && slots.length === 0)) && (
                <div className="mt-4 rounded-xl border border-amber-200 bg-amber-50 px-4 py-4 text-xs leading-6 text-amber-800">
                  <p className="font-bold">
                    برای این تاریخ ساعت آزاد ثبت نشده است.
                  </p>
                  {slotsMessage && <p className="mt-1">{slotsMessage}</p>}
                  <button
                    type="button"
                    onClick={() => setStep(2)}
                    className="mt-2 font-bold underline"
                  >
                    انتخاب تاریخ دیگر
                  </button>
                </div>
              )}{" "}
              {slotsState === "ready" && slots.length > 0 && (
                <div className="mt-4 grid grid-cols-3 gap-2 sm:grid-cols-4">
                  {slots.map((item) => {
                    // ظرفیت صفر یعنی نوبت(های) فعال (در انتظار تأیید/تأییدشده) این ساعت را پر کرده‌اند
                    const isFull = item.remaining <= 0;
                    const isSelected = slot?.startsAt === item.startsAt;
                    return (
                      <button
                        key={item.startsAt}
                        type="button"
                        onClick={() => setSlot(item)}
                        disabled={isFull}
                        aria-disabled={isFull}
                        aria-label={
                          isFull
                            ? "این ساعت از قبل رزرو شده و غیرفعال است"
                            : undefined
                        }
                        className={`rounded-xl border px-2 py-3 text-xs font-semibold transition ${
                          isSelected
                            ? "border-brand-600 bg-brand-800 text-white shadow-soft"
                            : isFull
                              ? "cursor-not-allowed border-slate-100 bg-slate-100/60 text-slate-400 line-through decoration-slate-300"
                              : "border-slate-200 text-slate-700 hover:border-brand-300 hover:bg-brand-50"
                        }`}
                      >
                        {formatClock(item.time)}
                        {isFull && (
                          <span className="mt-1 block text-[9px] font-normal no-underline text-rose-600">
                            از قبل رزرو شده
                          </span>
                        )}
                        {!isFull && item.remaining === 1 && !isSelected && (
                          <span className="mt-1 block text-[9px] font-normal opacity-70">
                            آخرین ظرفیت
                          </span>
                        )}
                      </button>
                    );
                  })}
                </div>
              )}
            </div>
          )}

          {step === 4 && (
            <div>
              <h2 className="text-base font-extrabold text-brand-950">
                اطلاعات خود را وارد کنید
              </h2>
              <p className="mt-1 text-xs text-slate-500">
                اطلاعات حساس پزشکی در این فرم پرسیده نمی‌شود. فقط اطلاعات
                هماهنگی لازم است.
              </p>

              <div className="mt-4 grid gap-4 sm:grid-cols-2">
                <div className="sm:col-span-2">
                  <label htmlFor="patient_name" className="label">
                    نام و نام خانوادگی <span className="text-rose-500">*</span>
                  </label>
                  <input
                    id="patient_name"
                    className="input"
                    value={form.patient_name}
                    onChange={(event) =>
                      setForm({ ...form, patient_name: event.target.value })
                    }
                    placeholder="مثال: مریم احمدی"
                    autoComplete="name"
                    aria-invalid={Boolean(errors.patient_name)}
                  />
                  {errors.patient_name && (
                    <p className="error-text">{errors.patient_name}</p>
                  )}
                </div>

                <div>
                  <label htmlFor="phone" className="label">
                    شماره موبایل <span className="text-rose-500">*</span>
                  </label>
                  <input
                    id="phone"
                    className="input text-start"
                    value={form.phone}
                    onChange={(event) =>
                      setForm({ ...form, phone: event.target.value })
                    }
                    placeholder="09xxxxxxxxx"
                    inputMode="tel"
                    dir="ltr"
                    autoComplete="tel"
                    aria-invalid={Boolean(errors.phone)}
                  />
                  {errors.phone && <p className="error-text">{errors.phone}</p>}
                  <p className="hint">کد پیگیری به این شماره مرتبط می‌شود.</p>
                </div>

                <div>
                  <label htmlFor="national_id" className="label">
                    کد ملی <span className="text-slate-400">(اختیاری)</span>
                  </label>
                  <input
                    id="national_id"
                    className="input"
                    value={form.national_id}
                    onChange={(event) =>
                      setForm({ ...form, national_id: event.target.value })
                    }
                    placeholder="۱۰ رقم"
                    inputMode="numeric"
                    dir="ltr"
                    aria-invalid={Boolean(errors.national_id)}
                  />
                  {errors.national_id && (
                    <p className="error-text">{errors.national_id}</p>
                  )}
                </div>

                <div className="sm:col-span-2">
                  <label htmlFor="notes" className="label">
                    توضیحات <span className="text-slate-400">(اختیاری)</span>
                  </label>
                  <textarea
                    id="notes"
                    rows={3}
                    className="textarea"
                    value={form.notes}
                    onChange={(event) =>
                      setForm({ ...form, notes: event.target.value })
                    }
                    placeholder="مثال: همراه دارم / نیاز به اطلاع‌رسانی تلفنی"
                    maxLength={500}
                  />
                  {errors.notes && <p className="error-text">{errors.notes}</p>}
                </div>
              </div>

              <div className="mt-5 rounded-xl border border-brand-100 bg-brand-50/60 px-4 py-3 text-[11px] leading-6 text-brand-900">
                با ثبت درخواست، نوبت شما در وضعیت «در انتظار تأیید» قرار می‌گیرد
                و پس از بررسی پذیرش نهایی می‌شود. کد پیگیری را نگه دارید.
              </div>
            </div>
          )}

          <div className="mt-6 flex flex-wrap items-center justify-between gap-3 border-t border-slate-100 pt-5">
            <button
              type="button"
              onClick={goBack}
              disabled={step === 0 || submitting}
              className="btn-ghost"
            >
              <ArrowRight size={16} aria-hidden />
              مرحله قبل
            </button>

            {step < 4 ? (
              <button type="button" onClick={goNext} className="btn-primary">
                مرحله بعد
                <ArrowLeft size={16} aria-hidden />
              </button>
            ) : (
              <button
                type="button"
                onClick={submit}
                disabled={submitting}
                className="btn-primary"
              >
                {submitting ? (
                  <Loader2 size={16} className="animate-spin" aria-hidden />
                ) : (
                  <CalendarCheck size={16} aria-hidden />
                )}
                {submitting ? "در حال ثبت نوبت…" : "ثبت نهایی نوبت"}
              </button>
            )}
          </div>
        </div>
      </div>

      <aside className="space-y-4 lg:sticky lg:top-28 lg:self-start">
        <div className="card p-5">
          <h2 className="text-sm font-extrabold text-brand-950">
            خلاصه درخواست
          </h2>
          <dl className="mt-4 space-y-3 text-xs">
            <div className="flex items-start justify-between gap-3">
              <dt className="inline-flex items-center gap-1.5 text-slate-500">
                <ClipboardList size={14} /> خدمت
              </dt>
              <dd className="text-end font-semibold text-brand-900">
                {service?.title || "انتخاب نشده"}
              </dd>
            </div>
            <div className="flex items-start justify-between gap-3">
              <dt className="inline-flex items-center gap-1.5 text-slate-500">
                <Stethoscope size={14} /> پزشک
              </dt>
              <dd className="text-end font-semibold text-brand-900">
                {selectedDoctor
                  ? `${selectedDoctor.title_prefix || "دکتر"} ${selectedDoctor.full_name}`
                  : "بدون پزشک مشخص"}
              </dd>
            </div>
            <div className="flex items-start justify-between gap-3">
              <dt className="inline-flex items-center gap-1.5 text-slate-500">
                <CalendarCheck size={14} /> تاریخ
              </dt>
              <dd className="text-end font-semibold text-brand-900">
                {dateISO ? formatJalaliDate(dateISO) : "انتخاب نشده"}
              </dd>
            </div>
            <div className="flex items-start justify-between gap-3">
              <dt className="inline-flex items-center gap-1.5 text-slate-500">
                <Clock size={14} /> ساعت
              </dt>
              <dd className="text-end font-semibold text-brand-900">
                {slot ? formatClock(slot.time) : "انتخاب نشده"}
              </dd>
            </div>
            <div className="flex items-start justify-between gap-3">
              <dt className="inline-flex items-center gap-1.5 text-slate-500">
                <UserRound size={14} /> هزینه
              </dt>
              <dd className="text-end font-semibold text-brand-900">
                {formatPrice(service?.price)}
              </dd>
            </div>
          </dl>
        </div>

        <div className="rounded-2xl border border-slate-200 bg-slate-50 p-4 text-[11px] leading-6 text-slate-600">
          <p className="mb-1 inline-flex items-center gap-1.5 font-bold text-slate-700">
            <CircleHelp size={14} /> نکته
          </p>
          نوبت پس از ثبت، توسط پذیرش بررسی می‌شود. در صورت نیاز به تغییر زمان،
          با شما تماس گرفته می‌شود.
        </div>
      </aside>
    </div>
  );
}
