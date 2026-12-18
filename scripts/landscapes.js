import { Buffer } from "node:buffer";
// Render a small series of layered landscapes once, outside the client bundle.
import sharp from "sharp";
import { mkdirSync } from "node:fs";

mkdirSync("public/scenes", { recursive: true });
const scenes = {
  sunrise: ["#3b356e","#e17b87","#ffbf80","#fff6ce","#c96868","#75396a","#141944"],
  coast: ["#1058a8","#309fc1","#b3dedd","#ffedc1","#4989a9","#075879","#022844"],
  dusk: ["#0d0b2c","#352878","#cd698b","#ffe9be","#713979","#382463","#080923"],
  forest: ["#0c293e","#206464","#b2cfa0","#fff3bb","#397a6c","#124348","#041b29"],
};
function art([sky,mid,haze,sun,far,near,base], index) {
  let seed = 811 + index * 725;
  const random = () => (seed = 16807 * seed % 2147483647) / 2147483647;
  const x = [1450,700,1520,1240][index], y = [375,345,270,320][index];
  const night = index === 2;
  const lake = index % 2;
  const gradient = (id, a,b) => '<linearGradient id="'+id+'" x2="0" y2="1"><stop stop-color="'+a+'"/><stop offset="1" stop-color="'+b+'"/></linearGradient>';
  let out = '<svg xmlns="http://www.w3.org/2000/svg" width="2560" height="1600" viewBox="0 0 2000 1250"><defs>' +
    gradient("sky",sky,mid)+gradient("horizon",mid,haze)+gradient("lake",mid,base)+
    '<radialGradient id="light"><stop stop-color="'+sun+'" stop-opacity=".75"/><stop offset="1" stop-color="'+sun+'" stop-opacity="0"/></radialGradient></defs>'+
    '<rect width="2000" height="465" fill="url(#sky)"/><rect y="464" width="2000" height="800" fill="url(#horizon)"/>'+
    '<circle cx="'+x+'" cy="'+y+'" r="555" opacity="'+(night?.33:.75)+'" fill="url(#light)"/>';
  if(night) for(let i=0;i<550;i++) out+='<circle cx="'+random()*2000+'" cy="'+random()*480+'" r="'+(random()*1.6)+'" opacity="'+random()+'" fill="#fff"/>';
  out+='<circle cx="'+x+'" cy="'+y+'" r="'+(night ? 58 : index === 0 ? 100 : 76)+'" fill="'+sun+'"/>';
  for (let layer=0;layer<8;layer++) {
    const top = [far,far,near,near,near,base,base,base][layer];
    const phase = random()*7;
    let d = "M-5 1255";
    const height = (lake?355:325) + (lake?68:104)*layer;
    let jitter = 0;
    for (let px=-4;px<=2006;px+=2) {
      const u=px/2000;
      jitter = jitter*.94 + (random()-.5)*(index===0?.6:6);
      const ridge=height+Math.sin(6*u+phase)*92+Math.cos(9*u+layer)*54+Math.sin(u*17+phase)*22+
        (index===0?0:Math.sin(48*u+phase)*14+Math.cos(96*u)*6)+jitter;
      d+="L"+px+" "+ridge.toFixed(1);
      if(index===3 && layer>3 && random()<.36) d+="l1 -"+(5+random()*23).toFixed(1);
    }
    out+=gradient("r"+layer,top,layer<4?haze:base)+'<path d="'+d+'V1255Z" fill="url(#r'+layer+')" opacity="'+(.55+.06*layer)+'"/>';
    if(lake && layer===5) {
      out+='<path fill="url(#lake)" d="M0 786H2000V1250H0Z"/>';
      for(let i=0;i<1500;i++){
        const yy=random()*458, xx=random()*2000;
        out+='<rect x="'+xx+'" y="'+(787+yy)+'" width="'+random()*68+'" height="1.4" fill="'+sun+'" opacity="'+(.02+random()*(Math.abs(xx-x)<yy*.5+60?.37:.07))+'"/>';
      }
    }
  }
  return out+"</svg>";
}
for (const [index,[name,palette]] of Object.entries(scenes).entries()) {
  const svg=art(palette,index);
  await sharp(Buffer.from(svg)).webp({quality:94}).toFile("public/scenes/"+name+".webp");
}
