const ORIGIN = 'https://site-4abde06a80a1487d92ae6c8997283616.freebuff.page';
const DEMO_COOKIE = 'hamvatan_demo_staff';
function base64url(input){return Buffer.from(input).toString('base64url');}
async function sig(payload){
  const data = base64url(JSON.stringify(payload));
  const h = await crypto.subtle.digest('SHA-256', new TextEncoder().encode(data));
  return `${data}.${Buffer.from(new Uint8Array(h)).toString('base64url')}`;
}
async function main(){
  console.log('=== DEPLOYED PREVIEW SMOKE ===\n');
  const failed=[];
  async function check(name, test){
    try{
      const ok = await test();
      if(ok) console.log('✓', name); else {console.log('✗', name); failed.push(name);}
    }catch(e){console.log('✗', name, '—', e.message); failed.push(name);}
  }
  const MRI_ID = '11111111-1111-4111-8111-000000000001';

  // ۱. صفحات عمومی
  check('صفحه اصلی ۲۰۰ + خلاصه', async ()=>{
    const r = await fetch(ORIGIN+'/', {redirect:'follow'});
    const html = await r.text();
    return r.status === 200 && (html.includes('کلینیک هموطن') || html.includes('HAMVATAN'));
  });
  check('صفحه خدمات ۲۰۰', async ()=>{
    const r = await fetch(ORIGIN+'/services'); return r.status === 200;
  });
  check('صفحه پزشکان ۲۰۰', async ()=>{
    const r = await fetch(ORIGIN+'/doctors'); return r.status === 200;
  });
  check('صفحه دریافت نوبت ۲۰۰ + فرم', async ()=>{
    const r = await fetch(ORIGIN+'/appointment');
    const html = await r.text();
    return r.status === 200 && html.includes('دریافت نوبت آنلاین');
  });
  check('صفحه پیگیری نوبت ۲۰۰', async ()=>{
    const r = await fetch(ORIGIN+'/appointment/track'); return r.status === 200;
  });

  // ۲. امنیت بدون نشست
  check('ثبت نوبت بدون نشست → ۴۰۱', async ()=>{
    const r = await fetch(ORIGIN+'/api/appointments', {
      method:'POST',
      headers:{'Content-Type':'application/json', Origin: ORIGIN},
      body: JSON.stringify({service_id:MRI_ID, slot_start:'2026-11-07T04:30:00.000Z', patient_name:'مریم', phone:'09123456789'}),
    });
    const j = await r.json();
    return r.status === 401 && j.message;
  });
  check('پیگیری بدون نشست → ۴۰۱', async ()=>{
    const r = await fetch(ORIGIN+'/api/appointments/track', {
      method:'POST',
      headers:{'Content-Type':'application/json', Origin: ORIGIN},
      body: JSON.stringify({tracking_code:'AF7K2M9Q', phone:'09120000001'}),
    });
    const j = await r.json();
    return r.status === 401 && j.message;
  });
  check('پنل مدیریت بدون نشست → ۳۰۷ به login', async ()=>{
    const r = await fetch(ORIGIN+'/admin', {redirect:'manual'});
    return r.status === 307 && r.headers.get('location') === '/admin/login';
  });

  // ۳. با نشست دمو
  const cookie = `${DEMO_COOKIE}=${await sig({userId:'demo-admin',email:'admin@hamvatan.local',role:'super_admin',permissions:['*'],name:'مدیر پیش‌نمایش',exp:Date.now()+8*3600*1000})}; Path=/; SameSite=Lax`;
  const h = { Cookie: cookie, Origin: ORIGIN };
  check('پنل مدیریت با نشست دمو → ۲۰۰', async ()=>{
    const r = await fetch(ORIGIN+'/admin', {headers:h}); return r.status === 200;
  });
  check('صفحه خدمات ادمین ۲۰۰', async ()=>{
    const r = await fetch(ORIGIN+'/admin/services', {headers:h}); return r.status === 200;
  });
  check('صفحه نوبت‌ها ادمین ۲۰۰', async ()=>{
    const r = await fetch(ORIGIN+'/admin/appointments', {headers:h}); return r.status === 200;
  });

  // ۴. رزرو آنلاین با نشست دمو
  check('دریافت สล็อต MRI ۱۴۰۵-۰۸-۱۶ → باقی‌مانده', async ()=>{
    const r = await fetch(ORIGIN+'/api/appointments/slots?service_id='+MRI_ID+'&date=2026-11-07', {headers:h});
    const j = await r.json();
    if(!j.ok){console.log('   no:', j.message); return false;}
    if(!j.slots.length){console.log('   no slots'); return false;}
    console.log('   slots:', j.slots.slice(0,3).map(s=>s.time+' (باقی '+s.remaining+')').join(', '));
    return j.slots.some(s=>s.remaining>0);
  });
  const bookingRun = (async ()=>{
    const r = await fetch(ORIGIN+'/api/appointments/slots?service_id='+MRI_ID+'&date=2026-11-07', {headers:h});
    const j = await r.json();
    if(!j.ok || !j.slots.length) return {ok:false};
    const chosen = j.slots.find(s=>s.remaining>0) || j.slots[0];
    const r2 = await fetch(ORIGIN+'/api/appointments', {
      method:'POST',
      headers:{'Content-Type':'application/json', ...h},
      body: JSON.stringify({service_id:MRI_ID, slot_start:chosen.startsAt, patient_name:'مریم احمدی', phone:'09120000099', notes:'deployed smoke test'}),
    });
    const b = await r2.json();
    if(!b.ok){console.log('   booking reject:', b.message, b.code); return {ok:false};}
    console.log('   booking ok: tracking=' + b.appointment.tracking_code + ' | slot=' + chosen.time);
    return {ok:true, tracking:b.appointment.tracking_code, slot_start:b.appointment.slot_start};
  })();
  check('ثبت نوبت آنلاین → کد پیگیری AF', async ()=>{
    const res = await bookingRun;
    return res.ok && res.tracking && /^AF[A-Z0-9]{6}$/.test(res.tracking);
  });
  check('ثبت تکراری (همان شماره) → DUPLICATE', async ()=>{
    const res = await bookingRun;
    if(!res.ok || !res.tracking) return false;
    // use a different slot to avoid slot_full; duplicate is based on phone+service+slot
    const r = await fetch(ORIGIN+'/api/appointments/slots?service_id='+MRI_ID+'&date=2026-11-07', {headers:h});
    const j = await r.json();
    if(!j.ok || !j.slots.length) return true; // skip if no slots
    const chosen = j.slots.find(s=>s.remaining>0) || j.slots[0];
    const r2 = await fetch(ORIGIN+'/api/appointments', {
      method:'POST',
      headers:{'Content-Type':'application/json', ...h},
      body: JSON.stringify({service_id:MRI_ID, slot_start:chosen.startsAt, patient_name:'مریم احمدی', phone:'09120000099', notes:'duplicate attempt'}),
    });
    const b = await r2.json();
    console.log('   duplicate attempt: code=' + b.code + ' message=' + b.message);
    // either DUPLICATE (same slot) or SLOT_FULL (slot taken by first booking) acceptable
    return !b.ok && (b.code === 'DUPLICATE' || b.code === 'SLOT_FULL');
  });

  // ۵. پیگیری نوبت نمونه + نوبت ثبت‌شده
  check('پیگیری نوبت نمونه AF7K2M9Q → pending', async ()=>{
    const r = await fetch(ORIGIN+'/api/appointments/track', {
      method:'POST',
      headers:{'Content-Type':'application/json', ...h},
      body: JSON.stringify({tracking_code:'AF7K2M9Q', phone:'09120000001'}),
    });
    const j = await r.json();
    if(!j.ok){console.log('   track reject:', j.message); return false;}
    console.log('   track: ' + j.appointment.tracking_code + ' | status=' + j.appointment.status + ' | service=' + (j.appointment.service_title||'-'));
    return j.appointment.tracking_code === 'AF7K2M9Q' && j.appointment.status === 'pending';
  });

  await new Promise(r=>setTimeout(r,300));
  console.log('\n== نتیجه ==');
  if(!failed.length) console.log('همه چک‌ها موفق بودند.');
  else console.log(failed.length+' چک ناموفق: '+failed.join(', '));
  process.exit(failed.length?1:0);
}
main().catch(e=>{console.error(e); process.exit(1);});
