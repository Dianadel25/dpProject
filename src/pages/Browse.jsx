import { TListCard } from '../components/TutorCards';
import { SUBJECTS, EXPERTISE, DAYS } from '../data/seedData';

export function Browse({ tutors, filters, setFilters, reviews, onSelectTutor }) {
  const clear = () => setFilters({ subject:"",expertise:"",minRate:"",maxRate:"",minRating:"",day:"" });
  const hasF = Object.values(filters).some(v => v !== "");
  const set = (k, v) => setFilters(f => ({ ...f, [k]: v }));

  console.log('Browse component - tutors received:', tutors.length, tutors);

  return (
    <div style={{ maxWidth:1200,margin:"0 auto",padding:"48px 36px" }}>
      <div style={{ marginBottom:36 }}>
        <h1 className="sf" style={{ fontSize:50,fontWeight:700,marginBottom:6 }}>Find Your Tutor</h1>
        <p style={{ color:"var(--muted)",fontSize:16 }}>{tutors.length} tutor{tutors.length!==1?"s":""} match your criteria</p>
      </div>
      <div style={{ display:"grid",gridTemplateColumns:"270px 1fr",gap:32,alignItems:"start" }}>
        <aside>
          <div className="card" style={{ padding:26,position:"sticky",top:80 }}>
            <div style={{ display:"flex",justifyContent:"space-between",alignItems:"center",marginBottom:24 }}>
              <h3 className="sf" style={{ fontSize:24,fontWeight:700 }}>Filters</h3>
              {hasF && <button className="btn-gh" style={{ fontSize:12,padding:"4px 12px",color:"var(--gold)" }} onClick={clear}>Clear all</button>}
            </div>
            <div style={{ display:"flex",flexDirection:"column",gap:20 }}>
              {[
                { label:"Subject", k:"subject", el:<select className="inp" value={filters.subject} onChange={e => set("subject", e.target.value)}><option value="">Any Subject</option>{SUBJECTS.map(s => <option key={s}>{s}</option>)}</select> },
                { label:"Expertise Level", k:"expertise", el:<select className="inp" value={filters.expertise} onChange={e => set("expertise", e.target.value)}><option value="">Any Level</option>{EXPERTISE.map(e => <option key={e}>{e}</option>)}</select> },
                { label:"Available On", k:"day", el:<select className="inp" value={filters.day} onChange={e => set("day", e.target.value)}><option value="">Any Day</option>{DAYS.map(d => <option key={d}>{d}</option>)}</select> },
                { label:"Minimum Rating", k:"minRating", el:<select className="inp" value={filters.minRating} onChange={e => set("minRating", e.target.value)}><option value="">Any Rating</option><option value="3">3+ Stars</option><option value="4">4+ Stars</option><option value="4.5">4.5+ Stars</option></select> },
              ].map(({ label, el, k }) => (
                <div key={k}>
                  <label style={{ display:"block",fontSize:12,fontWeight:600,color:"var(--muted)",textTransform:"uppercase",letterSpacing:.6,marginBottom:9 }}>{label}</label>
                  {el}
                </div>
              ))}
              <div>
                <label style={{ display:"block",fontSize:12,fontWeight:600,color:"var(--muted)",textTransform:"uppercase",letterSpacing:.6,marginBottom:9 }}>Hourly Rate ($)</label>
                <div style={{ display:"flex",gap:10 }}>
                  <input className="inp" placeholder="Min" type="number" style={{ width:"50%" }} value={filters.minRate} onChange={e => set("minRate", e.target.value)} />
                  <input className="inp" placeholder="Max" type="number" style={{ width:"50%" }} value={filters.maxRate} onChange={e => set("maxRate", e.target.value)} />
                </div>
              </div>
            </div>
          </div>
        </aside>

        <div>
          {tutors.length === 0 ? (
            <div style={{ textAlign:"center",padding:"80px 32px",color:"var(--muted)" }}>
              <div style={{ fontSize:52,marginBottom:18 }}>🔍</div>
              <h3 className="sf" style={{ fontSize:30,color:"var(--txt)",marginBottom:10 }}>No tutors found</h3>
              <p>Try adjusting your filters to see more results.</p>
              <button className="btn-o" style={{ marginTop:24 }} onClick={clear}>Clear Filters</button>
            </div>
          ) : (
            <div style={{ display:"flex",flexDirection:"column",gap:20 }}>
              {tutors.map(t => {
                const tutorId = t._id || t.id;
                return <TListCard key={tutorId} tutor={t} reviews={reviews} onSelect={() => onSelectTutor(tutorId)} />;
              })}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
