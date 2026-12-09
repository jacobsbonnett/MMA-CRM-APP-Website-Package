export function techniqueArtwork(name:string,category=""):{index:number;kind:"move"|"category"}{
  const patterns:[RegExp,number][]=[[/^forward breakfall$/i,0],[/^backward breakfall$/i,1],[/^side breakfall$/i,2],[/^forward (and backward )?rolls?$/i,3],[/mount escape|bridge and roll escape/i,8],[/side control.*escape|side control escape/i,9],[/back control escape/i,10],[/^hip escape|shrimping/i,4],[/^bridging$|^bridge movement/i,5],[/^technical stand-up$/i,6],[/^closed guard recognition$/i,7],[/guard pass|passing|torreando|knee-cut|leg drag/i,11],[/armbar/i,12],[/triangle choke/i,13],[/^single-leg takedown$|^single-leg entry$/i,14],[/jab|cross combination/i,15]];
  const match=patterns.find(([pattern])=>pattern.test(name));if(match)return {index:match[1],kind:"move"};
  const text=`${name} ${category}`;
  return {index:/wrestling|takedown|standing/i.test(text)?14:/pass/i.test(text)?11:/submission|choke|lock/i.test(text)?12:/escape|defen/i.test(text)?9:/movement|roll/i.test(text)?3:7,kind:"category"};
}
