"use strict";
const MENU = {
 kai: {title: "Sushi Kai", pages: 20, path: "assets/menus/kai", pdf: "assets/menus/kai-menu.pdf"},
 bamboo: {title: "The Bamboo Garden", pages: 10, path: "assets/menus/bamboo", pdf: "assets/menus/bamboo-menu.pdf"}
};
const brand = new URLSearchParams(location.search).get("restaurant")==="bamboo"?"bamboo":"kai";
const menu = MENU[brand], $=id=>document.getElementById(id);
let currentPage=1,zoom=100;
const selector=$("page-number"), frame=$("reader-frame"), image=$("reader-image");
$("reader-title").textContent=menu.title;
document.title=menu.title+" | Menu reader";
if(brand==="bamboo")$("reader-location-note").textContent="Sushi Kai’s Japanese fusion cuisine is also available at The Bamboo Garden in Nawala. You can browse both restaurant menus using the tabs above.";
$("open-pdf").href=menu.pdf;
$("reader-reserve").href="index.html?reserve="+(brand==="bamboo"?"bamboo":"choose")+"#contact";
$("page-total").textContent=" / "+menu.pages;
for (const key of Object.keys(MENU)) {
 const link=$(key+"-link");link.classList.toggle("selected",key===brand);
 if(key===brand)link.setAttribute("aria-current","page");else link.removeAttribute("aria-current");
}
for(let i=1;i<=menu.pages;i++){const option=document.createElement("option");option.value=i;option.textContent=i;selector.append(option);}
function updateZoom(){
 const fit = Math.max(160, Math.min(900,frame.clientWidth-24));
 image.style.width=Math.round(fit*zoom/100)+"px";
 $("reset-zoom").textContent=zoom+"%";
 $("zoom-out").disabled=zoom<=100;
 $("zoom-in").disabled=zoom>=250;
}
function showPage(index, resetScroll=true) {
 currentPage=Math.max(1,Math.min(menu.pages,Number(index)||1));
 selector.value=String(currentPage);
 const label="Page "+currentPage+" of "+menu.pages;
 $("page-status").textContent=label;
 image.alt=menu.title+" menu, "+label.toLowerCase();
 $("reader-error").hidden=true; image.hidden=false;
 image.src=menu.path+"/page-"+String(currentPage).padStart(2,"0")+".webp";
 for(const id of ["prev-page","bottom-prev"])$(id).disabled=currentPage===1;
 for(const id of ["next-page","bottom-next"])$(id).disabled=currentPage===menu.pages;
 if(resetScroll)frame.scrollTo({top:0,left:0});
 updateZoom();
}
image.addEventListener("error",()=>{image.hidden=true;$("reader-error").hidden=false;});
image.addEventListener("load",()=>{$("reader-error").hidden=true;image.hidden=false;});
selector.addEventListener("change",()=>showPage(selector.value));
for(const id of ["prev-page","bottom-prev"])$(id).addEventListener("click",()=>showPage(currentPage-1));
for(const id of ["next-page","bottom-next"])$(id).addEventListener("click",()=>showPage(currentPage+1));
$("zoom-out").addEventListener("click",()=>{zoom=Math.max(100,zoom-25);updateZoom()});
$("zoom-in").addEventListener("click",()=>{zoom=Math.min(250,zoom+25);updateZoom()});
$("reset-zoom").addEventListener("click",()=>{zoom=100;frame.scrollLeft=0;updateZoom()});
window.addEventListener("resize",updateZoom);
document.addEventListener("keydown",e=>{
 if(e.target.closest("input,button,select,a,textarea"))return;
 if(e.key==="ArrowRight" && zoom===100){e.preventDefault();showPage(currentPage+1)}
 if(e.key==="ArrowLeft" && zoom===100){e.preventDefault();showPage(currentPage-1)}
});
showPage(1,false);
