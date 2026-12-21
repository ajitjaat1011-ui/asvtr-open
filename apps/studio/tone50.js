try{
 const pageTheme=document.documentElement.classList;
 pageTheme.toggle('light',localStorage.getItem('studio-theme')==='light');
 pageTheme.toggle('still',matchMedia('(prefers-reduced-motion: reduce)').matches||localStorage.getItem('asvtrMotion')==='off');
 pageTheme.toggle('solid',matchMedia('(prefers-reduced-transparency: reduce)').matches||localStorage.getItem('studio-solid')==='yes');
}catch{}
