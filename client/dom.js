// Small helpers for building the interface, shared by the game and the admin page.
export const el=s=>{const t=document.createElement('template');t.innerHTML=s.trim();return t.content.firstElementChild},esc=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
