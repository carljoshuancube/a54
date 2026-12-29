// Static markup of the 2Raw-style shell. Behaviour lives in shell-runtime.js.
export const SHELL_MARKUP = String.raw`

<!-- ============ intro ============ -->
<div class="intro" id="intro" role="dialog" aria-modal="true" aria-label="a54 intro">
  <div class="istack"><div class="imark"><img class="ilogo" src="/a54-logo-gold.png" alt="a54"><span>54 countries · 15 exchanges</span></div>
    <div class="imap"><svg id="introMap" viewBox="-20 -6 860 760" aria-hidden="true"></svg></div></div>
  <div class="ibanner"><div class="it"><b>a54 Markets Terminal</b><span>Pan-African markets · News · Tools</span></div>
    <button class="enter" id="enterBtn">Enter terminal<svg viewBox="0 0 24 24"><path d="M5 12h14M13 6l6 6-6 6"/></svg></button></div>
  <div class="ibar"><i id="introProg"></i></div>
</div>

<!-- ============ desktop layout ============ -->

<!-- ============ stage (home) ============ -->
<main class="stage" id="stage">
  <div class="tkr tkr-top" id="tkTop" role="region" aria-label="Stock prices"><span class="tkl">Stocks</span><div class="tkrwrap"><div class="tkrin" id="tkTopIn"></div></div></div>
  <div class="dkhome dkonly" id="dkHome">
    <section class="dkhero" id="dkHero" aria-roledescription="carousel" aria-label="Featured on a54">
      <div class="dkslides" id="dkSlides" aria-hidden="true"></div>
      <div class="dkhtx" id="dkHtx" aria-live="polite"></div>
      <div class="dkctl">
        <button class="dkar" id="dkPrev" type="button" aria-label="Previous slide"><svg viewBox="0 0 24 24"><path d="M15 6l-6 6 6 6"/></svg></button>
        <div class="dkpips" id="dkPips" role="group" aria-label="Choose a slide"></div>
        <button class="dkar" id="dkNext" type="button" aria-label="Next slide"><svg viewBox="0 0 24 24"><path d="M9 6l6 6-6 6"/></svg></button>
      </div>
      <button class="dklivechip" id="dkPlay" type="button"><span class="dkdot"></span><span id="dkPlayT">Go live</span></button>
    </section>
    <section class="dkrow"><div class="dkrh"><h2>Top stories</h2><a href="#news">All news →</a></div><div class="dkgrid news" id="dkNews"></div></section>
    <section class="dkrow"><div class="dkrh"><h2>African exchanges</h2><a href="#markets">Markets →</a></div><div class="dkgrid pods" id="dkEx"></div></section>
    <section class="dkrow"><div class="dkrh"><h2>Biggest movers today</h2><a href="#tool-screener">Screener →</a></div><div class="dkgrid vids" id="dkMov"></div></section>
    <footer class="dkfootnote">© 2026 a54 · Pan-African markets terminal · Sample data for testing, not investment advice</footer>
  </div>
  <div class="status" aria-live="polite"><span class="dot"></span><span>A54</span><span class="rule"></span><span class="count" id="count">01 / 05</span></div>
  <h1><img class="wm" src="/a54-logo-gold.png" alt="a54"></h1>
  <section class="hl" id="hl" aria-roledescription="carousel" aria-label="Headlines">
    <div class="hlslides" id="hlSlides" aria-live="polite"></div>
    <div class="hldots" id="hlDots" role="group" aria-label="Choose a headline"></div>
  </section>
  <div class="tick" id="tick" aria-label="Live index levels" hidden></div>
  <div class="tkr tkr-bot" id="tkBot" role="region" aria-label="Latest headlines"><span class="tkl">News</span><div class="tkrwrap"><div class="tkrin" id="tkBotIn"></div></div></div>
</main>

<svg width="0" height="0" style="position:absolute" aria-hidden="true">
  <defs>
    <linearGradient id="mg" x1="0" y1="0" x2="1" y2="1"><stop offset="0" style="stop-color:rgb(var(--accent-2))"/><stop offset="1" style="stop-color:rgb(var(--accent))"/></linearGradient>
    <symbol id="mark" viewBox="0 0 100 100"><rect width="100" height="100" style="fill:rgb(var(--canvas))"/><circle cx="50" cy="50" r="44" fill="none" stroke="url(#mg)" stroke-width="3" opacity=".6"/>
      <g transform="translate(50 50)">
        <path d="M0-34c8 8 10 16 0 28c-10-12-8-20 0-28z" fill="url(#mg)"/><path transform="rotate(72)" d="M0-34c8 8 10 16 0 28c-10-12-8-20 0-28z" fill="url(#mg)"/><path transform="rotate(144)" d="M0-34c8 8 10 16 0 28c-10-12-8-20 0-28z" fill="url(#mg)"/><path transform="rotate(216)" d="M0-34c8 8 10 16 0 28c-10-12-8-20 0-28z" fill="url(#mg)"/><path transform="rotate(288)" d="M0-34c8 8 10 16 0 28c-10-12-8-20 0-28z" fill="url(#mg)"/>
        <circle r="6" style="fill:rgb(var(--canvas))"/>
      </g></symbol>
  </defs>
</svg>

<!-- ============ dock ============ -->
<div class="dslot fabslot" id="fab"><span class="halo" aria-hidden="true"></span><button class="dlogo" id="fabLogo" aria-pressed="false" aria-label="Go live: stream market prices"><span class="disc"><img src="/a54-logo-gold.png" alt=""></span><span class="dplay"><svg viewBox="0 0 24 24" class="lvIco"><path d="M8 5v14l11-7z"/></svg></span></button></div>
<nav class="gsb" id="gsb" aria-label="Main">
  <div class="ghead">
    <button class="glogo" id="dockLogo" aria-pressed="false" aria-label="Go live: stream market prices"><span class="disc"><img src="/a54-logo-gold.png" alt=""></span></button>
    <div class="gbrand"><b>a54</b><span>Pan-African markets</span></div>
    <button class="gexp" id="dkPin" type="button" aria-expanded="false" aria-label="Expand menu"><svg viewBox="0 0 24 24"><path d="M9 6l6 6-6 6"/></svg><span id="dkPinT" hidden>Expand menu</span></button>
  </div>
  <div class="gscroll">
    <label class="gsearch" data-tip="Search"><button type="button" class="gsico" id="gsBtn" aria-label="Search"><svg viewBox="0 0 24 24"><circle cx="11" cy="11" r="7"/><path d="M20 20l-4-4"/></svg></button><input id="gsQ" type="search" placeholder="Search markets…" aria-label="Search stocks, countries and tools" autocomplete="off"><kbd>⌘K</kbd></label>
    <p class="gsec">Main</p>
    <button class="tab gi" data-v="home" data-tip="Home" aria-current="page"><span class="ic"><svg viewBox="0 0 24 24"><path d="M3 11l9-7 9 7v9a1 1 0 0 1-1 1h-5v-6h-6v6H4a1 1 0 0 1-1-1z"/></svg></span><span class="gl">Home</span></button>
    <button class="tab gi" data-v="news" data-tip="News"><span class="ic"><svg viewBox="0 0 24 24"><path d="M4 5h13v14a2 2 0 0 0 2 2H6a2 2 0 0 1-2-2z"/><path d="M17 9h3v10a2 2 0 0 1-4 0"/><path d="M7 9h7M7 13h7M7 17h4"/></svg><span class="badge" id="newsBadge" hidden></span></span><span class="gl">News</span></button>
    <button class="tab gi" data-v="markets" data-tip="Markets"><span class="ic"><svg viewBox="0 0 24 24"><rect x="3.5" y="3.5" width="7" height="7" rx="2"/><rect x="13.5" y="3.5" width="7" height="7" rx="2"/><rect x="3.5" y="13.5" width="7" height="7" rx="2"/><rect x="13.5" y="13.5" width="7" height="7" rx="2"/></svg></span><span class="gl">Markets</span></button>
    <button class="tab gi" data-v="brokers" data-tip="Brokers"><span class="ic"><svg viewBox="0 0 24 24"><rect x="3" y="7" width="18" height="13" rx="2.5"/><path d="M9 7V5.5A1.5 1.5 0 0 1 10.5 4h3A1.5 1.5 0 0 1 15 5.5V7M3 12.5h18"/></svg></span><span class="gl">Broker directory</span></button>
    <button class="tab gi" data-v="fx" data-tip="FX"><span class="ic"><svg viewBox="0 0 24 24"><path d="M4 8h14l-3.5-3.5M20 16H6l3.5 3.5"/></svg></span><span class="gl">Exchange rates</span></button>
    <p class="gsec">Workspace</p>
    <button class="tab gi" data-v="library" data-tip="Library"><span class="ic"><svg viewBox="0 0 24 24"><path d="M5 4v16M9.5 4v16M14 5l4.5 15"/></svg></span><span class="gl">Library</span></button>
    <div class="ggrp" id="gTools">
      <button class="gi gtog" type="button" id="gToolsBtn" aria-expanded="false" data-tip="Tools"><span class="ic"><svg viewBox="0 0 24 24"><path d="M12 3l9 5-9 5-9-5z"/><path d="M3 13l9 5 9-5"/></svg></span><span class="gl">Tools</span><svg class="gcar" viewBox="0 0 24 24"><path d="M6 9l6 6 6-6"/></svg></button>
      <div class="gkids" id="gKids">
        <button type="button" data-go="tool:screener"><i style="background:#3b82f6"></i>Stock screener</button>
        <button type="button" data-go="tool:map"><i style="background:#22c55e"></i>Africa map</button>
        <button type="button" data-go="tool:countries"><i style="background:#a855f7"></i>54 countries</button>
        <button type="button" data-go="tool:mortgage"><i style="background:#ec4899"></i>Mortgage calculator</button>
      </div>
    </div>
    <button class="tab gi" data-v="you" data-tip="You"><span class="ic"><svg viewBox="0 0 24 24"><circle cx="12" cy="8" r="4"/><path d="M4 21a8 8 0 0 1 16 0"/></svg></span><span class="gl">Watchlist &amp; portfolio</span></button>
    <button class="gi glive" type="button" id="dkLive" data-tip="Go live"><span class="ic"><svg viewBox="0 0 24 24"><path d="M13 3L5 14h6l-1 7 8-11h-6z"/></svg><span class="gdot" aria-hidden="true"></span></span><span class="gl"><b id="dkLiveT">Go live</b><small id="dkLiveS">Stream market prices</small></span></button>
    <button class="tab gi" data-v="admin" data-tip="Back end" id="admTab"><span class="ic"><svg viewBox="0 0 24 24"><rect x="4.5" y="10.5" width="15" height="10" rx="2.5"/><path d="M8 10.5V7a4 4 0 0 1 8 0v3.5"/><circle cx="12" cy="15.5" r="1.3"/></svg><span class="badge" id="admBadge" hidden></span></span><span class="gl"><span id="admTabT">Sign in</span></span></button>
  </div>
  <div class="gfoot">
    <button class="gi" type="button" id="gTour" data-tip="Tour"><span class="ic"><svg viewBox="0 0 24 24"><circle cx="12" cy="12" r="9"/><path d="M15.5 8.5l-2 5-5 2 2-5z"/></svg></span><span class="gl">Take the tour</span></button>
    <button class="gi" type="button" id="dkPal" data-tip="Colours"><span class="ic"><svg viewBox="0 0 24 24"><circle cx="13.5" cy="6.5" r="1.5"/><circle cx="17.5" cy="10.5" r="1.5"/><circle cx="8.5" cy="7.5" r="1.5"/><circle cx="6.5" cy="12.5" r="1.5"/><path d="M12 2a10 10 0 1 0 0 20c1 0 1.7-.8 1.7-1.7 0-.4-.2-.8-.4-1.1-.3-.3-.4-.7-.4-1.1 0-.9.8-1.7 1.7-1.7h2A5.4 5.4 0 0 0 22 11c0-5-4.5-9-10-9z"/></svg></span><span class="gl">Colours</span></button>
    <button class="gi gnight" type="button" id="gNight" role="switch" aria-checked="true" data-tip="Night mode"><span class="ic"><svg viewBox="0 0 24 24"><circle cx="12" cy="12" r="4"/><path d="M12 2v2M12 20v2M4.9 4.9l1.4 1.4M17.7 17.7l1.4 1.4M2 12h2M20 12h2M4.9 19.1l1.4-1.4M17.7 6.3l1.4-1.4"/></svg></span><span class="gl">Night mode</span><span class="gsw" aria-hidden="true"></span></button>
    <button class="gacct" id="dkAcct" type="button" data-tip="Your portfolio"><span class="dkav" id="dkAv">GI</span><span class="gl"><b id="dkAccT">Guest investor</b><small id="dkAccS">Portfolio · watchlist</small></span></button>
  </div>
</nav>
<div class="gscrim" id="gScrim" aria-hidden="true"></div>

<!-- ============ theme popover ============ -->
<div class="tpop" id="tpop" role="dialog" aria-label="Colours" hidden>
  <h4>Colours <button class="x" id="tpX" aria-label="Close" style="margin:0;width:36px;height:36px">×</button></h4>
  <div class="lb2">Mode</div><div class="seg two" id="tpMode"><button data-m="dark">Dark</button><button data-m="light">Light</button></div>
  <div class="lb2">Accent</div><div class="sw" id="tpAcc"></div>
  <div class="lb2">Dark surface</div><div class="seg" id="tpBase"><button data-b="espresso">Espresso</button><button data-b="graphite">Graphite</button><button data-b="midnight">Midnight</button></div>
</div>

<!-- ============ markets (exchange icons + stock carousel) ============ -->
<section class="pgs" id="pods" aria-label="African exchanges" aria-hidden="true" inert>
  <div class="pgv" id="pgHome">
    <header class="pgh"><h2>Markets</h2><p id="pgSub0">15 African exchanges · tap one for its stocks</p></header>
    <button class="cmpopen" id="cmpOpen" type="button"><span class="cmpsw" aria-hidden="true"><svg viewBox="0 0 60 32"><path d="M2 26L14 18 24 22 36 8 46 14 58 4" stroke="#ff7a1a"/><path d="M2 20L12 24 24 14 34 18 46 10 58 16" stroke="#34d399"/><path d="M2 12L14 14 26 24 36 20 46 26 58 22" stroke="#60a5fa"/></svg></span><span><b>Compare stocks</b><small>Put up to 5 stocks on one animated chart</small></span><svg class="cmpgo" viewBox="0 0 24 24"><path d="M9 6l6 6-6 6"/></svg></button>
    <div class="pgrid" id="pgGrid" role="list"></div>
  </div>
  <div class="pgv" id="pgCarV" hidden>
    <header class="pgh2"><button class="pgback" id="pgBack" type="button" aria-label="Back to exchanges"><svg viewBox="0 0 24 24"><path d="M15 6l-6 6 6 6"/></svg><span>Exchanges</span></button>
      <span class="pgi sm" id="pgIco" aria-hidden="true"></span><div class="pgtt"><h2 id="pgName"></h2><p id="pgSub"></p></div><button class="pgbrk" id="pgBrk" type="button"><svg viewBox="0 0 24 24"><rect x="3" y="7" width="18" height="13" rx="2.5"/><path d="M9 7V5.5A1.5 1.5 0 0 1 10.5 4h3A1.5 1.5 0 0 1 15 5.5V7"/></svg>Brokers</button></header>
    <div class="pgcar" id="pgCar" aria-roledescription="carousel"></div>
    <div class="pgdots" id="pgDots" aria-hidden="true"></div>
  </div>
</section>

<!-- ============ shared drawer styles ============ -->
<div class="scrim" id="scrim"></div>

<!-- ============ News ============ -->
<section class="drawer" id="news" role="dialog" aria-modal="true" aria-labelledby="newsT" aria-hidden="true">
  <div class="lhead"><span class="grab"></span><h2 id="newsT">News<small>Headlines from the a54 newsroom</small></h2><button class="hpill" id="deskBtn" type="button"><svg viewBox="0 0 24 24"><path d="M12 20h9"/><path d="M16.5 3.5a2.1 2.1 0 0 1 3 3L7 19l-4 1 1-4z"/></svg><span>Newsroom desk</span></button><button class="x" id="closeN" aria-label="Close">×</button></div>
  <div class="dbody">
    <div class="carw"><button class="arr l" id="ncarL" aria-label="Previous">‹</button><div class="car" id="ncar" tabindex="0" aria-label="Top stories"></div><button class="arr r" id="ncarR" aria-label="Next">›</button></div>
    <div id="nsecs" style="display:grid;gap:22px"></div>
    <p class="note">Stories are written by the a54 editorial engine from sample market data. Not investment advice.</p>
  </div>
</section>

<!-- ============ Library: markets & tools ============ -->
<section class="drawer" id="lib" role="dialog" aria-modal="true" aria-labelledby="libT" aria-hidden="true">
  <div class="lhead"><span class="grab"></span><h2 id="libT">Library<small>Markets &amp; tools</small></h2><button class="x" id="closeL" aria-label="Close">×</button></div>
  <div class="dbody">
    <div class="carw"><button class="arr l" id="carL" aria-label="Previous">‹</button><div class="car" id="car" tabindex="0" aria-label="Tools"></div><button class="arr r" id="carR" aria-label="Next">›</button></div>
    <label class="srch"><svg viewBox="0 0 24 24"><circle cx="11" cy="11" r="7"/><path d="M20 20l-4-4"/></svg><input id="pq" type="search" placeholder="Search stocks, countries, tools" aria-label="Search the library"></label>
    <div id="sres" class="rows" hidden></div>
    <div id="tkSec" hidden>
      <div class="sec"><span class="tklogo" aria-hidden="true"><svg viewBox="0 0 24 24"><path d="M16.6 3c.3 2.2 1.6 3.6 3.9 3.8v3a7 7 0 0 1-3.9-1.2v6.1A5.9 5.9 0 1 1 10.7 9v3.1a2.8 2.8 0 1 0 2 2.7V3z"/></svg></span>Africa business on TikTok <small id="tkDay">Today · 10 videos</small></div>
      <div class="carw"><button class="arr l" id="vcarL" aria-label="Previous videos">‹</button><div class="car vcar" id="vcar" tabindex="0" aria-label="TikTok videos"></div><button class="arr r" id="vcarR" aria-label="More videos">›</button></div>
    </div>
    <div class="sec">Most viewed countries <small>Investor profiles</small></div>
    <div class="pop" id="pop"></div>
    <div class="sec">Latest policy moves <small>Central banks &amp; governments</small></div>
    <div class="rows" id="fresh"></div>
    <p class="note">Sample markets data for testing. Every tool opens full screen.</p>
  </div>
</section>

<!-- ============ You ============ -->
<section class="drawer" id="drawer" role="dialog" aria-modal="true" aria-labelledby="pName" aria-hidden="true">
  <div class="dhead"><span class="grab"></span><span class="av" id="av">GI</span>
    <div class="who"><b id="pName">Guest investor</b><span id="pSince">a54 investor · portfolio in USD</span></div>
    <button class="x" id="closeD" aria-label="Close">×</button></div>
  <div class="dbody">
    <div class="lcard" aria-label="a54 portfolio card">
      <div class="crow"><img class="lclogo" src="/a54-logo-white.png" alt="a54"><span class="tier" id="tier">Copper member</span></div>
      <div class="crow"><div class="cpts"><span id="pv">$0</span><small id="pvd"></small></div></div>
      <div class="crow" style="align-items:flex-end"><div class="cname" id="cName">GUEST INVESTOR</div><div class="cnum">A54 0054 1219</div></div>
    </div>
    <div class="stats">
      <div class="st"><b id="stVal">$0</b><span>Portfolio value</span></div>
      <div class="st"><b id="stDay">$0</b><span>Today's change</span></div>
      <div class="st"><b id="stHold">0</b><span>Holdings</span></div>
      <div class="st"><b id="stWatch">0</b><span>On watchlist</span></div>
    </div>
    <div class="sec">Performance <small id="pfRangeL"></small></div>
    <div class="pfx" id="pfx">
      <div class="pfrng" id="pfRng" role="group" aria-label="Time range"></div>
      <div class="pfkpi" id="pfKpi"></div>
      <div class="pfcard pfmain"><header><div><b>Your portfolio vs the a54 Index</b><small>The 5 largest African stocks, weighted by size</small></div><div class="pfseg" id="pfModeB" role="group" aria-label="Show as"></div></header><div class="pfline" id="pfLine"></div><div class="pftip" id="pfTip" hidden></div></div>
      <div class="pfcard"><header><div><b id="pfBarsT">Daily gains and losses</b><small>Each bar is one period</small></div></header><div id="pfBars"></div></div>
      <div class="pfgrid2">
        <div class="pfcard"><header><div><b>Where your money is</b><small>Share of portfolio value</small></div><div class="pfseg" id="pfAllocB" role="group" aria-label="Group by"></div></header><div id="pfDonut"></div></div>
        <div class="pfcard"><header><div><b>What moved your portfolio</b><small>Points each holding added or took away</small></div></header><div class="ctl" id="pfContrib"></div></div>
      </div>
      <div class="pfcard"><header><div><b>Month by month</b><small>This year, you against the a54 Index</small></div></header><div id="pfHeat"></div></div>
    </div>
    <div class="sec">Holdings <small>Tap a row to view the stock</small></div>
    <div class="favs" id="holds"></div>
    <form class="edit" id="addHold"><select id="ahT" aria-label="Stock"></select><input id="ahQ" type="number" min="1" step="1" placeholder="Shares" aria-label="Number of shares" style="max-width:120px"><button>Add</button></form>
    <div class="sec">Watchlist <small>Tap ★ to remove</small></div>
    <div class="favs" id="watch"></div>
    <div class="sec">Saved stories</div>
    <div class="favs" id="saved"></div>
    <div class="sec">Saved mortgage comparisons</div>
    <div class="favs" id="mortg"></div>
    <div class="sec">Appearance</div>
    <div class="drow"><button id="youPal" type="button">🎨 Colours &amp; light/dark</button><button id="youReset" type="button">Reset sample portfolio</button></div>
    <div class="sec">a54 team</div>
    <div class="drow"><button id="youAdm" type="button" data-go="admin">🔐 Back end sign-in</button></div>
    <div class="sec">Name on your card</div>
    <form class="edit" id="nameForm"><input id="nameIn" maxlength="24" autocomplete="name" aria-label="Name on your card"><button>Save</button></form>
    <p class="note">Sample portfolio for testing. Holdings, watchlist and saved items stay in this browser only.</p>
  </div>
</section>

<!-- ============ Exchange rates ============ -->
<section class="drawer brkd" id="brk" role="dialog" aria-modal="true" aria-labelledby="brkT" aria-hidden="true">
  <div class="lhead"><span class="grab"></span><h2 id="brkT">Broker directory<small>Licensed stockbrokers on the 15 exchanges a54 follows</small></h2><button class="x" id="closeB" aria-label="Close">×</button></div>
  <div class="dbody">
    <div class="brkhero" id="brkHero"></div>
    <div class="brkbar">
      <label class="srch"><svg viewBox="0 0 24 24"><circle cx="11" cy="11" r="7"/><path d="M20 20l-4-4"/></svg><input id="brkQ" type="search" placeholder="Search a broker, city or exchange" aria-label="Search brokers"></label>
      <div class="brktypes" id="brkTypes" role="group" aria-label="Type of firm"></div>
    </div>
    <div class="brkex" id="brkEx" role="group" aria-label="Exchange"></div>
    <div class="brklist" id="brkList"></div>
    <p class="brknote">Compiled in December 2026 from the member lists published by each exchange or its regulator, and from exchange broker rankings. Licences change: always confirm a firm on the official list before opening an account. a54 is not paid by any firm listed here and this is not investment advice.</p>
  </div>
</section>
<section class="drawer" id="fxd" role="dialog" aria-modal="true" aria-labelledby="fxT" aria-hidden="true">
  <div class="lhead"><span class="grab"></span><h2 id="fxT">Exchange rates<small id="fxS">US dollar against Africa's currencies</small></h2><button class="x" id="closeF" aria-label="Close">×</button></div>
  <div class="dbody">
    <div class="fxconv" aria-label="Currency converter">
      <div class="fxside"><label for="fxAmt">You have</label><div class="fxin"><input id="fxAmt" inputmode="decimal" value="100" aria-label="Amount"><span class="fxcur" id="fxFromC">🇺🇸 USD</span></div></div>
      <button class="fxswap" id="fxSwap" type="button" aria-label="Swap currencies"><svg viewBox="0 0 24 24"><path d="M7 4v16M3 8l4-4 4 4M17 20V4M13 16l4 4 4-4"/></svg></button>
      <div class="fxside"><label for="fxCur">You get</label><div class="fxin"><b id="fxOut">0</b><select id="fxCur" aria-label="Currency"></select></div></div>
      <p class="fxrate" id="fxRate"></p>
    </div>
    <button class="fxshare" id="fxShare" type="button"><svg viewBox="0 0 24 24"><rect x="7" y="2.5" width="10" height="19" rx="2.5"/><path d="M12 7v7M9 11l3 3 3-3"/></svg><span>Share rates as an image<small>9:16 JPEG for WhatsApp · pick 5 to 10 currencies</small></span></button>
    <div class="fxhi" id="fxHi"></div>
    <div class="fxtools">
      <label class="srch"><svg viewBox="0 0 24 24"><circle cx="11" cy="11" r="7"/><path d="M20 20l-4-4"/></svg><input id="fxQ" type="search" placeholder="Search currency or country" aria-label="Search currencies"></label>
      <div class="seg three" id="fxSort" role="group" aria-label="Sort"><button data-s="az" aria-pressed="true">A–Z</button><button data-s="up">Strongest</button><button data-s="dn">Weakest</button></div>
    </div>
    <div class="fxhead"><span>Currency</span><span>1 USD buys</span><span>Today · This year</span></div>
    <div class="fxlist" id="fxList"></div>
    <p class="note" id="fxNote">Rates per 1 US dollar. "This year" shows how the currency has moved against the dollar since 1 January. Not for trading.</p>
  </div>
</section>

<!-- ============ Back end sign-in ============ -->
<section class="drawer" id="adm" role="dialog" aria-modal="true" aria-labelledby="admT" aria-hidden="true">
  <div class="lhead"><span class="grab"></span><h2 id="admT">Back end<small id="admS">Newsroom and analytics for the a54 team</small></h2><button class="x" id="closeA" aria-label="Close">×</button></div>
  <div class="dbody">
    <div id="admOut">
      <div class="admhero"><img src="/a54-logo-white.png" alt="a54"><p>Sign in to write and schedule stories, ask Gemini for drafts, upload images and audio, and see who is reading.</p></div>
      <form class="admform" id="admForm" autocomplete="on">
        <label><span>Username</span><input id="admU" name="username" autocomplete="username" required></label>
        <label><span>Password</span><input id="admP" name="password" type="password" autocomplete="current-password" required></label>
        <p class="admerr" id="admErr" role="alert" hidden></p>
        <button class="admgo" id="admGo" type="submit">Sign in</button>
      </form>
      <p class="note">Only the a54 editorial team has access. Visitors can't see drafts or analytics.</p>
    </div>
    <div id="admIn" hidden>
      <div class="admwho"><span class="av" id="admAv">ED</span><div><b id="admName">Editor</b><span>Signed in to the a54 back end</span></div><button class="admout" id="admLogout" type="button">Sign out</button></div>
      <div class="stats" id="admStats"></div>
      <div class="admgrid">
        <a class="admcard" href="/admin/editorial" data-nav="/admin/editorial"><b>Stories</b><span>Write, edit, schedule and publish</span></a>
        <a class="admcard" href="/admin/editorial" data-nav="/admin/editorial"><b>Write with Gemini</b><span>Describe a story and get a draft</span></a>
        <a class="admcard" href="/admin/analytics" data-nav="/admin/analytics"><b>Analytics</b><span>Views, reads, shares and listens</span></a>
        <a class="admcard" href="/news" data-nav="/news"><b>Live newsroom</b><span>See the site as readers do</span></a>
      </div>
    </div>
  </div>
</section>

<!-- ============ TikTok video player (full screen) ============ -->
<div class="tkv" id="tkv" role="dialog" aria-modal="true" aria-label="TikTok video" aria-hidden="true">
  <div class="tkvtop">
    <button class="tkvb" id="tkvX" aria-label="Close video"><svg viewBox="0 0 24 24"><path d="M6 6l12 12M18 6L6 18"/></svg></button>
    <div class="tkvwho"><b id="tkvA"></b><span id="tkvN"></span></div>
    <a class="tkvb tkvopen" id="tkvOpen" href="https://www.tiktok.com" target="_blank" rel="noopener">Open in TikTok</a>
  </div>
  <div class="tkvframe" id="tkvFrame"></div>
  <button class="tkvnav up" id="tkvPrev" aria-label="Previous video"><svg viewBox="0 0 24 24"><path d="M6 15l6-6 6 6"/></svg></button>
  <button class="tkvnav dn" id="tkvNext" aria-label="Next video"><svg viewBox="0 0 24 24"><path d="M6 9l6 6 6-6"/></svg></button>
</div>

<!-- ============ stock player ============ -->
<div class="player" id="player" role="dialog" aria-modal="true" aria-labelledby="plT" aria-hidden="true">
  <div class="bgart" id="plArt"></div>
  <div class="ptop"><button id="plClose" aria-label="Close"><svg viewBox="0 0 24 24"><path d="M6 9l6 6 6-6"/></svg></button><span id="plTop">Now viewing</span><span style="width:44px"></span></div>
  <div class="plchart" id="plChart" aria-hidden="true"></div>
  <div class="pmain">
    <span class="cat" id="plCat"></span>
    <h3 id="plT"></h3>
    <span class="meta" id="plMeta"></span>
    <div class="pbig" id="plPx"></div>
    <input class="seek" id="seek" type="range" min="0" max="29" value="29" aria-label="Scrub the last 30 days">
    <div class="times"><span id="tNow"></span><span id="tEnd">Today</span></div>
    <div class="ctr">
      <button class="hbtn" id="plFav" aria-label="Add to watchlist">★</button>
      <button class="skip" id="back1" aria-label="One day back">−1d</button>
      <button class="pbtn" id="plPlay" aria-label="Replay the month"><svg viewBox="0 0 24 24" id="plIcon"><path d="M8 5v14l11-7z"/></svg></button>
      <button class="skip" id="fwd1" aria-label="One day forward">+1d</button>
      <button class="hbtn" id="plAdd" aria-label="Add to portfolio"><svg viewBox="0 0 24 24"><path d="M12 5v14M5 12h14"/></svg></button>
    </div>
    <div class="placts"><button class="plsave" id="plSave" type="button"><svg viewBox="0 0 24 24"><path d="M4 19h16"/><path d="M5 15l4-5 3 3 6-7"/></svg>Save chart for WhatsApp</button><button class="plcmp" id="plCmp" type="button"><svg viewBox="0 0 24 24"><path d="M3 17l5-6 4 3 4-7 5 5"/><path d="M3 20l6-3 4 2 8-5" opacity=".55"/></svg>Compare</button></div>
  </div>
</div>

<!-- ============ mini live bar ============ -->
<div class="mini" id="mini" role="region" aria-label="Live markets">
  <button class="mo" id="miniOpen"><span class="mic" id="miniIc">LIVE</span><span><b id="miniT"></b><small id="miniS"></small></span></button>
  <button class="pbtn" id="miniPlay" aria-label="Pause live prices"><svg viewBox="0 0 24 24" id="miniIcon"><path d="M7 5h4v14H7zM13 5h4v14h-4z"/></svg></button>
  <button class="mx" id="miniX" aria-label="Stop live prices">×</button>
</div>

<!-- ============ story reader ============ -->
<article class="reader" id="reader" role="dialog" aria-modal="true" aria-labelledby="rT" aria-hidden="true">
  <div class="rhero"><div class="bgart" id="rArt"></div><div class="rhead"><span class="cat" id="rCat"></span><h3 id="rT"></h3><span class="meta" id="rMeta"></span><button class="rimg" id="rImg" type="button"><svg viewBox="0 0 24 24"><rect x="3.5" y="3.5" width="17" height="17" rx="3"/><circle cx="9" cy="9" r="1.8"/><path d="M20.5 15l-5-5L5 20.5"/></svg>Save story image</button></div></div>
  <div class="rlisten" id="rListen"><button class="pbtn" id="vPlay" aria-label="Listen to this story"><svg viewBox="0 0 24 24" id="vIcon"><path d="M8 5v14l11-7z"/></svg></button>
    <div class="vinfo"><b>Listen to this story</b><span id="vTime">a54 newsreader voice-over</span><div class="vbar"><i id="vProg"></i></div></div></div>
  <div class="rbody" id="rBody"></div>
</article>
<div class="rtop"><button id="rClose" aria-label="Close story"><svg viewBox="0 0 24 24"><path d="M15 6l-6 6 6 6"/></svg></button><button id="rSave" aria-label="Save story">♥</button><a id="rWa" class="wab" href="https://wa.me/" target="_blank" rel="noopener" aria-label="Share on WhatsApp"><svg viewBox="0 0 24 24" class="wai"><path d="M12 3a9 9 0 0 0-7.8 13.5L3 21l4.6-1.2A9 9 0 1 0 12 3z"/><path d="M9 8.5c.2-.4.5-.5.8-.5h.5c.2 0 .4.1.5.4l.7 1.6c.1.2 0 .5-.1.6l-.5.6c.6 1.1 1.4 1.9 2.5 2.5l.6-.5c.2-.2.4-.2.6-.1l1.6.7c.3.1.4.3.4.5v.5c0 .3-.1.6-.5.8-.6.4-1.5.5-2.4.2-2.2-.8-4-2.6-4.8-4.8-.3-.9-.2-1.8.2-2.4z" class="wap"/></svg></a><button id="rShare" aria-label="Make a story image"><svg viewBox="0 0 24 24"><path d="M12 15V3M7 8l5-5 5 5"/><path d="M5 12v7a2 2 0 0 0 2 2h10a2 2 0 0 0 2-2v-7"/></svg></button></div>


<!-- ============ share modal + toast ============ -->
<div class="shm" id="shm" role="dialog" aria-modal="true" aria-labelledby="shT" aria-hidden="true">
  <div class="shc">
    <h4><span id="shT">Story image</span><button class="x" id="shX" aria-label="Close">×</button></h4>
    <div class="shp"><img id="shImg" alt="Story image preview"><span class="shspin" aria-hidden="true"></span></div>
    <button class="shsave" id="shSave" type="button"><svg viewBox="0 0 24 24"><path d="M12 4v11M7 10l5 5 5-5"/><path d="M5 20h14"/></svg><span id="shSaveT">Save image</span></button>
    <div class="shb"><button id="shCopy">Copy caption</button><a class="wa" id="shWa" href="https://wa.me/" target="_blank" rel="noopener">WhatsApp</a></div>
    <p class="shs" id="shS">1080 × 1920 · on a phone you can also press and hold the picture</p>
  </div>
</div>
<div class="shm fxp" id="fxp" role="dialog" aria-modal="true" aria-labelledby="fxpT" aria-hidden="true">
  <div class="shc fxpc">
    <h4><span id="fxpT">Which currencies?</span><button class="x" id="fxpX" aria-label="Close">×</button></h4>
    <p class="fxpn" id="fxpN" aria-live="polite"></p>
    <label class="srch"><svg viewBox="0 0 24 24"><circle cx="11" cy="11" r="7"/><path d="M20 20l-4-4"/></svg><input id="fxpQ" type="search" placeholder="Search currency or country" aria-label="Search currencies"></label>
    <div class="fxpl" id="fxpL" role="group" aria-label="Currencies"></div>
    <div class="fxpa"><button type="button" id="fxpClear">Clear</button><button type="button" class="shsave" id="fxpGo">Make image</button></div>
  </div>
</div>
<!-- ============ website tour (10 slides) ============ -->
<div class="atour" id="atour" role="dialog" aria-modal="true" aria-label="a54 website tour" aria-hidden="true">
  <div class="atbox">
    <div class="attop"><div class="atbars" id="atBars"></div><button class="atskip" id="atSkip" type="button">Skip tour</button></div>
    <div class="atview" id="atView">
      <section class="ats"><div class="atart a1"><svg class="amap" id="atMap" viewBox="-20 -6 860 760" aria-hidden="true"></svg><img class="alogo" src="/a54-logo-gold.png" alt=""></div>
        <div class="attxt"><span class="k">Welcome</span><h2>This is <em>a54</em>, Africa's markets in one place</h2><p>54 countries, 15 stock exchanges, currencies, news and tools. Here is a quick look around. It takes under a minute.</p></div></section>
      <section class="ats"><div class="atart a2"><div class="arow r1" id="atTk1"></div><div class="arow r2" id="atTk2"></div><div class="arow r3" id="atTk3"></div></div>
        <div class="attxt"><span class="k">Live tickers</span><h2>Prices that <em>keep moving</em></h2><p>Stock prices run along the top of the home page and headlines along the bottom. Green arrows pulse when a price is rising.</p></div></section>
      <section class="ats"><div class="atart a3"><div class="agrid" id="atEx"></div></div>
        <div class="attxt"><span class="k">Markets</span><h2>15 exchanges, <em>every listed stock</em></h2><p>Open Markets to see each exchange, from the JSE to the NGX and LuSE. Tap any stock for its price, its move today and its 30-day chart.</p></div></section>
      <section class="ats"><div class="atart a4"><svg viewBox="0 0 320 200" class="achart" aria-hidden="true"><defs><linearGradient id="atFill" x1="0" x2="0" y1="0" y2="1"><stop offset="0" stop-color="#34d399" stop-opacity=".45"/><stop offset="1" stop-color="#34d399" stop-opacity="0"/></linearGradient></defs>
          <path class="afill" d="M10 150 L40 138 L70 146 L100 120 L130 128 L160 96 L190 104 L220 70 L250 82 L280 46 L310 54 L310 190 L10 190Z" fill="url(#atFill)"/>
          <path class="aline" d="M10 150 L40 138 L70 146 L100 120 L130 128 L160 96 L190 104 L220 70 L250 82 L280 46 L310 54"/>
          <g class="amk hi"><circle cx="280" cy="46" r="7"/><text x="280" y="30">High</text></g><g class="amk lo"><circle cx="10" cy="150" r="7"/><text x="22" y="172">Low</text></g></svg>
          <span class="asave">⬇ Save chart for WhatsApp</span></div>
        <div class="attxt"><span class="k">Stock charts</span><h2>See the trend, <em>share the chart</em></h2><p>Each stock has a 30-day chart with its high and low marked. Save it as a JPEG with the date and time, ready for WhatsApp.</p></div></section>
      <section class="ats"><div class="atart a5"><div class="aconv"><div class="aside"><small>You have</small><b>$100</b></div><span class="aswap">⇄</span><div class="aside"><small>You get</small><b id="atFxV">1,735</b><em id="atFxC">ZAR</em></div></div>
          <div class="afxrows" id="atFxRows"></div></div>
        <div class="attxt"><span class="k">Exchange rates</span><h2>The dollar against <em>42 currencies</em></h2><p>Convert any amount, see which currencies are strongest this year, and search by country. It is in the menu under Exchange rates.</p></div></section>
      <section class="ats"><div class="atart a6"><div class="aphone"><div class="acard" id="atCard"><img src="/a54-logo-gold.png" alt=""><b>US dollar vs Africa</b></div></div><span class="awa">✓ WhatsApp</span><div class="achips" id="atChips"></div></div>
        <div class="attxt"><span class="k">Share rates</span><h2>Your rates as a <em>9:16 picture</em></h2><p>Pick 5 to 10 currencies and a54 makes a phone-sized JPEG with the a54 logo, the date and today's moves, ready for your WhatsApp Status.</p></div></section>
      <section class="ats"><div class="atart a7"><div class="anews" id="atNews"></div></div>
        <div class="attxt"><span class="k">Newsroom</span><h2>Market news, <em>read or listen</em></h2><p>Fresh stories on African business and markets. Read them, listen to them, or save a branded story picture to share.</p></div></section>
      <section class="ats"><div class="atart a8" id="atSeries"><span class="aday" id="atDay">Day 1 of 21</span></div>
        <div class="attxt"><span class="k">Learn</span><h2>The 21-Day <em>African Investor Series</em></h2><p>One simple lesson a day on how stocks, shares and African exchanges work, from Carl Joshua Ncube. Find it in News.</p></div></section>
      <section class="ats"><div class="atart a9"><div class="astrip" id="atStrip"></div></div>
        <div class="attxt"><span class="k">Library</span><h2>Business news <em>in short videos</em></h2><p>The Library has the latest African business-news clips. Swipe through them and play them full screen.</p></div></section>
      <section class="ats"><div class="atart a10"><div class="aorb"><span class="ahub"><img src="/a54-logo-gold.png" alt=""></span><i style="--a:0deg;--c:#3b82f6">📊</i><i style="--a:72deg;--c:#22c55e">🗺️</i><i style="--a:144deg;--c:#a855f7">🌍</i><i style="--a:216deg;--c:#ec4899">🏠</i><i style="--a:288deg;--c:#f59e0b">⭐</i></div></div>
        <div class="attxt"><span class="k">Tools &amp; you</span><h2>Tools, watchlist <em>and live mode</em></h2><p>Use the stock screener, the Africa map, 54 country profiles and the mortgage calculator. Star stocks for your watchlist, and tap Go live for streaming prices.</p></div></section>
    </div>
    <div class="atnav"><span class="atn" id="atNum">1 / 10</span>
      <button class="atback" id="atBack" type="button" aria-label="Previous slide"><svg viewBox="0 0 24 24"><path d="M15 6l-6 6 6 6"/></svg></button>
      <button class="atnext" id="atNext" type="button">Next</button></div>
  </div>
</div>
<!-- ============ compare stocks ============ -->
<div class="cmpm" id="cmpm" role="dialog" aria-modal="true" aria-labelledby="cmpT" aria-hidden="true">
  <div class="cmpbox">
    <header class="cmph"><div><h3 id="cmpT">Compare stocks</h3><p id="cmpSub">% change over the last 30 days</p></div><button class="x" id="cmpX" aria-label="Close">×</button></header>
    <div class="cmpchips" id="cmpChips" aria-label="Chosen stocks"></div>
    <div class="cmpchart" id="cmpChart"></div>
    <div class="cmptip" id="cmpTip" hidden></div>
    <div class="cmpbar"><button type="button" id="cmpReplay"><svg viewBox="0 0 24 24"><path d="M4 12a8 8 0 1 0 2.4-5.7L4 8.6"/><path d="M4 4v4.6h4.6"/></svg>Replay</button><span id="cmpHint">Tap or drag on the chart to read each day</span></div>
    <div class="cmpadd"><label class="srch"><svg viewBox="0 0 24 24"><circle cx="11" cy="11" r="7"/><path d="M20 20l-4-4"/></svg><input id="cmpQ" type="search" placeholder="Add a stock: name, ticker or exchange" aria-label="Search stocks to compare"></label><div class="cmpres" id="cmpRes" role="listbox" aria-label="Stocks"></div></div>
  </div>
</div>
<div class="toast" id="toast" role="status" aria-live="polite"></div>

`;
