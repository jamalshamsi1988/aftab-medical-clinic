export const BOOKING_ERRORS = {
  SERVICE_NOT_FOUND: 'خدمت انتخاب‌شده یافت نشد.',
  SERVICE_UNAVAILABLE: 'این خدمت در حال حاضر فعال نیست.',
  DOCTOR_REQUIRED: 'برای این خدمت باید پزشک را انتخاب کنید.',
  DOCTOR_UNAVAILABLE: 'پزشک انتخاب‌شده برای این خدمت در دسترس نیست.',
  INVALID_SLOT: 'زمان انتخاب‌شده با برنامه کاری مطابقت ندارد. لطفاً زمان دیگری انتخاب کنید.',
  SLOT_FULL: 'این زمان هم‌اکنون تکمیل شده است. لطفاً زمان دیگری انتخاب کنید.',
  DUPLICATE: 'برای این خدمت در همین زمان قبلاً نوبت ثبت شده است.',
  RATE_LIMITED: 'تعداد درخواست‌ها زیاد است. لطفاً چند دقیقه بعد دوباره تلاش کنید.',
  VALIDATION: 'اطلاعات واردشده معتبر نیست.',
  SERVER_ERROR: 'ثبت نوبت انجام نشد. لطفاً دوباره تلاش کنید یا با کلینیک تماس بگیرید.',
  NOT_FOUND: 'اطلاعات ثبت نشد.',
  INVALID_CREDENTIALS: 'کد پیگیری یا شماره موبایل نادرست است.',
};

export function bookingError(code, fallback) {
  return BOOKING_ERRORS[code] || fallback || BOOKING_ERRORS.SERVER_ERROR;
}
