/* 奶霜物所 — 資訊頁：服務中心 ServicePage、關於 AboutPage */

/* ====================== 服務中心 ====================== */
function ServicePage({ onNav }) {
  const [openFaq, setOpenFaq] = useState("f1");
  useEffect(() => { window.scrollTo({ top: 0 }); }, []);

  const cards = [
    { ic: "truck", t: "運送方式", d: "滿 NT$1,500 免運。宅配 2–4 個工作天、超商取貨 3–5 天，門市可隔日自取。" },
    { ic: "heart", t: "退換貨", d: "提供 14 天鑑賞期。商品未使用、包裝完整即可申請退換，我們負擔退貨運費一次。" },
    { ic: "leaf", t: "保養諮詢", d: "每件物件都附保養說明。陶瓷、亞麻、木作的清潔與保存，都可來信由我們協助。" },
    { ic: "gift", t: "禮品包裝", d: "加購 NT$80，附牛皮紙盒、棉繩與手寫卡片，可指定贈言、直送收禮人。" },
  ];

  const shipping = [
    ["宅配到府", "黑貓宅急便", "2–4 個工作天", "NT$120 / 滿 1,500 免運"],
    ["超商取貨", "全家 · 7-11", "3–5 個工作天", "免運"],
    ["門市自取", "台北溫州街門市", "隔日可取", "免運"],
    ["海外配送", "EMS 國際郵件", "7–14 個工作天", "依重量計價"],
  ];

  const care = [
    { t: "陶瓷器物", d: "可微波與洗碗機，避免驟冷驟熱。手工釉面色差為正常現象，是它的溫度。" },
    { t: "亞麻織品", d: "30°C 以下冷水洗滌，低溫烘乾或陰乾，避免漂白。越洗越柔軟。" },
    { t: "木作餐具", d: "手洗擦乾，請勿浸泡或進洗碗機。定期上木蠟油保養可延長壽命。" },
    { t: "香氛蠟燭", d: "首次點燃待蠟面全融，每次修剪燭芯至 0.5cm，避免黑煙與隧道。" },
  ];

  const faqs = [
    { k: "f1", q: "下單後多久會出貨？", a: "現貨商品於 1–2 個工作天內出貨，預購品會在商品頁標註預計到貨時間。出貨後將以 Email 與簡訊通知物流單號。" },
    { k: "f2", q: "可以開立統一發票嗎？", a: "可以。結帳時於備註填寫公司抬頭與統編，我們將開立電子發票寄至您的信箱。" },
    { k: "f3", q: "商品有保固嗎？", a: "非人為損壞的瑕疵，收到後 7 天內可免費退換。手作物件的天然色差、紋理不在瑕疵範圍。" },
    { k: "f4", q: "如何申請退換貨？", a: "至「會員 → 訂單」點選退換，或來信 hello@naiso.tw 告知訂單編號，我們會安排逆物流到府收件。" },
    { k: "f5", q: "提供批發或客製嗎？", a: "歡迎咖啡廳、選物店與品牌合作。請至下方「批發合作」來信，我們會提供批發價目與最小訂購量。" },
  ];

  return (
    <main className="listing">
      <div className="container">
        <div className="breadcrumb"><a onClick={() => onNav({ name: "home" })}>首頁</a><Icon.arrow style={{ width: 12, height: 12 }} /><span>服務中心</span></div>
        <div className="list-hero">
          <div className="eyebrow" style={{ marginBottom: 16 }}>Customer Care</div>
          <h1>服務中心</h1>
          <p className="sub">從下單、配送到日後的保養，我們希望這段關係能像物件本身一樣，溫潤而長久。</p>
        </div>

        <div className="info-cards">
          {cards.map((c, i) => (
            <Reveal key={i} delay={i * 60} className="info-card">
              <span className="info-ic">{Icon[c.ic]({})}</span>
              <h3>{c.t}</h3>
              <p>{c.d}</p>
            </Reveal>
          ))}
        </div>

        {/* 運送 */}
        <section className="section">
          <div className="section-head"><div><div className="eyebrow" style={{ marginBottom: 14 }}>Shipping</div><h2>運送與費用</h2></div></div>
          <div className="info-table">
            <div className="it-row it-head"><span>方式</span><span>物流</span><span>工作天</span><span>運費</span></div>
            {shipping.map((r, i) => (
              <div className="it-row" key={i}>{r.map((cell, j) => <span key={j}>{cell}</span>)}</div>
            ))}
          </div>
        </section>

        {/* 保養 */}
        <section className="section" style={{ paddingTop: 0 }}>
          <div className="section-head"><div><div className="eyebrow" style={{ marginBottom: 14 }}>Care Guide</div><h2>保養指南</h2><p className="sub">好好對待，它們會陪你更久。</p></div></div>
          <div className="care-grid">
            {care.map((c, i) => (
              <Reveal key={i} delay={i * 50} className="care-item">
                <span className="care-n">{String(i + 1).padStart(2, "0")}</span>
                <div><div className="care-t">{c.t}</div><p>{c.d}</p></div>
              </Reveal>
            ))}
          </div>
        </section>

        {/* FAQ */}
        <section className="section" style={{ paddingTop: 0 }}>
          <div className="section-head"><div><div className="eyebrow" style={{ marginBottom: 14 }}>FAQ</div><h2>常見問題</h2></div></div>
          <div style={{ maxWidth: 760 }}>
            {faqs.map(f => (
              <div key={f.k} className="acc" data-open={openFaq === f.k}>
                <div className="acc-head" onClick={() => setOpenFaq(openFaq === f.k ? "" : f.k)}>{f.q}<Icon.plus className="ic" /></div>
                <div className="acc-body"><div className="acc-body-inner">{f.a}</div></div>
              </div>
            ))}
          </div>
        </section>

        <Reveal className="band" style={{ marginBottom: "var(--section-pad)" }}>
          <div className="eyebrow">還有疑問？</div>
          <blockquote style={{ fontSize: "clamp(22px,2.6vw,34px)" }}>我們是真人，也愛聊物件。寫信給我們，通常一個工作天內回覆。</blockquote>
          <div style={{ marginTop: 26, display: "flex", gap: 12, flexWrap: "wrap" }}>
            <a className="btn btn-soft" href="mailto:hello@naiso.tw" style={{ background: "var(--bg)", color: "var(--ink)" }}>hello@naiso.tw</a>
            <button className="btn" style={{ border: "1px solid color-mix(in oklch, var(--bg) 40%, transparent)", color: "var(--bg)" }} onClick={() => onNav({ name: "about" })}>關於我們</button>
          </div>
        </Reveal>
      </div>
    </main>
  );
}

/* ====================== 關於 ====================== */
function AboutPage({ onNav }) {
  useEffect(() => { window.scrollTo({ top: 0 }); }, []);

  const values = [
    { n: "01", t: "職人手作", d: "與台灣、日本的小型工坊合作，保留每雙手的溫度與不完美。" },
    { n: "02", t: "永續材質", d: "天然亞麻、FSC 木材與大豆蠟，從選料到包裝都對環境溫柔。" },
    { n: "03", t: "終身保養", d: "提供保養諮詢與維修服務，讓一件好物陪你走得更久。" },
  ];

  return (
    <main className="listing">
      <div className="container">
        <div className="breadcrumb"><a onClick={() => onNav({ name: "home" })}>首頁</a><Icon.arrow style={{ width: 12, height: 12 }} /><span>關於</span></div>
        <div className="list-hero">
          <div className="eyebrow" style={{ marginBottom: 16 }}>Our Story</div>
          <h1>關於奶霜物所</h1>
          <p className="sub">2021 年，從一張舊木桌與一只缺了角的馬克杯開始。</p>
        </div>

        {/* 品牌故事 */}
        <section className="section" style={{ paddingTop: 20 }}>
          <div className="feature">
            <Reveal className="feature-media"><Ph id="about_story" tint="oklch(0.80 0.05 52)" label="Founder · Studio" tag="品牌照 · 拖入照片" /></Reveal>
            <div className="feature-body">
              <div className="eyebrow" style={{ marginBottom: 16 }}>品牌故事</div>
              <h2>把日子，<br/>過得有重量。</h2>
              <p>主理人林品妧曾在快節奏的廣告業工作，直到某個加班的深夜，她發現自己竟想念家裡那只手感厚實的舊杯子。那一刻她明白，讓人安定的從來不是更多，而是更對的物件。</p>
              <p style={{ marginTop: 16 }}>於是有了奶霜物所——一間替日常選物的店。我們走訪工坊、親手試用，留下那些耐看、耐用、值得長久相伴的東西，希望它們能為你平凡的午後，添上一點溫潤的重量。</p>
            </div>
          </div>
        </section>

        {/* 理念 */}
        <section className="section" style={{ paddingTop: 0 }}>
          <div className="section-head"><div><div className="eyebrow" style={{ marginBottom: 14 }}>What We Believe</div><h2>三件我們堅持的事</h2></div></div>
          <div className="value-grid">
            {values.map((v, i) => (
              <Reveal key={v.n} delay={i * 70} className="value-card">
                <span className="value-n">{v.n}</span>
                <h3>{v.t}</h3>
                <p>{v.d}</p>
              </Reveal>
            ))}
          </div>
        </section>

        {/* 門市 */}
        <section className="section" style={{ paddingTop: 0 }}>
          <div className="feature reverse">
            <Reveal className="feature-media"><Ph id="about_store" tint="oklch(0.82 0.045 60)" label="Taipei Store" tag="門市照 · 拖入照片" /></Reveal>
            <div className="feature-body">
              <div className="eyebrow" style={{ marginBottom: 16 }}>Visit Us</div>
              <h2>溫州街門市</h2>
              <p>藏在大安區的巷弄裡，一棟老公寓的一樓。歡迎來坐坐、摸摸物件，喝杯我們手沖的咖啡。</p>
              <div className="store-meta">
                <div><span className="sm-k">地址</span><span className="sm-v">台北市大安區溫州街 3 巷 5 號</span></div>
                <div><span className="sm-k">營業時間</span><span className="sm-v">週三至週日 12:00–19:00（週一二公休）</span></div>
                <div><span className="sm-k">電話</span><span className="sm-v">02-2362-0000</span></div>
              </div>
            </div>
          </div>
        </section>

        {/* 聯絡 / 批發 */}
        <section className="section" style={{ paddingTop: 0, paddingBottom: "var(--section-pad)" }}>
          <div className="contact-grid">
            <Reveal className="contact-card">
              <h3>聯絡我們</h3>
              <p>商品、訂單或任何想說的話，都歡迎來信。我們通常一個工作天內回覆。</p>
              <a className="link-arrow" href="mailto:hello@naiso.tw" style={{ marginTop: 18 }}>hello@naiso.tw <Icon.arrow /></a>
            </Reveal>
            <Reveal delay={80} className="contact-card alt">
              <h3>批發 · 異業合作</h3>
              <p>歡迎咖啡廳、選物店、旅宿與品牌洽談。提供批發價目、客製刻字與聯名開發。</p>
              <a className="link-arrow" href="mailto:wholesale@naiso.tw" style={{ marginTop: 18, borderColor: "color-mix(in oklch, var(--bg) 40%, transparent)" }}>wholesale@naiso.tw <Icon.arrow /></a>
            </Reveal>
          </div>
        </section>
      </div>
    </main>
  );
}

Object.assign(window, { ServicePage, AboutPage });
