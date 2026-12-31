// Google Analytics for selfsutra.com. Every page loads this one file, so change the ID or settings here only.
(function () {
  var ID = 'G-S08ZSP337S';
  if (!/(^|\.)selfsutra\.com$/.test(location.hostname)) return; // not on local previews
  window.dataLayer = window.dataLayer || [];
  window.gtag = function () { dataLayer.push(arguments); };
  // No advertising use of the data; no analytics cookies in the EEA, UK and Switzerland, where they need opt-in.
  gtag('consent', 'default', { ad_storage: 'denied', ad_user_data: 'denied', ad_personalization: 'denied', analytics_storage: 'granted' });
  gtag('consent', 'default', { ad_storage: 'denied', ad_user_data: 'denied', ad_personalization: 'denied', analytics_storage: 'denied',
    region: ['AT','BE','BG','HR','CY','CZ','DK','EE','FI','FR','DE','GR','HU','IE','IT','LV','LT','LU','MT','NL','PL','PT','RO','SK','SI','ES','SE','IS','LI','NO','GB','CH'] });
  gtag('js', new Date());
  // Send the page address without anything after "#", and keep only campaign tags from the query.
  var q = [];
  new URLSearchParams(location.search).forEach(function (v, k) { if (/^(utm_[a-z_]+|gclid)$/.test(k)) q.push(k + '=' + encodeURIComponent(v)); });
  gtag('config', ID, { page_location: location.origin + location.pathname + (q.length ? '?' + q.join('&') : ''), allow_google_signals: false, allow_ad_personalization_signals: false });
  var s = document.createElement('script');
  s.async = true; s.src = 'https://www.googletagmanager.com/gtag/js?id=' + ID;
  document.head.appendChild(s);
})();
