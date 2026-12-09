"use client";

import Link from "next/link";
import { useEffect, useMemo, useRef, useState } from "react";

const sections = [
  { id: "dashboard", label: "Dashboard", icon: "grid" },
  { id: "create", label: "Create post", icon: "edit" },
  { id: "posts", label: "Manage posts", icon: "list" },
  { id: "reviews", label: "Reviews", icon: "star" },
  { id: "emails", label: "Manage emails", icon: "mail" },
  { id: "drivers", label: "Manage drivers", icon: "target" },
];

function Icon({ name }) {
  const paths = {
    grid: <><rect x="4" y="4" width="7" height="7" rx="1"/><rect x="13" y="4" width="7" height="7" rx="1"/><rect x="4" y="13" width="7" height="7" rx="1"/><rect x="13" y="13" width="7" height="7" rx="1"/></>,
    edit: <><path d="M4 20h4L19 9l-4-4L4 16z"/><path d="M13 7l4 4"/></>,
    list: <><path d="M4 6h16M4 12h16M4 18h10"/></>,
    star: <><path d="M12 3l2.7 5.6 6.1.9-4.4 4.3 1 6.1L12 17l-5.4 2.9 1-6.1L3.2 9.5l6.1-.9z"/></>,
    mail: <><rect x="3" y="5" width="18" height="14" rx="2"/><path d="M3 7l9 6 9-6"/></>,
    target: <><circle cx="12" cy="12" r="9"/><circle cx="12" cy="12" r="2"/><path d="M3 12h7M14 12h7M12 14v7"/></>,
    home: <><path d="m3 10 9-7 9 7"/><path d="M5 9v11h14V9M9 20v-6h6v6"/></>,
  };
  return <svg viewBox="0 0 24 24" aria-hidden="true">{paths[name]}</svg>;
}

function Pill({ status }) {
  const kind = ["published", "approved", "active"].includes(status) ? "good" : ["pending", "on-leave"].includes(status) ? "warn" : "";
  const label = status === "on-leave" ? "On leave" : status.charAt(0).toUpperCase() + status.slice(1);
  return <span className={`admin-pill ${kind}`}>{label}</span>;
}

function EmptyState({ title, description, actionLabel, onAction }) {
  return (
    <div className="admin-empty">
      <b>{title}</b>
      <p>{description}</p>
      {onAction && <button className="admin-primary" onClick={onAction}>{actionLabel}</button>}
    </div>
  );
}

export default function AdminPage() {
  const [view, setView] = useState("dashboard");
  const [theme, setTheme] = useState("dark");
  const [posts, setPosts] = useState([]);
  const [reviews, setReviews] = useState([]);
  const [emails, setEmails] = useState([]);
  const [drivers, setDrivers] = useState([]);
  const [subscribers, setSubscribers] = useState([]);
  const [selectedEmail, setSelectedEmail] = useState(null);
  const [emailTab, setEmailTab] = useState("messages");
  const [postQuery, setPostQuery] = useState("");
  const [postStatus, setPostStatus] = useState("all");
  const [reviewQuery, setReviewQuery] = useState("");
  const [driverQuery, setDriverQuery] = useState("");
  const [toast, setToast] = useState("");
  const [editingPost, setEditingPost] = useState(null);
  const [dataReady, setDataReady] = useState(false);
  const toastTimeout = useRef(null);

  useEffect(() => {
    document.body.classList.add("admin-active");
    try {
      const savedTheme = localStorage.getItem("trucklink-admin-theme");
      if (savedTheme === "dark" || savedTheme === "light") setTheme(savedTheme);

      const savedData = localStorage.getItem("trucklink-admin-data");
      if (savedData) {
        const data = JSON.parse(savedData);
        if (Array.isArray(data.posts)) setPosts(data.posts);
        if (Array.isArray(data.reviews)) setReviews(data.reviews);
        if (Array.isArray(data.emails)) setEmails(data.emails);
        if (Array.isArray(data.drivers)) setDrivers(data.drivers);
        if (Array.isArray(data.subscribers)) setSubscribers(data.subscribers);
      }
    } catch (error) {
      console.error("Could not load saved admin data.", error);
      setToast("Saved data could not be loaded.");
    } finally {
      setDataReady(true);
    }
    return () => document.body.classList.remove("admin-active");
  }, []);

  useEffect(() => {
    document.documentElement.dataset.theme = theme;
    try {
      localStorage.setItem("trucklink-admin-theme", theme);
    } catch (error) {
      console.error("Could not save the admin theme.", error);
    }
  }, [theme]);

  useEffect(() => {
    if (!dataReady) return;
    try {
      localStorage.setItem("trucklink-admin-data", JSON.stringify({
        posts,
        reviews,
        emails,
        drivers,
        subscribers,
      }));
    } catch (error) {
      console.error("Could not save admin data.", error);
      setToast("Changes could not be saved in this browser.");
    }
  }, [dataReady, posts, reviews, emails, drivers, subscribers]);

  useEffect(() => () => window.clearTimeout(toastTimeout.current), []);

  const notify = (message) => {
    setToast(message);
    window.clearTimeout(toastTimeout.current);
    toastTimeout.current = window.setTimeout(() => setToast(""), 2600);
  };

  const filteredPosts = useMemo(() => posts.filter((post) =>
    (postStatus === "all" || post.status === postStatus) &&
    `${post.title} ${post.category} ${post.tags}`.toLowerCase().includes(postQuery.toLowerCase())
  ), [posts, postQuery, postStatus]);

  const filteredReviews = reviews.filter((review) =>
    `${review.author} ${review.text}`.toLowerCase().includes(reviewQuery.toLowerCase())
  );

  const filteredDrivers = drivers.filter((driver) =>
    `${driver.name} ${driver.phone} ${driver.vehicle} ${driver.plate} ${driver.license}`.toLowerCase().includes(driverQuery.toLowerCase())
  );
  const pendingReviews = reviews.filter((review) => review.status === "pending").length;
  const unreadEmails = emails.filter((email) => !email.read).length;
  const licenceAlerts = drivers.filter((driver) => {
    if (!driver.expiry) return false;
    const daysUntilExpiry = (new Date(driver.expiry).getTime() - Date.now()) / 86400000;
    return daysUntilExpiry <= 30;
  }).length;
  const currentDate = new Intl.DateTimeFormat("en-GB", {
    weekday: "long",
    day: "numeric",
    month: "long",
    year: "numeric",
    timeZone: "Asia/Kolkata",
  }).format(new Date());

  const navigate = (id) => {
    setView(id);
    if (id !== "create") setEditingPost(null);
  };

  const addReview = () => {
    const author = window.prompt("Reviewer name");
    if (!author) return;
    const text = window.prompt("Review text");
    if (!text) return;
    setReviews((items) => [{ id: String(Date.now()), author, rating: 5, text, status: "approved" }, ...items]);
    notify("Review added");
  };

  const addDriver = () => {
    const name = window.prompt("Driver name");
    if (!name) return;
    setDrivers((items) => [...items, { id: String(Date.now()), name, phone: "", vehicle: "", plate: "", license: "", expiry: "", status: "active" }]);
    notify("Driver added");
  };

  const logMessage = () => {
    const email = window.prompt("Sender email");
    if (!email) return;
    const subject = window.prompt("Subject");
    if (!subject) return;
    setEmails((items) => [{ id: String(Date.now()), name: "New sender", email, subject, body: "Logged message", read: false, date: "Just now" }, ...items]);
    notify("Message saved");
  };

  const title = {
    dashboard: "Dashboard",
    create: editingPost ? "Edit post" : "Create post",
    posts: "Manage posts",
    reviews: "Reviews",
    emails: "Manage emails",
    drivers: "Manage drivers",
  }[view];

  return (
    <div className="admin-shell">
      <aside className="admin-side">
        <div className="admin-brand"><b>Admin Portal</b><span>Posts · Reviews · Fleet</span></div>
        <nav className="admin-nav" aria-label="Admin sections">
          <Link className="admin-home-link" href="/">
            <Icon name="home" />
            <span>Back to website</span>
          </Link>
          {sections.map((section) => (
            <button
              key={section.id}
              type="button"
              className={view === section.id ? "active" : ""}
              aria-current={view === section.id ? "page" : undefined}
              onClick={() => navigate(section.id)}
            >
              <Icon name={section.icon} />
              <span>{section.label}</span>
              {section.id === "reviews" && pendingReviews > 0 && <span className="admin-count hot">{pendingReviews}</span>}
              {section.id === "emails" && unreadEmails > 0 && <span className="admin-count hot">{unreadEmails}</span>}
              {section.id === "posts" && posts.length > 0 && <span className="admin-count">{posts.length}</span>}
            </button>
          ))}
        </nav>
        <div className="admin-side-foot">
          <div className="admin-status"><span className="admin-dot live"/><span>Saved in this browser only</span></div>
          <form action="/api/logout" method="post">
            <button type="submit">Log out</button>
          </form>
          <button type="button" onClick={() => {
            const next = theme === "dark" ? "light" : "dark";
            setTheme(next);
          }}>{theme === "dark" ? "Switch to light" : "Switch to dark"}</button>
        </div>
      </aside>

      <div className="admin-main">
        {view === "dashboard" && (
          <>
            <header className="admin-page-head admin-dashboard-head"><div><h1>Dashboard</h1><p>{currentDate}</p></div></header>
            <section className="admin-hero-stats">
              <article><span>Total posts</span><b>{posts.length}</b><div className="admin-split">{posts.length > 0 && <i style={{ width: `${posts.filter((p) => p.status === "published").length / posts.length * 100}%` }}/>}</div><div className="admin-legend"><span>{posts.filter((p) => p.status === "published").length} published</span><span>{posts.filter((p) => p.status !== "published").length} drafts</span></div></article>
              <article><span>Total reviews</span><b>{reviews.length}</b><div className="admin-split reviews">{reviews.length > 0 && <><i style={{ flex: reviews.filter((r) => r.status === "approved").length }}/><i style={{ flex: reviews.filter((r) => r.status === "pending").length }}/><i style={{ flex: reviews.filter((r) => r.status === "hidden").length }}/></>}</div><div className="admin-legend"><span>{reviews.filter((r) => r.status === "approved").length} approved</span><span>{reviews.filter((r) => r.status === "pending").length} pending</span><span>{reviews.filter((r) => r.status === "hidden").length} hidden</span></div><p className="admin-average">{reviews.length ? `Average rating ${(reviews.reduce((sum, r) => sum + r.rating, 0) / reviews.length).toFixed(1)} out of 5` : "No ratings yet"}</p></article>
            </section>
            <section className="admin-mini">
              <article><span>Active drivers</span><b>{drivers.filter((d) => d.status === "active").length}</b></article>
              <article><span>Licence alerts</span><b>{licenceAlerts}</b></article>
              <article><span>Unread emails</span><b>{emails.filter((m) => !m.read).length}</b></article>
              <article><span>Subscribers</span><b>{subscribers.length}</b></article>
            </section>
            <section className="admin-cols">
              <article className="admin-panel"><h2>Recent posts <button onClick={() => navigate("posts")}>View all</button></h2>
                {posts.length ? posts.slice(0, 4).map((post) => <div className="admin-row" key={post.id}><div><b>{post.title}</b><span>{post.category} · {post.updated}</span></div><Pill status={post.status}/></div>) : <EmptyState title="No posts yet" description="Posts you write will appear here with their status." actionLabel="Create your first post" onAction={() => navigate("create")} />}
              </article>
              <article className="admin-panel"><h2>Latest reviews <button onClick={() => navigate("reviews")}>View all</button></h2>
                {reviews.length ? reviews.map((review) => <div className="admin-row" key={review.id}><div><b>{review.author} <em>{"★".repeat(review.rating)}{"☆".repeat(5 - review.rating)}</em></b><span>{review.text}</span></div><Pill status={review.status}/></div>) : <EmptyState title="No reviews yet" description="Customer reviews show up here once they are added." />}
              </article>
            </section>
            <section className="admin-cols">
              <article className="admin-panel"><h2>Rating breakdown</h2><div className="admin-bars">{[5,4,3,2,1].map((rating) => { const count = reviews.filter((r) => r.rating === rating).length; const width = reviews.length ? count / reviews.length * 100 : 0; return <div key={rating}><span>{"★".repeat(rating)}</span><i><b style={{ width: `${width}%` }}/></i><strong>{count}</strong></div>; })}</div></article>
              <article className="admin-panel"><h2>Driver status</h2><div className="admin-bars driver-bars">{["active","on-leave","inactive"].map((status) => { const count = drivers.filter((d) => d.status === status).length; const width = drivers.length ? count / drivers.length * 100 : 0; return <div key={status}><span>{status === "on-leave" ? "On leave" : status.charAt(0).toUpperCase() + status.slice(1)}</span><i><b style={{ width: `${width}%` }}/></i><strong>{count}</strong></div>; })}</div></article>
            </section>
          </>
        )}

        {view === "create" && (
          <>
            <header className="admin-page-head"><div><h1>{title}</h1><p>{editingPost ? "Change the post and save it." : "Write a post and publish it now or keep it as a draft."}</p></div></header>
            <CreatePost editingPost={editingPost} onCancel={() => navigate("posts")} onSave={(post) => {
              if (editingPost) setPosts((items) => items.map((item) => item.id === editingPost.id ? { ...post, id: item.id, updated: "Just now" } : item));
              else setPosts((items) => [{ ...post, id: String(Date.now()), updated: "Just now" }, ...items]);
              notify(post.status === "published" ? "Post published" : "Draft saved");
              navigate("posts");
            }}/>
          </>
        )}

        {view === "posts" && (
          <>
            <header className="admin-page-head"><div><h1>Manage posts</h1><p>{posts.length} posts in total</p></div><button className="admin-primary" onClick={() => navigate("create")}>New post</button></header>
            <div className="admin-toolbar"><input type="search" placeholder="Search posts by title or tag" value={postQuery} onChange={(e) => setPostQuery(e.target.value)}/><select value={postStatus} onChange={(e) => setPostStatus(e.target.value)}><option value="all">All statuses</option><option value="published">Published</option><option value="draft">Drafts</option></select></div>
            <article className="admin-panel admin-table-panel">{filteredPosts.length ? <div className="admin-table-wrap"><table><thead><tr><th>Title</th><th>Category</th><th>Status</th><th>Updated</th><th/></tr></thead><tbody>{filteredPosts.map((post) => <tr key={post.id}><td><b>{post.title}</b><span>{post.body}</span></td><td>{post.category}</td><td><Pill status={post.status}/></td><td className="admin-mono">{post.updated}</td><td className="admin-actions"><button onClick={() => { setEditingPost(post); navigate("create"); }}>Edit</button><button onClick={() => { setPosts((items) => items.map((item) => item.id === post.id ? { ...item, status: item.status === "published" ? "draft" : "published" } : item)); notify(post.status === "published" ? "Post moved to drafts" : "Post published"); }}>{post.status === "published" ? "Unpublish" : "Publish"}</button><button className="danger" onClick={() => { setPosts((items) => items.filter((item) => item.id !== post.id)); notify("Post deleted"); }}>Delete</button></td></tr>)}</tbody></table></div> : <EmptyState title={posts.length ? "No posts match your search" : "No posts yet"} description="Create a post and it will be listed here." actionLabel="Create post" onAction={() => navigate("create")} />}</article>
          </>
        )}

        {view === "reviews" && (
          <>
            <header className="admin-page-head"><div><h1>Reviews</h1><p>{reviews.length} total · {pendingReviews} waiting for approval</p></div><button className="admin-primary" onClick={addReview}>Add review</button></header>
            <div className="admin-toolbar"><input type="search" placeholder="Search by name or text" value={reviewQuery} onChange={(e) => setReviewQuery(e.target.value)}/></div>
            <article className="admin-panel admin-empty-panel">
              {filteredReviews.length ? filteredReviews.map((review) => <div className="admin-row review-row" key={review.id}><div><b>{review.author} <em>{"★".repeat(review.rating)}{"☆".repeat(5-review.rating)}</em></b><span>{review.text}</span></div><div className="admin-review-actions"><Pill status={review.status}/><button onClick={() => setReviews((items) => items.map((item) => item.id === review.id ? { ...item, status: "approved" } : item))}>Approve</button><button onClick={() => setReviews((items) => items.map((item) => item.id === review.id ? { ...item, status: "hidden" } : item))}>Hide</button><button className="danger" onClick={() => setReviews((items) => items.filter((item) => item.id !== review.id))}>Delete</button></div></div>) : <EmptyState title={reviews.length ? "No reviews match your search" : "No reviews yet"} description="Add a review to record customer feedback here." actionLabel="Add review" onAction={addReview} />}
            </article>
          </>
        )}

        {view === "emails" && (
          <>
            <header className="admin-page-head"><div><h1>Manage emails</h1><p>{unreadEmails} unread · {subscribers.length} subscribers</p></div><button className="admin-primary" onClick={logMessage}>Log a message</button></header>
            <div className="admin-tabs"><button className={emailTab === "messages" ? "active" : ""} onClick={() => setEmailTab("messages")}>Messages</button><button className={emailTab === "subscribers" ? "active" : ""} onClick={() => setEmailTab("subscribers")}>Subscribers</button></div>
            {emailTab === "messages" ? emails.length === 0 ? (
              <article className="admin-panel admin-empty-panel"><EmptyState title="No messages yet" description="Customer messages you log will be listed here with read and unread state." actionLabel="Log a message" onAction={logMessage} /></article>
            ) : (
              <div className="admin-mail"><article className="admin-panel">{emails.map((mail) => <button key={mail.id} className={`admin-msg ${!mail.read ? "unread" : ""} ${selectedEmail === mail.id ? "selected" : ""}`} onClick={() => { setSelectedEmail(mail.id); setEmails((items) => items.map((item) => item.id === mail.id ? { ...item, read: true } : item)); }}><i/><div><b>{mail.name} · <span>{mail.date}</span></b><strong>{mail.subject}</strong></div></button>)}</article>
              {(() => { const mail = emails.find((item) => item.id === selectedEmail); return mail ? <article className="admin-panel admin-mail-detail"><h2>{mail.subject}</h2><p>{mail.name} · {mail.date}</p><code>{mail.email}</code><div>{mail.body}</div></article> : <article className="admin-panel"><p>Select a message</p></article>; })()}</div>
            ) : (
              <article className="admin-panel"><form className="admin-toolbar subscriber-form" onSubmit={(event) => { event.preventDefault(); const form = new FormData(event.currentTarget); const email = String(form.get("email")); const name = String(form.get("name")); if (email) { setSubscribers((items) => [...items, { id: String(Date.now()), email, name }]); event.currentTarget.reset(); notify("Subscriber added"); } }}><input name="email" type="email" required placeholder="name@example.com"/><input name="name" placeholder="Full name"/><button className="admin-primary">Add</button></form><div className="admin-table-wrap"><table><thead><tr><th>Email</th><th>Name</th><th/></tr></thead><tbody>{subscribers.map((item) => <tr key={item.id}><td className="admin-mono">{item.email}</td><td>{item.name}</td><td className="admin-actions"><button className="danger" onClick={() => setSubscribers((items) => items.filter((entry) => entry.id !== item.id))}>Delete</button></td></tr>)}</tbody></table></div></article>
            )}
          </>
        )}

        {view === "drivers" && (
          <>
            <header className="admin-page-head"><div><h1>Manage drivers</h1><p>{drivers.length} drivers</p></div><button className="admin-primary" onClick={addDriver}>Add driver</button></header>
            <div className="admin-toolbar"><input type="search" placeholder="Search by name, phone, vehicle or plate" value={driverQuery} onChange={(e) => setDriverQuery(e.target.value)}/></div>
            <article className="admin-panel admin-table-panel">{filteredDrivers.length ? <div className="admin-table-wrap"><table><thead><tr><th>Driver</th><th>Vehicle</th><th>Licence</th><th>Licence expiry</th><th>Status</th><th/></tr></thead><tbody>{filteredDrivers.map((driver) => <tr key={driver.id}><td><b>{driver.name}</b><span className="admin-mono">{driver.phone}</span></td><td><b>{driver.vehicle}</b><span className="admin-mono">{driver.plate}</span></td><td className="admin-mono">{driver.license}</td><td>{driver.expiry}</td><td><Pill status={driver.status}/></td><td className="admin-actions"><button onClick={() => { const name = window.prompt("Driver name", driver.name); if (name) setDrivers((items) => items.map((item) => item.id === driver.id ? { ...item, name } : item)); }}>Edit</button><button className="danger" onClick={() => setDrivers((items) => items.filter((item) => item.id !== driver.id))}>Delete</button></td></tr>)}</tbody></table></div> : <EmptyState title={drivers.length ? "No drivers match your search" : "No drivers yet"} description="Add your first driver to track vehicle, licence and status." actionLabel="Add driver" onAction={addDriver} />}</article>
          </>
        )}
      </div>
      {toast && <div className="admin-toast">{toast}</div>}
    </div>
  );
}

function CreatePost({ editingPost, onSave, onCancel }) {
  const post = editingPost || { title: "", category: "Announcements", tags: "", body: "", status: "draft" };
  const [title, setTitle] = useState(post.title);
  const [category, setCategory] = useState(post.category);
  const [tags, setTags] = useState(post.tags || "");
  const [body, setBody] = useState(post.body);

  const submit = (status) => {
    if (!title.trim() || !body.trim()) return;
    onSave({ title: title.trim(), category, tags, body: body.trim(), status });
  };

  return <form className="admin-panel admin-post-form" onSubmit={(event) => { event.preventDefault(); submit("published"); }}>
    <div className="admin-form-grid"><label className="full">Title<input value={title} onChange={(e) => setTitle(e.target.value)} required placeholder="Winter travel offers for October"/></label><label>Category<select value={category} onChange={(e) => setCategory(e.target.value)}><option>Announcements</option><option>Offers</option><option>Travel tips</option><option>Safety</option><option>Company news</option></select></label><label>Tags<input value={tags} onChange={(e) => setTags(e.target.value)} placeholder="offers, winter"/><small>Separate tags with commas.</small></label><label className="full">Content<textarea value={body} onChange={(e) => setBody(e.target.value)} required placeholder="Write the post here."/><small>{body.trim() ? body.trim().split(/\s+/).length : 0} words</small></label></div>
    <div className="admin-form-actions"><button type="submit" className="admin-primary">{editingPost ? "Save changes" : "Publish"}</button><button type="button" onClick={(event) => { event.preventDefault(); submit("draft"); }}>Save as draft</button>{editingPost && <button type="button" className="admin-link" onClick={onCancel}>Cancel</button>}</div>
  </form>;
}
