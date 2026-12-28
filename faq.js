"use strict";
const faqSearch=document.getElementById("faq-search");
const filters=Array.from(document.querySelectorAll("[data-faq-filter]"));
const groups=Array.from(document.querySelectorAll("[data-faq-group]"));
const questions=Array.from(document.querySelectorAll(".faq-item"));
let activeFilter="all";
function normaliseSearch(text){return text.trim().toLowerCase().replace(/\ballergies\b/g,"allergy").replace(/\breservations\b/g,"reservation")}
function renderQuestions(){
 const query=normaliseSearch(faqSearch.value);
 let count=0;
 questions.forEach(item=>{const match=(activeFilter==="all"||item.dataset.faqCategory===activeFilter)&&normaliseSearch(item.textContent).includes(query);item.hidden=!match;if(match)count++;});
 groups.forEach(group=>{group.hidden=!Array.from(group.querySelectorAll(".faq-item")).some(item=>!item.hidden)});
 filters.forEach(button=>{const selected=button.dataset.faqFilter===activeFilter;button.classList.toggle("selected",selected);button.setAttribute("aria-pressed",String(selected))});
 document.getElementById("faq-result").textContent=count+" "+(count===1?"question":"questions");
 document.getElementById("faq-empty").hidden=count!==0;
}
filters.forEach(button=>button.addEventListener("click",()=>{activeFilter=button.dataset.faqFilter;renderQuestions()}));
faqSearch.addEventListener("input",renderQuestions);
const target=location.hash.slice(1);
if(groups.some(group=>group.id===target)){
 activeFilter=target;
 document.getElementById(target).querySelector("details").open=true;
}else if(target.startsWith("question-")){
 const item=document.getElementById(target);
 if(item?.classList.contains("faq-item")){activeFilter=item.dataset.faqCategory;item.open=true}
}
renderQuestions();

const branch=document.getElementById("faq-branch"),message=document.getElementById("faq-message"),number=document.getElementById("faq-number");
const direct=document.getElementById("faq-direct-links");
Object.entries(restaurants).forEach(([key,restaurant])=>{
 const option=document.createElement("option");option.value=key;option.textContent=restaurant.name;branch.append(option);
 const link=document.createElement("a");link.href=whatsappUrl(restaurant,"Hello "+restaurant.name+", I have a question.");link.target="_blank";link.rel="noopener noreferrer";
 const name=document.createElement("strong");name.textContent=restaurant.name;
 const phone=document.createElement("span");phone.textContent=restaurant.whatsappDisplay;
 link.append(name,phone);direct.append(link);
});
const hours=document.getElementById("faq-hours");
hours.replaceChildren();
Object.values(restaurants).forEach((restaurant,i)=>{if(i)hours.append(document.createElement("br"));const name=document.createElement("strong");name.textContent=restaurant.name+": ";hours.append(name,document.createTextNode(restaurant.hours))});
hours.append(document.createElement("br"));
branch.addEventListener("change",()=>{number.textContent=restaurants[branch.value]?"WhatsApp: "+restaurants[branch.value].whatsappDisplay:""});
document.getElementById("faq-enquiry").addEventListener("submit",event=>{
 event.preventDefault();
 const restaurant=restaurants[branch.value],question=message.value.trim();
 if(!restaurant||!question){if(!question){message.setCustomValidity("Please enter your question.");message.reportValidity()}return}
 window.open(whatsappUrl(restaurant,"Hello "+restaurant.name+", I have a question:\n\n"+question),"_blank","noopener,noreferrer");
});
message.addEventListener("input",()=>message.setCustomValidity(""));
