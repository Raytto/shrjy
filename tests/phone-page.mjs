// WebView fixture command: use the same page dot as a player. Second
// and last are no longer synonymous on a short landscape screen.
export function revealPhoneApp(id){
 return '(()=>{const pages=[...document.querySelectorAll(".onApps .ds-grid")],i=pages.findIndex(p=>[...p.children].some(b=>b.dataset.app==='+JSON.stringify(id)+'));if(i<0)throw Error("App missing");if(pages[i].inert)document.querySelector(".ios-pages").children[i].click()})()'
}
