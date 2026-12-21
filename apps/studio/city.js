(()=>{
const els=document.querySelectorAll('.flourish,.mahal,.steps li');
if(!('IntersectionObserver' in window))return;
const reveal=new IntersectionObserver(entries=>{for(const e of entries){
if(e.isIntersecting){e.target.classList.add('drawn','passed');reveal.unobserve(e.target)}
}},{threshold:.35});
els.forEach(el=>reveal.observe(el))
})();
