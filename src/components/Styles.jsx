export function Styles() {
  return (
    <style>{`
      @import url('https://fonts.googleapis.com/css2?family=Cormorant+Garamond:ital,wght@0,400;0,500;0,600;0,700;1,400;1,600&family=Outfit:wght@300;400;500;600;700&display=swap');
      *,*::before,*::after{box-sizing:border-box;margin:0;padding:0;}
      :root{
        --bg:#0B0E17;--s1:#131826;--s2:#1A2035;--s3:#222840;
        --bd:#2C3555;--bd2:#3A4570;
        --txt:#E2DFFA;--muted:#7B86A8;
        --gold:#D4A84B;--gold2:#F0C878;--gold-d:rgba(212,168,75,.12);
        --acc:#6B7FD4;--acc-d:rgba(107,127,212,.12);
        --grn:#4CAF7D;--red:#E05252;
        --r:14px;
      }
      html{background:var(--bg);}
      body{font-family:'Outfit',sans-serif;background:var(--bg);color:var(--txt);min-height:100vh;overflow-x:hidden;}
      button{cursor:pointer;font-family:inherit;border:none;outline:none;}
      input,select,textarea{font-family:inherit;outline:none;}
      .sf{font-family:'Cormorant Garamond',serif;}
      .btn-g{background:linear-gradient(135deg,#D4A84B,#B8922F);color:#0B0E17;padding:12px 26px;border-radius:8px;font-weight:600;font-size:15px;transition:all .2s;letter-spacing:.01em;}
      .btn-g:hover{transform:translateY(-1px);box-shadow:0 6px 24px rgba(212,168,75,.4);}
      .btn-g:active{transform:none;}
      .btn-o{background:transparent;color:var(--txt);padding:11px 24px;border-radius:8px;font-weight:500;font-size:14px;transition:all .2s;border:1px solid var(--bd);}
      .btn-o:hover{background:var(--s2);border-color:var(--bd2);}
      .btn-gh{background:transparent;color:var(--muted);padding:9px 18px;border-radius:8px;font-weight:500;font-size:14px;transition:all .2s;border:1px solid transparent;}
      .btn-gh:hover{color:var(--txt);background:var(--s2);}
      .inp{width:100%;background:var(--s2);border:1px solid var(--bd);border-radius:8px;padding:12px 16px;color:var(--txt);font-size:15px;transition:border-color .2s;}
      .inp:focus{border-color:var(--gold);}
      .inp::placeholder{color:var(--muted);}
      select.inp option{background:var(--s2);}
      textarea.inp{resize:vertical;min-height:100px;}
      .card{background:var(--s1);border:1px solid var(--bd);border-radius:var(--r);}
      .tag{display:inline-block;padding:4px 12px;border-radius:20px;font-size:12px;font-weight:500;background:var(--gold-d);color:var(--gold);border:1px solid rgba(212,168,75,.25);}
      .taga{display:inline-block;padding:4px 12px;border-radius:20px;font-size:12px;font-weight:500;background:var(--acc-d);color:var(--acc);border:1px solid rgba(107,127,212,.25);}
      @keyframes fup{from{opacity:0;transform:translateY(14px);}to{opacity:1;transform:translateY(0);}}
      @keyframes tin{from{opacity:0;transform:translateX(70px);}to{opacity:1;transform:translateX(0);}}
      @keyframes fin{from{opacity:0;}to{opacity:1;}}
      .fup{animation:fup .4s ease forwards;}
      .fin{animation:fin .25s ease forwards;}
      .gbg::before{content:'';position:absolute;inset:0;background-image:linear-gradient(var(--bd) 1px,transparent 1px),linear-gradient(90deg,var(--bd) 1px,transparent 1px);background-size:60px 60px;opacity:.2;pointer-events:none;}
      ::-webkit-scrollbar{width:5px;height:5px;}
      ::-webkit-scrollbar-track{background:var(--s1);}
      ::-webkit-scrollbar-thumb{background:var(--bd);border-radius:3px;}
    `}</style>
  );
}
