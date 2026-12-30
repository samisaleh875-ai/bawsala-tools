/* بلوك «تطبيقاتي» المشترك — نفس الكود في كل مواقع سامي. الخط أحمر: كوبرا · ندى · آية مش هنا. */
(function(){
  var APPS = [{"n": "مِعراج", "v": "1.42", "s": "16 ك.ب", "d": "مكتبة كتب حرة — آلاف الكتب تقراها وتنزّلها", "u": "https://samisaleh875-ai.github.io/miraj/download/miraj.apk", "i": "https://samisaleh875-ai.github.io/miraj/img/favicon.svg"}, {"n": "موسوعة الشطرنج", "v": "1.28.1", "s": "3.8 م.ب", "d": "موسوعة الشطرنج — شطرنج عالمي وتدريبات وافتتاحيات", "u": "https://samisaleh875-ai.github.io/shatranj/download/latest.apk", "i": "https://samisaleh875-ai.github.io/shatranj/brand/shatranj-v1/apple-touch-icon.png?v=2"}, {"n": "روافد", "v": "1.1", "s": "16 ك.ب", "d": "فرص وأدوات وخدمات في مكان واحد", "u": "https://samisaleh875-ai.github.io/sami-apps/rawafed/app.apk", "i": "https://samisaleh875-ai.github.io/rawafed/icon-192.png"}, {"n": "روابطي", "v": "1.1", "s": "16 ك.ب", "d": "كل روابطك ومواقعك في صفحة واحدة", "u": "https://samisaleh875-ai.github.io/sami-apps/rawabti/app.apk", "i": "https://samisaleh875-ai.github.io/rawabti/brand/rawabti-v1/icon-192.png?v=2"}, {"n": "سند", "v": "1.1", "s": "16 ك.ب", "d": "خدمات رقمية أصلية بضغطة", "u": "https://samisaleh875-ai.github.io/sami-apps/sanad/app.apk", "i": "https://samisaleh875-ai.github.io/rawafed/sanad/brand/sanad-v1/favicon.ico"}, {"n": "مشروعك", "v": "1.1", "s": "16 ك.ب", "d": "أفكار مشاريع جاهزة خطوة بخطوة", "u": "https://samisaleh875-ai.github.io/sami-apps/mashro3ak/app.apk", "i": "https://samisaleh875-ai.github.io/mashro3ak/icon-192.png"}, {"n": "وِثاق", "v": "1.2", "s": "16 ك.ب", "d": "منصة وثائقيات عربية", "u": "https://samisaleh875-ai.github.io/sami-apps/withaq/app.apk", "i": "https://samisaleh875-ai.github.io/withaq/brand/withaq-v1/icon-192.png?v=3"}, {"n": "بوصلة", "v": "1.1", "s": "16 ك.ب", "d": "دليل أدوات الذكاء الاصطناعي وأخبار التقنية", "u": "https://samisaleh875-ai.github.io/sami-apps/bawsala/app.apk", "i": "https://samisaleh875-ai.github.io/bawsala-tools/brand/bawsala-v1/favicon.ico"}, {"n": "اشتغال من البيت", "v": "1.5", "s": "16 ك.ب", "d": "فرص شغل من البيت محدّثة", "u": "https://samisaleh875-ai.github.io/sami-apps/eshtaghal/app.apk", "i": "https://samisaleh875-ai.github.io/eshtaghal-min-elbait/brand/eshtaghal-v1/favicon.ico"}, {"n": "جنة القرءان", "v": "1.8", "s": "16 ك.ب", "d": "المصحف والتفسير والحديث والسيرة في تطبيق واحد", "u": "https://samisaleh875-ai.github.io/sami-apps/jannat-quran/app.apk", "i": "https://samisaleh875-ai.github.io/brand/jannat-v1/icon-192.png"}, {"n": "القرءان والقبلة", "v": "1.3.33", "s": "1.3 م.ب", "d": "المصحف والقبلة والمواقيت ومواقيت الصلاة", "u": "https://samisaleh875-ai.github.io/app/quran-qibla-1.3.33-notif.apk", "i": "https://samisaleh875-ai.github.io/app/icons/icon-192.png"}];
  function el(t,c,h){var e=document.createElement(t); if(c)e.className=c; if(h!=null)e.innerHTML=h; return e;}
  function build(){
    if(document.getElementById('samiAppsBlock')) return;
    var wrap = el('section','sami-apps');
    wrap.id='samiAppsBlock';
    wrap.innerHTML = '<details open><summary><span class="sa-ic">▦</span> تطبيقاتي <b>('+APPS.length+')</b></summary><div class="sa-grid"></div></details>';
    var grid = wrap.querySelector('.sa-grid');
    APPS.forEach(function(a){
      var card = el('a','sa-card');
      card.href = a.u; card.target='_blank'; card.rel='noopener';
      card.innerHTML = (a.i? '<img class="sa-ico" src="'+a.i+'" alt="" loading="lazy">':'') +
        '<div class="sa-txt"><b class="sa-name">'+a.n+'</b>'+
        (a.d? '<span class="sa-desc">'+a.d+'</span>':'')+
        '<span class="sa-meta">إصدار '+a.v+(a.s? ' · '+a.s:'')+'</span></div>'+
        '<span class="sa-dl">تحميل</span>';
      grid.appendChild(card);
    });
    // نعلّق البلوك في آخر body — بعض المواقع (React) بتعيد بناء الفوتر فتمسحه
    var f = document.querySelector('footer');
    if (f && !f.closest('#root,#app,[data-reactroot]')) f.appendChild(wrap); else document.body.appendChild(wrap);
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', build); else build();
  window.addEventListener('load', build);
  // بعض المواقع بتعيد بناء الفوتر بعد التحميل — نرجّع البلوك لو اتشال
  var tries = 0;
  try {
    new MutationObserver(function(){
      if (tries > 30) return;
      if (!document.getElementById('samiAppsBlock')) { tries++; build(); }
    }).observe(document.body, { childList: true, subtree: true });
  } catch (e) {}
})();
