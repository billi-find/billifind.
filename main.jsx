import React, { useEffect, useMemo, useState } from "react";
import { createRoot } from "react-dom/client";
import { onAuthStateChanged, createUserWithEmailAndPassword, signInWithEmailAndPassword, sendPasswordResetEmail, signOut, updateProfile } from "firebase/auth";
import { addDoc, collection, onSnapshot, orderBy, query, serverTimestamp } from "firebase/firestore";
import { auth, db } from "./firebase";
import { MapContainer, TileLayer, Marker, useMapEvents } from "react-leaflet";
import L from "leaflet";
import "leaflet/dist/leaflet.css";
import "./style.css";

delete L.Icon.Default.prototype._getIconUrl;
L.Icon.Default.mergeOptions({
  iconRetinaUrl: "https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.9.4/images/marker-icon-2x.png",
  iconUrl: "https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.9.4/images/marker-icon.png",
  shadowUrl: "https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.9.4/images/marker-shadow.png"
});

function PickLocation({ position, setPosition }) {
  useMapEvents({ click(e) { setPosition([e.latlng.lat, e.latlng.lng]); } });
  return position ? <Marker position={position}/> : null;
}

function App() {
  const [user, setUser] = useState(null);
  const [authReady, setAuthReady] = useState(false);
  const [mode, setMode] = useState("login");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [fullName, setFullName] = useState("");
  const [message, setMessage] = useState("");
  const [posts, setPosts] = useState([]);
  const [filter, setFilter] = useState("All");
  const [showForm, setShowForm] = useState(false);
  const [dark, setDark] = useState(false);
  const [position, setPosition] = useState([22.7, 90.35]);
  const [form, setForm] = useState({ type:"Lost Pet", petType:"Cat", petName:"", age:"", colour:"", features:"", district:"", address:"", contact:"", date:"", details:"", photoUrl:"" });

  useEffect(() => onAuthStateChanged(auth, u => { setUser(u); setAuthReady(true); }), []);
  useEffect(() => {
    const q = query(collection(db, "posts"), orderBy("createdAt", "desc"));
    return onSnapshot(q, snap => setPosts(snap.docs.map(d => ({ id:d.id, ...d.data() }))), err => setMessage("Posts load hoyni: " + err.message));
  }, []);

  const visiblePosts = useMemo(() => posts.filter(p => filter === "All" || p.type === filter), [posts, filter]);
  const setField = (key, value) => setForm(old => ({...old, [key]:value}));

  async function handleAuth(e) {
    e.preventDefault(); setMessage("");
    try {
      if (mode === "register") {
        const cred = await createUserWithEmailAndPassword(auth, email.trim(), password);
        if (fullName.trim()) await updateProfile(cred.user, { displayName: fullName.trim() });
      } else await signInWithEmailAndPassword(auth, email.trim(), password);
      setPassword(""); setMessage("Welcome to BilliFind!");
    } catch (err) { setMessage(authError(err.code)); }
  }

  async function resetPassword() {
    if (!email.trim()) return setMessage("Age email address dao.");
    try { await sendPasswordResetEmail(auth, email.trim()); setMessage("Password reset email pathano hoyeche."); }
    catch (err) { setMessage(authError(err.code)); }
  }

  async function submitPost(e) {
    e.preventDefault(); setMessage("");
    if (!user) return setMessage("Post korte login korte hobe.");
    if (!form.petName.trim() || !form.contact.trim() || !form.district.trim()) return setMessage("Pet name, district ebong contact number dite hobe.");
    try {
      await addDoc(collection(db, "posts"), {
        ...form, location: { lat: position[0], lng: position[1] },
        ownerUid: user.uid, ownerName: user.displayName || user.email,
        createdAt: serverTimestamp(), status: "Active"
      });
      setShowForm(false);
      setForm({ type:"Lost Pet", petType:"Cat", petName:"", age:"", colour:"", features:"", district:"", address:"", contact:"", date:"", details:"", photoUrl:"" });
      setMessage("Post published successfully!");
    } catch (err) { setMessage("Post save hoyni: " + err.message); }
  }

  if (!authReady) return <div className="loading">BilliFind loading…</div>;

  return <div className={dark ? "app dark" : "app"}>
    <header className="topbar">
      <a className="brand" href="#"><span className="brandIcon">🐾</span><span>Billi<span>Find</span><small>Every Pet Deserves to Find Home</small></span></a>
      <nav><a href="#browse">Browse Pets</a><a href="#about">About</a></nav>
      <div className="headActions"><button className="iconBtn" onClick={()=>setDark(!dark)} aria-label="Toggle theme">{dark?"☀️":"🌙"}</button>{user ? <><span className="userLabel">{user.displayName || user.email}</span><button className="outlineBtn" onClick={()=>signOut(auth)}>Log out</button></> : <a className="outlineBtn" href="#account">Login</a>}</div>
    </header>

    <main>
      <section className="hero">
        <div className="heroText"><div className="eyebrow">A safer place for every little friend</div><h1>Help a pet find<br/><em>its way home.</em></h1><p>Lost a pet, found one, or looking to adopt? Connect with caring people across Bangladesh.</p><div className="heroButtons"><button className="primaryBtn" onClick={()=>{setForm(f=>({...f,type:"Lost Pet"}));setShowForm(true)}}>＋ Report a Lost Pet</button><a className="secondaryBtn" href="#browse">Explore Posts</a></div><div className="trustLine">🐾 Community-powered • Made for Bangladesh</div></div>
        <div className="heroArt"><div className="sunBlob"></div><div className="petEmoji">🐱</div><div className="floatTag tagOne">❤️ Find • Help • Reunite</div><div className="floatTag tagTwo">🐾 Every paw matters</div></div>
      </section>

      <section className="stats"><div><b>{posts.length}</b><span>Community posts</span></div><div><b>64</b><span>Districts covered</span></div><div><b>1</b><span>Shared mission</span></div></section>

      <section id="browse" className="section">
        <div className="sectionHead"><div><div className="eyebrow">Community board</div><h2>Pets need your help</h2><p>Browse recent reports and lend a hand.</p></div><button className="primaryBtn" onClick={()=>setShowForm(!showForm)}>＋ Create a post</button></div>
        <div className="filters">{["All","Lost Pet","Found Pet","Adoption","Reunited"].map(x=><button key={x} className={filter===x?"filter active":"filter"} onClick={()=>setFilter(x)}>{x}</button>)}</div>
        {showForm && <div className="formPanel"><div className="formTitle"><h3>Create a pet post</h3><button className="closeBtn" onClick={()=>setShowForm(false)}>✕</button></div>
          {!user ? <div className="notice">Post korte hole age account-e login/register koro. নিচের Account section ব্যবহার করো।</div> :
          <form onSubmit={submitPost} className="postForm">
            <label>Post type<select value={form.type} onChange={e=>setField("type",e.target.value)}><option>Lost Pet</option><option>Found Pet</option><option>Adoption</option><option>Reunited</option></select></label>
            <label>Pet type<select value={form.petType} onChange={e=>setField("petType",e.target.value)}>{["Cat","Dog","Bird","Rabbit","Other"].map(x=><option key={x}>{x}</option>)}</select></label>
            <label>Pet name<input value={form.petName} onChange={e=>setField("petName",e.target.value)} placeholder="e.g. Miku" required/></label>
            <label>Approximate age<input value={form.age} onChange={e=>setField("age",e.target.value)} placeholder="e.g. 1 year"/></label>
            <label>Colour<input value={form.colour} onChange={e=>setField("colour",e.target.value)} placeholder="e.g. White and grey"/></label>
            <label>District<input value={form.district} onChange={e=>setField("district",e.target.value)} placeholder="e.g. Bhola" required/></label>
            <label>Address / area<input value={form.address} onChange={e=>setField("address",e.target.value)} placeholder="Area, road or nearby landmark"/></label>
            <label>Contact number<input value={form.contact} onChange={e=>setField("contact",e.target.value)} placeholder="Phone number" required/></label>
            <label>Date lost / found<input type="date" value={form.date} onChange={e=>setField("date",e.target.value)}/></label>
            <label className="wide">Distinctive features<textarea value={form.features} onChange={e=>setField("features",e.target.value)} placeholder="Special marks, collar, behaviour…"/></label>
            <label className="wide">Additional details<textarea value={form.details} onChange={e=>setField("details",e.target.value)} placeholder="Write anything else people should know…"/></label>
            <label className="wide">Photo URL (optional for now)<input value={form.photoUrl} onChange={e=>setField("photoUrl",e.target.value)} placeholder="Paste a publicly accessible image link"/></label>
            <div className="wide"><b className="mapLabel">Mark the location on the map</b><small>Tap the map to place the pin. Default view is central Bangladesh.</small><div className="mapBox"><MapContainer center={position} zoom={7} scrollWheelZoom={false}><TileLayer attribution='&copy; OpenStreetMap contributors' url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"/><PickLocation position={position} setPosition={setPosition}/></MapContainer></div><small>Selected: {position[0].toFixed(5)}, {position[1].toFixed(5)}</small></div>
            <button className="primaryBtn wide" type="submit">Publish post</button>
          </form>}
        </div>}
        {visiblePosts.length===0 ? <div className="empty"><div>🐾</div><h3>No posts here yet</h3><p>Be the first to share a report and help a pet.</p></div> :
          <div className="postGrid">{visiblePosts.map(p=><article className="petCard" key={p.id}>
            {p.photoUrl ? <img className="petPhoto" src={p.photoUrl} alt={p.petName} onError={e=>e.currentTarget.style.display="none"}/> : <div className="petPlaceholder">{p.petType==="Dog"?"🐶":p.petType==="Bird"?"🐦":p.petType==="Rabbit"?"🐰":"🐱"}</div>}
            <div className="cardBody"><span className={"typePill "+(p.type==="Lost Pet"?"lost":p.type==="Found Pet"?"found":p.type==="Adoption"?"adopt":"reunited")}>{p.type}</span><h3>{p.petName || p.petType}</h3><p>{p.petType}{p.age ? " • "+p.age : ""}{p.colour ? " • "+p.colour : ""}</p><div className="location">📍 {p.address ? p.address+", " : ""}{p.district || "Bangladesh"}</div>{p.features && <p className="detailText">{p.features}</p>}{p.details && <p className="detailText">{p.details}</p>}<div className="cardFooter"><span>By {p.ownerName || "Community member"}</span><a href={p.location ? `https://www.openstreetmap.org/?mlat=${p.location.lat}&mlon=${p.location.lng}#map=15/${p.location.lat}/${p.location.lng}` : `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(p.district||"Bangladesh")}`} target="_blank" rel="noreferrer">View map ↗</a></div><a className="contactLink" href={`tel:${(p.contact||"").replace(/[^+\d]/g,"")}`}>Contact: {p.contact || "Not provided"}</a></div>
          </article>)}</div>}
      </section>

      <section id="account" className="accountSection"><div className="accountCopy"><div className="eyebrow">Join the community</div><h2>Every helping hand<br/>makes a difference.</h2><p>Create an account to share lost and found reports, or help a pet find a new home.</p></div><div className="authCard"><h3>{user?"You're signed in":"Welcome to BilliFind"}</h3>{user?<><p>Signed in as {user.email}</p><button className="outlineBtn" onClick={()=>signOut(auth)}>Log out</button></>:<><div className="authTabs"><button className={mode==="login"?"selected":""} onClick={()=>setMode("login")}>Login</button><button className={mode==="register"?"selected":""} onClick={()=>setMode("register")}>Create account</button></div><form onSubmit={handleAuth}>{mode==="register"&&<label>Full name<input value={fullName} onChange={e=>setFullName(e.target.value)} placeholder="Your name" required/></label>}<label>Email address<input type="email" value={email} onChange={e=>setEmail(e.target.value)} placeholder="you@example.com" required/></label><label>Password<input type="password" value={password} onChange={e=>setPassword(e.target.value)} minLength="6" placeholder="At least 6 characters" required/></label><button className="primaryBtn full" type="submit">{mode==="login"?"Login":"Create account"}</button></form>{mode==="login"&&<button className="textBtn" onClick={resetPassword}>Forgot password?</button>}</>}</div></section>

      <section id="about" className="about"><div className="paw">🐾</div><h2>Small acts. Big reunions.</h2><p>BilliFind brings pet lovers together to help lost pets get home, connect found pets with their families, and support responsible adoption.</p></section>
    </main>
    <footer><a className="brand" href="#"><span className="brandIcon">🐾</span><span>Billi<span>Find</span><small>Every Pet Deserves to Find Home</small></span></a><span>© {new Date().getFullYear()} BilliFind. Built with care in Bangladesh.</span></footer>
    {message && <div className="toast" role="status"><span>{message}</span><button onClick={()=>setMessage("")}>✕</button></div>}
  </div>;
}

function authError(code) {
  const messages = {
    "auth/email-already-in-use":"Ei email diye account already ache.",
    "auth/invalid-email":"Email address thik noy.",
    "auth/weak-password":"Password kompakhe 6 character hote hobe.",
    "auth/invalid-credential":"Email ba password thik noy.",
    "auth/network-request-failed":"Internet connection check koro.",
    "auth/too-many-requests":"Onekbar try hoyeche. Kichukhon por abar try koro."
  };
  return messages[code] || "Authentication error: " + code;
}

createRoot(document.getElementById("root")).render(<App/>);