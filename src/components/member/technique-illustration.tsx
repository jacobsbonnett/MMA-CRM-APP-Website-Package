import {techniqueArtwork} from "@/lib/technique-art";
export function TechniqueIllustration({name,category,imageUrl}:{name:string;category?:string;imageUrl?:string}){
  const art=techniqueArtwork(name,category),x=art.index%4,y=Math.floor(art.index/4);
  return <div className={`technique-visual ${imageUrl?"custom-technique-visual":""}`} aria-hidden="true" style={imageUrl?{backgroundImage:`url(${JSON.stringify(imageUrl)})`}:{backgroundPosition:`${x*100/3}% ${y*100/3}%`}}/>;
}
