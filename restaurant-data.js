"use strict";
// Shared branch details and WhatsApp routing. Numbers supplied by project client.
const restaurants = {
 colombo:{name:"Sushi Kai · Jawatte",type:"Japanese fusion",address:"127 Thimbirigasyaya Road, Colombo 05",hours:"Daily · 11:00 AM – 10:30 PM",phone:"+94 11 208 1918",tel:"+94112081918",whatsapp:"94771566568",whatsappDisplay:"+94 77 156 6568",map:"Sushi Kai 127 Thimbirigasyaya Road Colombo Sri Lanka"},
 thalawathugoda:{name:"Sushi Kai · Thalawathugoda",type:"Japanese fusion",address:"565 Madiwela Road, Thalawathugoda",hours:"Daily · 11:30 AM – 11:00 PM",phone:"+94 75 900 0660",tel:"+94759000660",whatsapp:"94759000660",whatsappDisplay:"+94 75 900 0660",map:"Sushi Kai 565 Madiwela Road Thalawathugoda Sri Lanka"},
 bamboo:{name:"The Bamboo Garden · Nawala",type:"Asian fusion · Sushi Kai available",address:"282 Nawala Road, Sri Jayawardenepura Kotte",hours:"Daily · 11:00 AM – 11:00 PM",phone:"+94 11 288 2560",tel:"+94112882560",whatsapp:"94786898976",whatsappDisplay:"+94 78 689 8976",map:"The Bamboo Garden by Sushi Kai 282 Nawala Road Sri Lanka"}
};
function whatsappUrl(restaurant,message){return "https://wa.me/"+restaurant.whatsapp+"?text="+encodeURIComponent(message)}
