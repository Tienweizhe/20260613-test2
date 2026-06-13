/* 奶霜物所 — 會員：登入/註冊 AuthPage、會員中心 AccountPage。含訂單狀態設定（共用） */

const ORDER_STATUS = {
  pending:   { zh: "待出貨", cls: "st-pending" },
  shipped:   { zh: "已出貨", cls: "st-shipped" },
  completed: { zh: "已完成", cls: "st-done" },
  cancelled: { zh: "已取消", cls: "st-cancel" },
};
const ORDER_FLOW = ["pending", "shipped", "completed", "cancelled"];
function fmtDate(ts) {
  const d = new Date(ts);
  const p = (n) => String(n).padStart(2, "0");
  return `${d.getFullYear()}/${p(d.getMonth() + 1)}/${p(d.getDate())} ${p(d.getHours())}:${p(d.getMinutes())}`;
}
function StatusTag({ status }) {
  const s = ORDER_STATUS[status] || ORDER_STATUS.pending;
  return <span className={cx("status-tag", s.cls)}>{s.zh}</span>;
}

/* ====================== 登入 / 註冊 ====================== */
function AuthPage({ mode: initMode, onNav, onToast, onLogin, onRegister }) {
  const [mode, setMode] = useState(initMode === "register" ? "register" : "login");
  const [f, setF] = useState({ email: "", password: "", name: "", phone: "" });
  const [err, setErr] = useState("");
  const set = (k) => (e) => { setF(s => ({ ...s, [k]: e.target.value })); setErr(""); };
  useEffect(() => { window.scrollTo({ top: 0 }); }, []);

  const submit = (e) => {
    e && e.preventDefault();
    if (!/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(f.email)) { setErr("請輸入有效的 Email"); return; }
    if (f.password.length < 4) { setErr("密碼至少 4 個字元"); return; }
    if (mode === "register" && f.name.trim().length < 2) { setErr("請輸入你的名字"); return; }
    const res = mode === "login" ? onLogin({ email: f.email, password: f.password })
                                 : onRegister({ email: f.email, name: f.name, password: f.password, phone: f.phone });
    if (!res.ok) { setErr(res.msg); return; }
    onToast(mode === "login" ? "歡迎回來" : "註冊成功，歡迎加入");
    onNav({ name: "account" });
  };

  return (
    <main className="auth-page">
      <div className="auth-card">
        <div className="brand" style={{ alignItems: "center", marginBottom: 8 }}>
          <span className="brand-zh" style={{ fontSize: 26 }}>奶霜物所</span>
          <span className="brand-lat">Naisō Studio</span>
        </div>
        <div className="auth-tabs">
          <button data-active={mode === "login"} onClick={() => { setMode("login"); setErr(""); }}>登入</button>
          <button data-active={mode === "register"} onClick={() => { setMode("register"); setErr(""); }}>註冊</button>
        </div>
        <form onSubmit={submit}>
          {mode === "register" && (
            <div className="field"><label>名字</label><input value={f.name} onChange={set("name")} placeholder="王小明" /></div>
          )}
          <div className="field"><label>Email</label><input type="email" value={f.email} onChange={set("email")} placeholder="you@example.com" autoComplete="email" /></div>
          <div className="field"><label>密碼</label><input type="password" value={f.password} onChange={set("password")} placeholder="至少 4 個字元" autoComplete={mode === "login" ? "current-password" : "new-password"} /></div>
          {mode === "register" && (
            <div className="field"><label>手機（選填）</label><input value={f.phone} onChange={set("phone")} placeholder="0912 345 678" /></div>
          )}
          {err && <div className="auth-err">{err}</div>}
          <button type="submit" className="btn btn-primary btn-lg btn-block" style={{ marginTop: 8 }}>
            {mode === "login" ? "登入" : "建立帳號"}
          </button>
        </form>
        <p className="auth-alt">
          {mode === "login" ? <>還沒有帳號？<a onClick={() => { setMode("register"); setErr(""); }}>立即註冊</a></>
                            : <>已經是會員？<a onClick={() => { setMode("login"); setErr(""); }}>前往登入</a></>}
        </p>
        <button className="auth-back" onClick={() => onNav({ name: "home" })}>← 回到商店</button>
        <p className="auth-note">這是示範用的本機帳號系統，資料僅儲存在你的瀏覽器，請勿使用真實密碼。</p>
      </div>
    </main>
  );
}

/* ====================== 會員中心 ====================== */
function AccountPage({ user, orders, onNav, onToast, onLogout, onUpdate }) {
  const [tab, setTab] = useState("orders");
  const [edit, setEdit] = useState(false);
  const [pf, setPf] = useState({ name: user.name, phone: user.phone || "" });
  const [addr, setAddr] = useState(() => (user.addresses && user.addresses[0]) || { name: user.name, phone: user.phone || "", city: "台北市", address: "" });
  useEffect(() => { window.scrollTo({ top: 0 }); }, [tab]);

  const saveProfile = () => { onUpdate({ name: pf.name.trim() || user.name, phone: pf.phone.trim() }); setEdit(false); onToast("已更新個人資料"); };
  const saveAddr = () => { onUpdate({ addresses: [addr] }); onToast("已儲存常用地址"); };

  const spent = orders.filter(o => o.status !== "cancelled").reduce((s, o) => s + (o.totals ? o.totals.total : 0), 0);

  return (
    <main className="listing account">
      <div className="container">
        <div className="account-hero">
          <div>
            <div className="eyebrow" style={{ marginBottom: 12 }}>My Account</div>
            <h1 style={{ fontSize: "clamp(28px,3.4vw,42px)" }}>你好，{user.name}</h1>
            <p className="muted" style={{ marginTop: 8 }}>{user.email}</p>
          </div>
          <button className="btn btn-ghost" onClick={() => { onLogout(); onToast("已登出"); onNav({ name: "home" }); }}>登出</button>
        </div>

        <div className="account-stats">
          <div className="ac-stat"><span className="acn">{orders.length}</span><span className="acl">筆訂單</span></div>
          <div className="ac-stat"><span className="acn">{NT(spent)}</span><span className="acl">累積消費</span></div>
          <div className="ac-stat"><span className="acn">{orders.filter(o => o.status === "pending" || o.status === "shipped").length}</span><span className="acl">進行中</span></div>
        </div>

        <div className="admin-tabs" style={{ marginTop: 30 }}>
          <button className="atab" data-active={tab === "orders"} onClick={() => setTab("orders")}>我的訂單</button>
          <button className="atab" data-active={tab === "profile"} onClick={() => setTab("profile")}>個人資料</button>
          <button className="atab" data-active={tab === "address"} onClick={() => setTab("address")}>常用地址</button>
        </div>

        {tab === "orders" && (
          orders.length === 0 ? (
            <div className="empty-cart" style={{ padding: "80px 0" }}>
              <div className="ec-ic"><Icon.bag /></div>
              <p style={{ fontWeight: 500, color: "var(--ink)" }}>還沒有訂單</p>
              <button className="btn btn-primary" style={{ marginTop: 20 }} onClick={() => onNav({ name: "list", cat: "all" })}>開始選購</button>
            </div>
          ) : (
            <div className="order-list">
              {orders.map(o => <OrderCard key={o.id} o={o} />)}
            </div>
          )
        )}

        {tab === "profile" && (
          <div className="panel-card">
            <div className="field-row">
              <div className="field"><label>名字</label><input value={edit ? pf.name : user.name} disabled={!edit} onChange={e => setPf(s => ({ ...s, name: e.target.value }))} /></div>
              <div className="field"><label>手機</label><input value={edit ? pf.phone : (user.phone || "—")} disabled={!edit} onChange={e => setPf(s => ({ ...s, phone: e.target.value }))} /></div>
            </div>
            <div className="field"><label>Email（不可變更）</label><input value={user.email} disabled /></div>
            <div style={{ display: "flex", gap: 12, marginTop: 8 }}>
              {edit ? <><button className="btn btn-primary" onClick={saveProfile}>儲存</button><button className="btn btn-ghost" onClick={() => { setEdit(false); setPf({ name: user.name, phone: user.phone || "" }); }}>取消</button></>
                    : <button className="btn btn-soft" onClick={() => setEdit(true)}>編輯資料</button>}
            </div>
          </div>
        )}

        {tab === "address" && (
          <div className="panel-card">
            <div className="field-row">
              <div className="field"><label>收件人</label><input value={addr.name} onChange={e => setAddr(s => ({ ...s, name: e.target.value }))} /></div>
              <div className="field"><label>手機</label><input value={addr.phone} onChange={e => setAddr(s => ({ ...s, phone: e.target.value }))} /></div>
            </div>
            <div className="field-row">
              <div className="field"><label>縣市</label><select value={addr.city} onChange={e => setAddr(s => ({ ...s, city: e.target.value }))}>{["台北市","新北市","桃園市","台中市","台南市","高雄市","新竹市","其他"].map(c => <option key={c}>{c}</option>)}</select></div>
              <div className="field"><label>詳細地址</label><input value={addr.address} onChange={e => setAddr(s => ({ ...s, address: e.target.value }))} placeholder="大安區溫州街 3 巷 5 號" /></div>
            </div>
            <button className="btn btn-primary" onClick={saveAddr}>儲存地址</button>
            <p className="faint" style={{ fontSize: 13, marginTop: 12 }}>儲存後，結帳時會自動帶入這組地址。</p>
          </div>
        )}
      </div>
    </main>
  );
}

/* 共用：訂單卡（會員端，可展開） */
function OrderCard({ o, defaultOpen }) {
  const [open, setOpen] = useState(!!defaultOpen);
  const count = o.items.reduce((s, it) => s + it.qty, 0);
  return (
    <div className="order-card" data-open={open}>
      <div className="oc-head" onClick={() => setOpen(v => !v)}>
        <div className="oc-id">
          <span className="oc-no">#{o.id}</span>
          <span className="faint" style={{ fontSize: 12.5 }}>{fmtDate(o.createdAt)}</span>
        </div>
        <div className="oc-mid">
          <div style={{ display: "flex", gap: -8 }}>
            {o.items.slice(0, 3).map((it, i) => <span key={i} className="oc-th" style={{ background: it.tint, marginLeft: i ? -10 : 0 }} />)}
          </div>
          <span className="faint" style={{ fontSize: 13 }}>{count} 件商品</span>
        </div>
        <div className="oc-right">
          <StatusTag status={o.status} />
          <span className="oc-total">{NT(o.totals ? o.totals.total : 0)}</span>
          <Icon.plus className="oc-ic" />
        </div>
      </div>
      <div className="oc-body">
        <div className="oc-body-inner">
          {o.items.map((it, i) => (
            <div className="oc-line" key={i}>
              <span className="oc-sw" style={{ background: it.tint }} />
              <div><div className="oc-name">{it.name}</div><div className="faint" style={{ fontSize: 12.5 }}>{it.color} · {it.size}</div></div>
              <span className="faint">×{it.qty}</span>
              <span className="oc-lp">{NT(it.price * it.qty)}</span>
            </div>
          ))}
          {o.customer && <div className="oc-ship">配送至 · {o.customer.name}　{o.customer.city}{o.customer.address}　{o.customer.phone}</div>}
        </div>
      </div>
    </div>
  );
}

Object.assign(window, { AuthPage, AccountPage, OrderCard, StatusTag, ORDER_STATUS, ORDER_FLOW, fmtDate });
