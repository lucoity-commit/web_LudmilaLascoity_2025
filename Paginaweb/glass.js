const navbar=document.getElementById('navbar');
if(navbar)window.addEventListener('scroll',()=>navbar.classList.toggle('scrolled',window.scrollY>12),{passive:true});
const revealEls=document.querySelectorAll('.reveal');
if(revealEls.length){const io=new IntersectionObserver(entries=>entries.forEach(e=>{if(e.isIntersecting){e.target.classList.add('in-view');io.unobserve(e.target)}}),{threshold:.12});revealEls.forEach(el=>io.observe(el));}
const toastLayer=document.getElementById('toastLayer');
function showToast(text,icon='✦',duration=3200){if(!toastLayer)return;const toast=document.createElement('div');toast.className='toast glass';toast.innerHTML=`<span class="toast-icon">${icon}</span><div class="toast-body"><p>${text}</p></div><button class="toast-close" aria-label="Cerrar">✕</button>`;toastLayer.appendChild(toast);requestAnimationFrame(()=>toast.classList.add('show'));const remove=()=>{toast.classList.remove('show');setTimeout(()=>toast.remove(),350)};toast.querySelector('.toast-close').addEventListener('click',remove);setTimeout(remove,duration)}
const formNewsletter=document.getElementById('formNewsletter');
if(formNewsletter)formNewsletter.addEventListener('submit',e=>{e.preventDefault();showToast('¡Listo! Te avisaremos cuando llegue el próximo drop ✦','💌');formNewsletter.reset();});
