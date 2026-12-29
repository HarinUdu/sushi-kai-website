"use strict";
/* Phase 1: no payment, customer account, back end, or data storage.
   Reservation WhatsApp numbers supplied by the project client. */
const qs=(s,el=document)=>el.querySelector(s);
const qsa=(s,el=document)=>Array.from(el.querySelectorAll(s));

function makeLocations(){
 const parent=qs("#locations");
 Object.entries(restaurants).forEach(([key,r])=>{
  const card=document.createElement("article");card.className="location-card";
  const type=document.createElement("span");type.className="label";type.textContent=r.type;
  const title=document.createElement("h3");title.textContent=r.name;
  const address=document.createElement("p");address.textContent=r.address;
  const hours=document.createElement("p");hours.textContent=r.hours;
  const phone=document.createElement("a");phone.href=whatsappUrl(r,"Hello "+r.name+", I would like to request a table reservation. Could you please confirm availability?");phone.className="phone";phone.textContent="WhatsApp: "+r.whatsappDisplay;phone.target="_blank";phone.rel="noopener noreferrer";
  const btn=document.createElement("button");btn.className="btn primary";btn.dataset.reserve=key;btn.textContent="Reserve via WhatsApp";
  const links=document.createElement("div");links.className="loc-links";
  const map=document.createElement("a");map.className="text-link";map.textContent="Get directions";map.href="https://www.google.com/maps/search/?api=1&query="+encodeURIComponent(r.map);map.target="_blank";map.rel="noopener";
  const call=document.createElement("a");call.className="text-link";call.href="tel:"+r.tel;call.textContent="Call restaurant";
  links.append(map,call);card.append(type,title,address,hours,phone,btn,links);parent.append(card);
 })
}
makeLocations();
const dialog=qs("#reservation-dialog"), form=qs("#reservation-form"), restaurantSelect=qs("#restaurant-select"), dateInput=qs("#booking-date");
const purposes={
 reservation:{title:"Your table awaits.",intro:"Choose Jawatte, Thalawathugoda or The Bamboo Garden and send your reservation request directly through WhatsApp.",button:"Continue to WhatsApp",placeholder:"Any special requests?"},
 menu:{title:"Explore the full menu.",intro:"Ask your chosen restaurant for the current menu, prices and availability.",button:"Request menu via WhatsApp",placeholder:"Specific dishes or dietary requirements?"},
 takeaway:{title:"Take the flavours home.",intro:"Ask your chosen restaurant about takeaway or delivery availability.",button:"Enquire via WhatsApp",placeholder:"Tell us what you have in mind."},
 group:{title:"Gather around the table.",intro:"Talk to the restaurant about your group, celebration or occasion.",button:"Enquire via WhatsApp",placeholder:"Tell us the occasion and approximate group size."}
};
let purpose="reservation";
const restaurantPlaceholder=document.createElement("option");restaurantPlaceholder.value="";restaurantPlaceholder.textContent="Select your restaurant";restaurantPlaceholder.disabled=true;restaurantPlaceholder.selected=true;restaurantSelect.append(restaurantPlaceholder);
Object.entries(restaurants).forEach(([k,r])=>{const opt=document.createElement("option");opt.value=k;opt.textContent=r.name;restaurantSelect.append(opt)});
function todayISO(){const d=new Date();return [d.getFullYear(),String(d.getMonth()+1).padStart(2,"0"),String(d.getDate()).padStart(2,"0")].join("-")}
function updateRestaurant(){
 const r=restaurants[restaurantSelect.value];const contact=qs("#reservation-contact"),call=qs("#reservation-call");
 contact.textContent=r?"WhatsApp: "+r.whatsappDisplay:"Choose your restaurant to see its WhatsApp number.";
 call.hidden=!r;
 if(r){call.href="tel:"+r.tel;call.textContent="Call "+r.phone+" instead"}else{call.removeAttribute("href");call.textContent=""}
}
restaurantSelect.addEventListener("change",updateRestaurant);
function showReservation(key,kind){
 purpose=kind||"reservation";form.reset();restaurantSelect.value=Object.hasOwn(restaurants,key)?key:"";
 const p=purposes[purpose];qs("#reservation-title").textContent=p.title;qs("#reservation-intro").textContent=p.intro;qs("#send-request").textContent=p.button;
 const isBooking=purpose==="reservation";
 qs("#booking-fields").hidden=!isBooking;
 qsa("#booking-fields input,#booking-fields select").forEach(el=>{el.disabled=!isBooking});
 const message=form.elements.message;message.placeholder=p.placeholder;
 dateInput.min=todayISO();dateInput.value=todayISO();updateRestaurant();dialog.showModal();
}
document.addEventListener("click",e=>{const button=e.target.closest("[data-reserve]");if(button){showReservation(button.dataset.reserve,button.dataset.purpose)}});
form.addEventListener("submit",e=>{
 e.preventDefault();if(!form.reportValidity())return;
 const r=restaurants[restaurantSelect.value];const fd=new FormData(form);
 const note=String(fd.get("message")||"").trim();let msg="";
 if(purpose==="reservation"){const date=fd.get("date"), time=fd.get("time"),guests=fd.get("guests"),name=String(fd.get("name")||"").trim();msg="Hello "+r.name+", I would like to request a table reservation.\n\nDate: "+date+"\nTime: "+time+"\nGuests: "+guests+(name?"\nName: "+name:"")+(note?"\nNotes: "+note:"")+"\n\nCould you please confirm availability? Thank you!";}
 else {msg="Hello "+r.name+", "+(purpose==="menu"?"could you please share your current menu and prices?":purpose==="takeaway"?"I'd like to ask about takeaway or delivery options.":"I'd like to enquire about group dining and available arrangements.")+(note?"\n\n"+note:"")+"\n\nThank you!";}
 const url=whatsappUrl(r,msg);
 window.open(url,"_blank","noopener,noreferrer");
});
qsa("[data-close]").forEach(b=>b.addEventListener("click",()=>b.closest("dialog").close()));
qsa("dialog").forEach(d=>{d.addEventListener("click",e=>{if(e.target===d)d.close()})});
// Menu readers can open the form with their restaurant already selected.
const initialReservation=new URLSearchParams(location.search).get("reserve");
if(initialReservation==="choose"||Object.hasOwn(restaurants,initialReservation)){
 showReservation(initialReservation);
 const cleanUrl=new URL(location.href);cleanUrl.searchParams.delete("reserve");
 history.replaceState(null,"",cleanUrl.href);
}
const nav=qs("#nav"),navToggle=qs(".nav-toggle");
function closeNav(){nav.classList.remove("open");navToggle.setAttribute("aria-expanded","false");navToggle.setAttribute("aria-label","Open menu")}
navToggle.addEventListener("click",()=>{const open=nav.classList.toggle("open");navToggle.setAttribute("aria-expanded",String(open));navToggle.setAttribute("aria-label",open?"Close menu":"Open menu")});
qsa("nav a").forEach(a=>a.addEventListener("click",closeNav));
document.addEventListener("keydown",e=>{if(e.key==="Escape")closeNav()});
const sections=qsa("main section[id]").filter(s=>qs('nav a[href="#'+s.id+'"], nav a[data-section="'+s.id+'"]'));
if("IntersectionObserver" in window){const observer=new IntersectionObserver(entries=>{for(const e of entries){if(e.isIntersecting){qsa("nav a").forEach(a=>{const active=a.getAttribute("href")==="#"+e.target.id||a.dataset.section===e.target.id;a.classList.toggle("active",active);if(active)a.setAttribute("aria-current","location");else a.removeAttribute("aria-current")})}}},{rootMargin:"-20% 0px -55% 0px"});sections.forEach(s=>observer.observe(s))}
const galleryItems=qsa(".gallery-item"),lightbox=qs("#lightbox");let photoIndex=0;
function showPhoto(i){photoIndex=(i+galleryItems.length)%galleryItems.length;const item=galleryItems[photoIndex];const img=qs("img",lightbox);img.src=item.dataset.image;img.alt=qs("img",item).alt;qs("figcaption",lightbox).textContent=item.dataset.caption;if(!lightbox.open)lightbox.showModal()}
galleryItems.forEach((b,i)=>b.addEventListener("click",()=>showPhoto(i)));
qs(".lightbox-prev").addEventListener("click",()=>showPhoto(photoIndex-1));qs(".lightbox-next").addEventListener("click",()=>showPhoto(photoIndex+1));lightbox.addEventListener("keydown",e=>{if(e.key==="ArrowLeft")showPhoto(photoIndex-1);if(e.key==="ArrowRight")showPhoto(photoIndex+1)});
qs("#year").textContent=new Date().getFullYear();

// Curated selections from the two client-supplied restaurant menus.
// Prices use the printed menu (not delivery-app prices).
const featuredMenus={
 kai:[
  {name:"Karapincha Dragon Roll",category:"Signature rolls",description:"A Japanese fusion maki roll with fragrant curry leaves.",price:"LKR 2,850",image:"assets/h3.jpg"},
  {name:"Salmon Lover Maki",category:"Signature rolls",description:"Salmon-forward maki, a favourite style for sushi lovers.",price:"LKR 3,650",image:"assets/01.jpg"},
  {name:"Spicy Miso Ramen Seafood",category:"Ramen & bowls",description:"A warming bowl of noodles and seafood in a spicy miso broth.",price:"LKR 2,900",image:"assets/00.jpg"},
  {name:"Carpaccio Salmon Sashimi",category:"Sashimi & sushi",description:"Delicate slices of salmon, served carpaccio style.",price:"LKR 2,880",image:"assets/featured/salmon-carpaccio.jpg"},
  {name:"Kai Tempura Mixed Platter",category:"Small plates",description:"A mixed selection of crisp, golden tempura, ideal for sharing.",price:"LKR 4,850",image:"assets/featured/tempura.jpg"},
  {name:"Salmon Avo Don",category:"Ramen & bowls",description:"A Japanese rice bowl topped with salmon and creamy avocado.",price:"LKR 3,900",image:"assets/featured/salmon-avo-don.jpg"}
 ],
 bamboo:[
  {name:"The Bamboo Garden Four Seasons Platter",category:"Appetisers",description:"A generous assortment of bite-sized appetisers for sharing.",price:"LKR 3,650 (R) · 4,650 (L)",image:"assets/featured/four-seasons.jpg"},
  {name:"Sweet & Sour Fish",category:"Seafood",description:"Fish with the bright, tangy flavours of sweet and sour sauce.",price:"LKR 2,150",image:"assets/featured/sweet-sour-fish.jpg"},
  {name:"Hot Butter Cuttlefish",category:"Seafood",description:"Crisp cuttlefish tossed in a rich, spicy hot butter seasoning.",price:"LKR 2,980",image:"assets/featured/hot-butter-cuttlefish.jpg"},
  {name:"Sizzling Mixed Grill",category:"Sizzlers",description:"A hearty mixed grill, served sizzling for a bold dining experience.",price:"LKR 6,850",image:"assets/featured/mixed-grill.jpg"},
  {name:"Mix Chop Suey Rice",category:"Rice & noodles",description:"A satisfying rice dish with a mixed chop suey topping.",price:"LKR 2,850 (R) · 3,890 (L)",image:"assets/featured/chop-suey-rice.jpg"},
  {name:"Vermicelli Noodles Sea-Food",category:"Rice & noodles",description:"Fine vermicelli noodles with seafood and Asian-inspired flavours.",price:"LKR 2,200 (R) · 2,500 (L)",image:"assets/featured/seafood-vermicelli.jpg"}
 ]
};
let featuredBrand="kai",featuredCategory="All dishes";
const featuredSearch=qs("#featured-search"),featuredGrid=qs("#featured-grid"),featuredCategories=qs("#featured-categories");
function renderFeaturedCategories(){
 featuredCategories.replaceChildren();
 const categories=["All dishes",...new Set(featuredMenus[featuredBrand].map(d=>d.category))];
 for(const category of categories){
  const b=document.createElement("button");b.type="button";b.textContent=category;b.classList.toggle("selected",category===featuredCategory);b.setAttribute("aria-pressed",String(category===featuredCategory));
  b.addEventListener("click",()=>{featuredCategory=category;
   qsa("button",featuredCategories).forEach(el=>{const active=el===b;el.classList.toggle("selected",active);el.setAttribute("aria-pressed",String(active))});
   renderFeaturedDishes();
  });featuredCategories.append(b);
 }
}
function renderFeaturedDishes(){
 const query=featuredSearch.value.trim().toLowerCase();
 const dishes=featuredMenus[featuredBrand].filter(d=>(featuredCategory==="All dishes"||d.category===featuredCategory)&&[d.name,d.category,d.description].join(" ").toLowerCase().includes(query));
 featuredGrid.replaceChildren();
 if(!dishes.length){const empty=document.createElement("p");empty.className="empty";empty.textContent="No featured dishes match your search. Try another dish or browse the full menu above.";featuredGrid.append(empty);return}
 for(const dish of dishes){
  const card=document.createElement("article");card.className="menu-card";
  const pic=document.createElement("div");pic.className="menu-image";
  const image=document.createElement("img");image.src=dish.image;image.alt=dish.name;image.loading="lazy";image.decoding="async";pic.append(image);
  const content=document.createElement("div");content.className="menu-content";
  const label=document.createElement("span");label.className="label";label.textContent=dish.category;
  const title=document.createElement("h3");title.textContent=dish.name;
  const desc=document.createElement("p");desc.textContent=dish.description;
  const price=document.createElement("span");price.className="menu-price";price.textContent=dish.price;
  content.append(label,title,desc,price);card.append(pic,content);featuredGrid.append(card);
 }
}
qsa("[data-featured-brand]").forEach(b=>b.addEventListener("click",()=>{
 featuredBrand=b.dataset.featuredBrand;featuredCategory="All dishes";featuredSearch.value="";
 qsa("[data-featured-brand]").forEach(el=>{const active=el===b;el.classList.toggle("selected",active);el.setAttribute("aria-pressed",String(active))});
 renderFeaturedCategories();renderFeaturedDishes();
}));
featuredSearch.addEventListener("input",renderFeaturedDishes);
renderFeaturedCategories();renderFeaturedDishes();
