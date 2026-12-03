const select=document.querySelector("#scene"), screen=document.querySelector("#screen");
for(const [key,label] of Object.entries(catalog))select.add(new Option(label,key));
for(const key of ["match-card","entrance","intro","statistics","replay","transition","elimination","tournament"]){
 const b=document.createElement("button");b.textContent=catalog[key];b.dataset.scene=key;b.onclick=()=>{select.value=key;play()};document.querySelector("#cues").append(b);
}
function play(){
 const scene=select.value;
 screen.src="rehearsal.html?scene="+encodeURIComponent(scene)+"&audition=1&play="+Date.now();
 document.querySelector("#caption").textContent=catalog[scene];
 for(const button of document.querySelectorAll("[data-scene]"))button.setAttribute("aria-pressed",String(button.dataset.scene===scene));
}
select.value="match-card";select.onchange=play;document.querySelector("#restart").onclick=play;
document.querySelector("#full").onclick=()=>document.querySelector("#monitor").requestFullscreen().catch(()=>window.open(screen.src,"_blank","noopener"));play();
