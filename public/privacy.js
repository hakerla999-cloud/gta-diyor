// Shows the contact address that the owner entered in the control panel.
try{const s=await(await fetch('/api/status')).json();if(s.contact)document.querySelector('#ct').textContent='Вопросы о данных / Savollar / Questions: '+s.contact}catch{}
