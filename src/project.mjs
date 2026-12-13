import {readFileSync} from 'node:fs';
const load = name => readFileSync(new URL(name, import.meta.url), 'utf8');
import {zipSync,strToU8,zlibSync} from 'fflate';

// Generate the two thumbnail sizes referenced by Bambu Studio's project.
function chunk(name,data){
 const b=new Uint8Array(12+data.length),dv=new DataView(b.buffer);
 dv.setUint32(0,data.length);b.set(strToU8(name),4);b.set(data,8);
 let c=-1;
 for(let i=4;i<8+data.length;++i){
   c^=b[i]; for(let j=0;j<8;++j)c=(c>>>1)^((c&1)?0xedb88320:0);
 }
 dv.setUint32(8+data.length,~c);return b;
}
function thumbnail(parts,n){
 const row=n*4+1,rgba=new Uint8Array(row*n),depth=new Float32Array(n*n).fill(-Infinity);
 let x0=Infinity,y0=Infinity,x1=-Infinity,y1=-Infinity;
 const pieces=parts.map(({v,f})=>{
  const a=v.slice();
  for(let i=0;i<v.length;i+=3){
    const x=v[i]*.92-v[i+1]*.392, y=v[i]*.392+v[i+1]*.92,z=v[i+2];
    a[i]=x;a[i+1]=-y*.86-z*.51;a[i+2]=z*.86-y*.51;
    x0=Math.min(x0,x);x1=Math.max(x1,x);y0=Math.min(y0,a[i+1]);y1=Math.max(y1,a[i+1]);
  }
  return {a,f}
 });
 const scale=.90*n/Math.max(x1-x0,y1-y0);
 for(const {a,f} of pieces){
  for(let i=0;i<a.length;i+=3){
    a[i]=(a[i]-(x1+x0)/2)*scale+n/2;a[i+1]=(a[i+1]-(y1+y0)/2)*scale+n/2;a[i+2]*=scale;
  }
  for(let j=0;j<f.length;j+=3){
    const i=3*f[j],b=3*f[j+1],c=3*f[j+2],x=a[i],y=a[i+1],z=a[i+2];
    const u=a[b]-x,v=a[b+1]-y,q=a[b+2]-z,s=a[c]-x,t=a[c+1]-y,m=a[c+2]-z,D=u*t-v*s;
    if(D>=-1e-8)continue;
    const nx=q*t-v*m,ny=u*m-q*s;
    const tone=48+99*Math.max(0,(-.4*nx-.78*ny-.47*D)/Math.hypot(nx,ny,D));
    for(let py=Math.ceil(Math.min(y,a[b+1],a[c+1]));py<=Math.max(y,a[b+1],a[c+1]);py++)
     for(let px=Math.ceil(Math.min(x,a[b],a[c]));px<=Math.max(x,a[b],a[c]);px++){
      const l=((px-x)*t-(py-y)*s)/D,k=(u*(py-y)-v*(px-x))/D;
      if(l<-.00001||k<-.00001||l+k>1.00001)continue;
      const loc=py*n+px,d=z+q*l+m*k;if(d<=depth[loc])continue;
      depth[loc]=d;const o=py*row+px*4+1;rgba[o]=tone;rgba[o+1]=tone+8;rgba[o+2]=tone+12;rgba[o+3]=255;
     }
  }
 }
 const hdr=new Uint8Array(13),dv=new DataView(hdr.buffer);dv.setUint32(0,n);dv.setUint32(4,n);hdr.set([8,6],8);
 const blocks=[new Uint8Array([137,80,78,71,13,10,26,10]),chunk('IHDR',hdr),chunk('IDAT',zlibSync(rgba)),chunk('IEND',new Uint8Array())];
 const out=new Uint8Array(blocks.reduce((sum,b)=>sum+b.length,0));let o=0;
 for(const b of blocks){out.set(b,o);o+=b.length}return out
}

// Keep the Studio project and process settings intact when resizing. In the
// native format meshes are local to the part, with offsets on build items.
export function threeMF(parts){
 if(parts.length!==2) throw Error('Expected the tray and lid.');
 const files=JSON.parse(load('bambu-template.json'));
 const config='Metadata/model_settings.config',model='3D/3dmodel.model';
 files['Metadata/project_settings.config']=load('a1-mini.json');
 for(const [index,{v,f}] of parts.entries()){
  const id=(index+1)*2,key='3D/Objects/object_'+(index+1)+'.model';
  const center=[0,1,2].map(axis=>{
   let min=Infinity,max=-Infinity;
   for(let j=axis;j<v.length;j+=3){min=Math.min(v[j],min);max=Math.max(v[j],max)}
   return (min+max)/2;
  });
  let xml='<mesh>\n    <vertices>\n';
  for(let j=0;j<v.length;j+=3)xml+='     <vertex x="'+(v[j]-center[0]).toFixed(7)+'" y="'+(v[j+1]-center[1]).toFixed(7)+'" z="'+(v[j+2]-center[2]).toFixed(7)+'"/>\n';
  xml+='    </vertices>\n    <triangles>\n';
  for(let j=0;j<f.length;j+=3)xml+='     <triangle v1="'+f[j]+'" v2="'+f[j+1]+'" v3="'+f[j+2]+'"/>\n';
  files[key]=files[key].replace('<mesh/>',xml+'    </triangles>\n   </mesh>');
  files[model]=files[model].replace(new RegExp('(<item objectid="'+id+'"[^>]*transform=")[^"]+'),(_,prefix)=>prefix+'1 0 0 0 1 0 0 0 1 '+center.join(' '));
  files[config]=files[config].replace(new RegExp('<object id="'+id+'">.*?</object>','s'),obj=>
    obj.replace(/face_count="[0-9]+"/g,'face_count="'+f.length/3+'"').replace(/source_offset_([xyz])" value="[^"]+"/g,(_,axis)=>'source_offset_'+axis+'" value="'+center['xyz'.indexOf(axis)]+'"'));
 }
 const out={};
 for(const [k,v] of Object.entries(files))out[k]=strToU8(v);
 out['Metadata/plate_1.png']=thumbnail(parts,512);
 out['Metadata/plate_1_small.png']=thumbnail(parts,128);
 return zipSync(out);
}
