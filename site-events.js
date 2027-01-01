window.dataLayer = window.dataLayer || [];
function gtag(){window.dataLayer.push(arguments);}

var staffModeKey = 'bs_analytics_staff_mode';
var analyticsMode = new URLSearchParams(window.location.search).get('analytics_mode');
var staffModeEnabled = analyticsMode === 'staff';

try {
  if (analyticsMode === 'staff') {
    localStorage.setItem(staffModeKey, '1');
  } else if (analyticsMode === 'public') {
    localStorage.removeItem(staffModeKey);
    staffModeEnabled = false;
  } else {
    staffModeEnabled = localStorage.getItem(staffModeKey) === '1';
  }
} catch (error) {
  // Storage can be unavailable in private browsing; the current page still works.
}

if (analyticsMode === 'staff' || analyticsMode === 'public') {
  var cleanUrl = new URL(window.location.href);
  cleanUrl.searchParams.delete('analytics_mode');
  window.history.replaceState({}, '', cleanUrl.pathname + cleanUrl.search + cleanUrl.hash);

  document.addEventListener('DOMContentLoaded', function () {
    var notice = document.createElement('div');
    notice.setAttribute('role', 'status');
    notice.textContent = analyticsMode === 'staff'
      ? 'Analytics staff mode is enabled on this browser.'
      : 'Analytics staff mode is disabled on this browser.';
    notice.style.cssText = 'position:fixed;right:16px;bottom:16px;z-index:9999;max-width:360px;padding:12px 16px;border-radius:8px;background:#142742;color:#fff;font:600 14px/1.4 Arial,sans-serif;box-shadow:0 8px 24px rgba(0,0,0,.2)';
    document.body.appendChild(notice);
    window.setTimeout(function () { notice.remove(); }, 5000);
  });
}

gtag('js', new Date());

if (staffModeEnabled) {
  gtag('set', { traffic_type: 'internal' });
}

gtag('config', 'G-J1JTTYF161');

var aiReferralSource = '';
try {
  var referralHost = document.referrer ? new URL(document.referrer).hostname.toLowerCase() : '';
  var campaignSource = new URLSearchParams(window.location.search).get('utm_source') || '';
  var aiSources = ['chatgpt.com', 'perplexity.ai', 'copilot.microsoft.com', 'gemini.google.com', 'claude.ai'];
  aiReferralSource = aiSources.find(function (source) {
    return referralHost === source || referralHost.endsWith('.' + source) || campaignSource.toLowerCase() === source;
  }) || '';
} catch (error) {
  // Referral detection should never interrupt the page.
}

if (aiReferralSource) {
  gtag('event', 'ai_referral_visit', {
    ai_source: aiReferralSource,
    page_path: window.location.pathname
  });
}

var whatsappNumber = '971585123370';
var whatsappEnquiryMessage = [
  "Hi British Scholars, I’m looking for a tutor.",
  "",
  "Parent’s name:",
  "Student’s year group:",
  "Subject:",
  "Curriculum:",
  "Location:",
  "Lesson preference (online or in-person):"
].join("\n");

document.addEventListener('DOMContentLoaded', function () {
  // Propagate an explicit campaign source to marked WhatsApp and existing parent enquiry links.
  var landingSource = new URLSearchParams(window.location.search).get('lead_source') || '';
  if (!/^[a-z0-9][a-z0-9_-]{0,79}$/i.test(landingSource)) landingSource = '';

  document.querySelectorAll('a[href*="wa.me/"]').forEach(function (link) {
    try {
      var whatsappUrl = new URL(link.href);
      whatsappUrl.pathname = '/' + whatsappNumber;
      var pilotSource = link.getAttribute('data-pilot-source');
      var pilotContext = link.getAttribute('data-pilot-context');
      if (pilotSource && pilotContext) {
        var source = landingSource || pilotSource;
        whatsappUrl.searchParams.set('text', pilotContext + "\n[Source: " + source + "]");
        link.setAttribute('data-pilot-resolved-source', source);
      } else {
        whatsappUrl.searchParams.set('text', whatsappEnquiryMessage);
      }
      link.href = whatsappUrl.toString();
    } catch (error) {
      // Leave the original WhatsApp link in place if the URL cannot be parsed.
    }
  });

  document.querySelectorAll('a[href*="tally.so/r/QKOA01"]').forEach(function (link) {
    try {
      var formUrl = new URL(link.href);
      // Only rewrite the intended parent form; retain deliberate link-level tags.
      if (formUrl.hostname !== 'tally.so' || formUrl.pathname !== '/r/QKOA01') return;
      var linkSource = formUrl.searchParams.get('lead_source');
      if (landingSource && (!linkSource || linkSource === 'website')) {
        formUrl.searchParams.set('lead_source', landingSource);
      } else if (!linkSource) {
        formUrl.searchParams.set('lead_source', 'website');
      }
      link.href = formUrl.toString();
    } catch (error) {
      // Leave the original form link in place if the URL cannot be parsed.
    }
  });
});

document.addEventListener('click', function (event) {
  var link = event.target.closest('a[href]');
  if (!link) return;

  var href = link.getAttribute('href') || '';
  var eventName = '';

  if (href.indexOf('wa.me/') !== -1) {
    eventName = 'whatsapp_click';
  } else if (href.indexOf('tel:') === 0) {
    eventName = 'phone_call_click';
  } else if (href.indexOf('tutor-safeguarding-checklist-uae.pdf') !== -1) {
    eventName = 'parent_checklist_download';
  } else if (href.indexOf('tally.so/r/QKOA01') !== -1) {
    eventName = 'parent_enquiry_click';
  } else if (href.indexOf('tally.so/r/D4Axvp') !== -1) {
    eventName = 'tutor_registration_click';
  }

  if (eventName) {
    var eventData = {
      link_url: link.href,
      link_text: (link.textContent || '').trim(),
      page_path: window.location.pathname
    };
    if (eventName === 'whatsapp_click' && link.getAttribute('data-pilot-source')) {
      eventData.link_url = 'https://wa.me/' + whatsappNumber;
      eventData.lead_source = link.getAttribute('data-pilot-resolved-source') || link.getAttribute('data-pilot-source');
      eventData.cta_position = link.getAttribute('data-pilot-position');
    }
    gtag('event', eventName, eventData);
  }
});
