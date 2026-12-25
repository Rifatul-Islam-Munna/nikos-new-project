type Source = "UPLOAD" | "YOUTUBE" | "VIMEO";
type Playback = {videoSource:Source;videoUrl?:string|null;uploadedVideoUrl?:string|null;autoplay?:boolean;muted?:boolean;loop?:boolean;showControls?:boolean;allowFullscreen?:boolean};

export function normalizeFilmVideo(source:Source,input:string):string|null {
 const value=input.trim();if(!value)return null;
 if(source==="UPLOAD") {
  if(/^\/(?!\/)/.test(value)&&!/[\\\s<>]/.test(value))return value;
  try{const url=new URL(value);return ["http:","https:"].includes(url.protocol)&&!url.username&&!url.password?url.href:null;}catch{return null;}
 }
 const idPattern=source==="YOUTUBE"?/^[A-Za-z0-9_-]{11}$/:/^\d{1,12}$/;
 if(idPattern.test(value))return source==="YOUTUBE"?`https://www.youtube.com/watch?v=${value}`:`https://vimeo.com/${value}`;
 try{
  const url=new URL(value);if(url.protocol!=="https:"||url.username||url.password)return null;
  const parts=url.pathname.split("/").filter(Boolean);
  if(source==="YOUTUBE") {
   let id:string|null=null;
   if(url.hostname==="youtu.be")id=parts[0]??null;
   else if(["youtube.com","www.youtube.com","m.youtube.com","youtube-nocookie.com","www.youtube-nocookie.com"].includes(url.hostname))id=parts[0]==="watch"?url.searchParams.get("v"): ["embed","shorts","live"].includes(parts[0])?parts[1]:null;
   return id&&idPattern.test(id)?`https://www.youtube.com/watch?v=${id}`:null;
  }
  if(!["vimeo.com","www.vimeo.com","player.vimeo.com"].includes(url.hostname))return null;
  const id=parts[0]==="video"?parts[1]:parts[0];if(!id||!idPattern.test(id))return null;
  const hash=url.searchParams.get("h")||(parts[0]!=="video"?parts[1]:null);
  if(hash&&!/^[A-Za-z0-9]+$/.test(hash))return null;
  return `https://vimeo.com/${id}${hash?`?h=${hash}`:""}`;
 }catch{return null;}
}

export function getFilmPlayer(film:Playback):{kind:"direct"|"embed";url:string}|null {
 const url=normalizeFilmVideo(film.videoSource,film.videoSource==="UPLOAD"?(film.uploadedVideoUrl||film.videoUrl||""):(film.videoUrl||""));
 if(!url)return null;if(film.videoSource==="UPLOAD")return {kind:"direct",url};
 const normalized=new URL(url);const id=film.videoSource==="YOUTUBE"?normalized.searchParams.get("v")!:normalized.pathname.slice(1);
 const embed=new URL(film.videoSource==="YOUTUBE"?`https://www.youtube.com/embed/${id}`:`https://player.vimeo.com/video/${id}`);
 const hash=normalized.searchParams.get("h");if(hash)embed.searchParams.set("h",hash);
 embed.searchParams.set("autoplay",film.autoplay?"1":"0");embed.searchParams.set(film.videoSource==="YOUTUBE"?"mute":"muted",film.muted?"1":"0");embed.searchParams.set("loop",film.loop?"1":"0");embed.searchParams.set("controls",film.showControls===false?"0":"1");
 if(film.videoSource==="YOUTUBE"){embed.searchParams.set("playsinline","1");embed.searchParams.set("fs",film.allowFullscreen===false?"0":"1");if(film.loop)embed.searchParams.set("playlist",id);}
 return {kind:"embed",url:embed.href};
}
