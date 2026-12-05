// Presentation-only changes to generated pages. Approved page data stays in content/pages.json.
const bookingFinder = `<form class="booking-finder" data-booking-finder aria-label="Find a workspace" action="/book" method="get">
  <div class="booking-tabs" role="tablist" aria-label="Workspace type">
    <button type="button" role="tab" aria-selected="true" data-kind="meeting">Meeting room</button>
    <button type="button" role="tab" aria-selected="false" data-kind="day">Day pass</button>
    <button type="button" role="tab" aria-selected="false" data-kind="virtual">Virtual office</button>
    <button type="button" role="tab" aria-selected="false" data-kind="desk">Dedicated desk</button>
  </div>
  <div class="booking-fields">
    <label>Centre<select name="centre" required><option value="">Select a centre</option><option value="delhi">Delhi — Ghitorni</option><option value="gurgaon">Gurgaon — NH-8</option></select></label>
    <label class="booking-date">Preferred date<input type="date" name="date" required></label>
    <button class="btn btn-primary" type="submit">Request a meeting room</button>
  </div>
  <p class="booking-note" role="status" aria-live="polite"></p>
</form>`;

export function polishPage(html, page) {
  html = html.replace('<script type="application/ld+json">', '<link rel="stylesheet" href="/site/select.css"><script type="application/ld+json">');
  html = html.replace('<div class="hdr-actions">', '<div class="hdr-actions"><a class="member-link" href="/user-login">Member login</a>');
  if (page.path !== '/') return html;
  html = html.replace('</head>', '<link rel="stylesheet" href="/site/homepage.css"></head>');
  // Scope the new layouts to sections below the hero. Keep approved text and links.
  html = html.replace(/<section class="content-section([\s\S]*?)<\/section>/g, section => {
    section = section.replace('class="content-section', 'class="home-section content-section');
    if (section.includes('data-section="Virtual office plans"')) {
      section = section.replace(/<li>([\s\S]*?)<\/li>/g, (_, body) => {
        const match = body.match(/^([\s\S]*?): (₹[\d,]+)([\s\S]*)$/);
        return match ? `<li><div class="plan-name">${match[1]}</div><div class="plan-price">${match[2]}</div><div class="plan-details">${match[3].replace(/^( per year(?: \+ 18% GST)?)[.,] /, '<span class="plan-period">$1</span>')}</div></li>` : `<li>${body}</li>`;
      });
    }
    if (section.includes('data-section="Workspace options"')) {
      let index = 0;
      section = section.replace(/<li>([\s\S]*?)<\/li>/g, (_, body) => {
        index++;
        const split = body.indexOf(':');
        return `<li><span class="workspace-index" aria-hidden="true">0${index}</span><div class="workspace-name">${body.slice(0, split)}</div><div class="workspace-description">${body.slice(split + 1).trim()}</div></li>`;
      });
    }
    return section;
  });

  // Reuse the generator's original heading and approved hero copy without rewriting either.
  const match = html.match(/<section class="site-hero[^"]*"><div class="wrap"><div class="hero-grid"><div class="copy">([\s\S]*?)<\/div>(?:<figure[\s\S]*?<\/figure>)?<\/div><\/div><\/section>/);
  if (!match) throw new Error('Homepage hero structure changed; update the visual transform');
  const copy = match[1].replace(/<p class="eyebrow">[\s\S]*?<\/p>/, '');
  const hero = `<section class="home-hero"><div class="wrap"><div class="home-hero-media"><img src="/site/gh-reception.webp" alt="Reception at Livance Gurgaon centre" width="960" height="539" fetchpriority="high" decoding="async"><div class="home-hero-copy">${copy}</div></div>${bookingFinder}</div></section>`;
  return html.replace(match[0], hero);
}
