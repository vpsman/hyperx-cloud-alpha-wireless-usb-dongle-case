// Millimetres. Origin at front centre of PCB in XY, tray exterior in Z.
// Photo-based defaults, not factory dimensions. Lid faces the pairing button.
export const example={length:27.25,width:15,thick:.85,top:1.9,bottom:1.85,plugW:12,plugH:4.5,
  offset:0,side:0,space:.3,extra:0,bite:.20,front:6.25,rear:8.8,
  pinX:17.35,pinY:0,rest:1.04,preload:.07,pegX:7.25,pegY:-6.1,backX:22.5,backY:0,pegD:1.0,backD:1.14,
  antennaX:21.15,antennaY:6.05,antennaD:.78};
export function design(kernel,p) {
  const {Manifold:M}=kernel, owned=[];
  const keep=obj=>{owned.push(obj);return obj};
  const move=(obj,x,y,z)=>keep(obj.translate([x,y,z]));
  const box=(x0,x1,y0,y1,z0,z1)=>move(keep(M.cube([x1-x0,y1-y0,z1-z0])),x0,y0,z0);
  const union=items=>keep(M.union(items));
  const cut=(obj,...tools)=>keep(M.difference([obj,...tools]));
  const common=(a,b)=>keep(M.intersection([a,b]));
  const hull=pts=>keep(M.hull(pts));
  const {length:L,width:W,thick:T,space:g,side:dy,offset:dz}=p;
  const lidSkin=.80, wall=1.22,skin=.50, inner=W/2+g, a=inner+wall, x0=-g-1.02, x1=L+g+.96;
  const hw=p.plugW/2+.32,hh=p.plugH/2+.25;
  const under=Math.max(1.95,p.bottom+.22,hh-dz-T/2)+p.extra;
  const above=Math.max(2.05,p.top+.17,hh+dz-T/2)+p.extra;
  const zB=skin+under, zT=zB+T, zP=zB+T/2+dz, seam=zT+above, H=seam+lidSkin;
  const pads=[p.front,L-p.rear], clips=[pads[0]+3.65,pads[1]-3.65];
  const check=(ok,msg)=>{if(!ok)throw Error(msg)};
  check(Math.abs(dy)+hw<=inner-.46,'USB opening reaches a side wall. Check board width and plug offset.');
  check(p.front>=1.6 && p.rear>=1.6 && pads[1]-pads[0]>=11.9,'Move the edge supports closer to their respective ends.');
  const holes=[[p.pegX,p.pegY,p.pegD],[p.backX,p.backY,p.backD],[p.antennaX,p.antennaY,p.antennaD]];
  const {pinX:bx,pinY:by}=p;
  check(bx>=10&&bx+8.80<L+.15&&Math.abs(by)<W/2-4.9,'Keep the button near the centreline with 8.7 mm behind it for the spring.');
  check(holes.every(([x,y,d])=>x>5.2&&x<L-1.6&&Math.abs(y)<W/2-d/2-.2),'Keep locator centres inside the board outline, clear of the USB mount.');
  check(p.backX-p.pegX>5 && holes.slice(0,2).every(([x,y])=>Math.hypot(x-p.antennaX,y-p.antennaY)>2.5),'Keep the three locator seats separate.');
  check(above>p.rest+.45,'Reduce the button post clearance.');
  const cylinder=(x,y,z,h,r,tip=r)=>move(keep(M.cylinder(h,r,tip,36)),x,y,z);
  // Capsules define constant-width, rounded tool paths in the lid.
  const slot=(x,y,u,v,r)=>keep(M.hull([cylinder(x,y,seam-.2,lidSkin+.4,r),cylinder(u,v,seam-.2,lidSkin+.4,r)]));
  // Loft two rounded rectangles with a small exterior bevel at the build plate.
  function ring(x,y,r,z,left,right){
    const pts=[];
    for(let i=0;i<4;i++)for(let j=0;j<=8;j++){
      const angle=Math.PI*(i+j/8)/2;
      pts.push([(i===0||i===3?right-x-r:left+x+r)+r*Math.cos(angle),
        (i<2?y-r:r-y)+r*Math.sin(angle),z]);
    }
    return pts;
  }
  function shell(z,dir,height){
    const row=(bevel,d)=>ring(bevel,a-bevel,1.60-bevel,z+dir*d,x0,x1);
    return hull([...row(.30,0),...row(0,.30),...row(0,height)]);
  }
  // Convex YZ profiles along X. Outward normal follows sign.
  function rib(c,w,s,pts){
    return hull([c-w/2,c+w/2].flatMap(x=>pts.map(([y,d])=>[x,s*y,seam-d])));
  }
  try{
    const cavity=hull([skin,seam+skin+1].flatMap(z=>ring(0,inner,.40,z,-g,L+g)));
    const trayCuts=[cavity,box(x0-1,.05,dy-hw,dy+hw,zP-hh-skin<.25?skin:zP-hh,seam+skin+1)];
    const trayAdd=[];
    // Add three layers outside the mating plane. The original spring
    // and its rib are translated outward to keep the flex section intact.
    const extraSkin=lidSkin-skin;
    const relief=box(bx-3.00,bx+9.00,by-2.70,by+2.70,seam-.1,seam+extraSkin);
    const lidAdd=[cut(shell(H,-1,lidSkin),relief)];
    // The thin faces print flat. Ribs rise from them on the inside only.
    // Avoid the USB mount, solder tails and antenna. Preserve a clear strip
    // above the edge contacts. The transverse beam also shades the LED.
    const beam=bx-4.7;
    lidAdd.push(box(beam-1.10,beam+1.10,-inner+.25,inner-.25,seam-.30,seam+.08));
    lidAdd.push(box(bx-1.35,bx+8.90,by-1.95,by+1.95,seam+extraSkin-.20,seam+extraSkin+.08));
    trayAdd.push(box(.50,pads[1],-.66,.66,skin-.08,skin+.30));
    for(const s of [-1,1]){
      const near=inner-1.09,far=inner-.18;
      lidAdd.push(box(4.95,pads[1]+1.10,s>0?near:-far,s>0?far:-near,seam-.30,seam+.08));
      const y=s*3.55;
      trayAdd.push(box(5.3,pads[1],y-.48,y+.48,skin-.08,skin+.30));
    }
    // Plug surround is split at the opening. The upper portion prints from the lid.
    if(seam-zP-hh>=.42)lidAdd.push(box(x0,-g,dy-hw+.21,dy+hw-.21,zP+hh,seam+.1));
    for(const s of [-1,1]){
      const foot=(x,ylo,yhi,lo,hi)=>box(x-1.10,x+1.10,s===1?ylo:-yhi,s===1?yhi:-ylo,lo,hi);
      for(const x of pads){
        trayAdd.push(foot(x,W/2-.66,inner+.16,skin-.1,zB));
        const upper=foot(x,W/2-.72,inner-.17,zT-p.preload,seam+.1);
        // Keep the edge pad clear of the locator, including its lead-in.
        lidAdd.push(s<0 && x===pads[0]?cut(upper,box(x+.32,x+1.3,-a,0,zT-.25,seam+.2)):upper);
      }
      for(const x of clips){
        // Keep 0.18 mm running clearance. The bead rides the wall, then seats
        // in a closed recess. Both printed overhangs rise at least 1:1.
        const b=inner-.18, reach=.18+p.bite;
        lidAdd.push(rib(x,3.90,s,[[b-.91,-.10],[b,-.10],[b,1.62],[b-.12,1.74],[b-.91,1.74]]));
        lidAdd.push(rib(x,3.84,s,[[b-.10,.46],[b,.46],[b+reach,.90],[b+reach,1.06],[b,1.58],[b-.10,1.58]]));
        trayCuts.push(rib(x,4.12,s,[[inner-.12,.64],[inner,.64],[inner+.39,1.03],[inner+.39,1.17],[inner,1.64],[inner-.12,1.64]]));
      }
    }
    // Two flat shoulders sit against the tray alongside the USB opening.
    // These are the fore/aft datum. Keep the existing side clearance.
    const sideGap=.12;
    for(const s of [-1,1]){
      const out=inner-sideGap, inside=out-1.23;
      const row=(depth,k)=>[[k,inside+k],[1.68-k,inside+k],
        [1.68-k,out-k],[.40+k,out-k],[k,out-.40-k]]
        .map(([u,v])=>[-g+u,s*v,seam-depth]);
      lidAdd.push(hull([...row(-.10,0),...row(.85,0),...row(1.15,.30)]));
    }
    // A single centred land bears against the most flexible part of the
    // rear wall. Its tapered entry cams the wall out on assembly. A short
    // straight contact face holds the lid against both front shoulders.
    // The relief under the button ends before this pad starts.
    const preloadX=.12, rear=L+g, heel=rear-1.00;
    check(heel>bx+9.15,'Rear pad reaches the flexure relief.');
    const padRow=(depth,k)=>[[heel,-1.45],[rear-.28,-1.45],
      [rear+preloadX-k,-.50],[rear+preloadX-k,.50],
      [rear-.28,1.45],[heel,1.45]].map(([x,y])=>[x,y,seam-depth]);
    const thrust=hull([...padRow(-.10,0),...padRow(.70,0),...padRow(1.20,.38)]);
    lidAdd.push(thrust);
    // The front peg is relieved towards the centre peg. The smaller
    // antenna-side peg starts engaging after the first two have aligned.
    const axis=Math.atan2(p.backY-p.pegY,p.backX-p.pegX)*180/Math.PI;
    holes.forEach(([x,y,diameter],i)=>{
      const r=diameter/2,foot=[1.01,1.17,.87][i];
      const postHeight=i===2?Math.min(T*.80,.74):Math.min(T+.14,1.25);
      trayAdd.push(cylinder(x,y,skin-.10,under+.10,foot+.07,foot));
      const shoulder=cylinder(0,0,zB-.08,postHeight-.14,r);
      const tip=cylinder(0,0,zB+postHeight-.22,.22,r,Math.max(.29,r-.18));
      const peg=union([shoulder,tip]);
      trayAdd.push(move(i?peg:keep(keep(peg.scale([.82,1,1])).rotate([0,0,axis])),x,y,0));
    });
    // The tongue is printed flat with the lid. A short inner post sits
    // above the dome. A rounded slot and relief holes avoid sharp roots.
    lidAdd.push(cylinder(bx,by,zT+p.rest,above-p.rest+extraSkin-.10,1.02,1.30));
    const flexCuts=[slot(bx-2.52,by-1.63,bx-2.52,by+1.63,.285)];
    for(const s of [-1,1]){
      const root=bx+8.30, edge=by+s*2.7;
      flexCuts.push(slot(bx-2.52,by+s*1.63,bx-1.45,edge,.285),
        slot(bx-1.45,edge,root,edge,.285),cylinder(root,edge,seam-.2,lidSkin+.4,.56));
    }
    // Shallow rear thumbnail scallop, with a web left between it and the board.
    trayCuts.push(hull([x1-.52,x1+.5].flatMap(x=>[[-3,seam+.3],[-1.95,seam-.62],[1.95,seam-.62],[3,seam+.3]].map(([y,z])=>[x,y,z]))));
    const base=union([cut(shell(0,1,seam),...trayCuts),...trayAdd]);
    const cap=cut(union(lidAdd),...flexCuts);
    const pcb=cut(box(0,L,-W/2,W/2,zB,zT),...holes.map(([x,y,d],i)=>cylinder(x,y,zB-.3,T+.6,[.655,.75,.515][i])));
    const plug=box(-15,.01,dy-p.plugW/2,dy+p.plugW/2,zP-p.plugH/2,zP+p.plugH/2);
    // Include the rear metal tongue and two solder joints seen in the side photos.
    const mount=box(0,4.7,dy-p.plugW/2,dy+p.plugW/2,zT,Math.max(zT+.05,zP+p.plugH/2));
    const solder=union([-1,1].map(s=>box(.7,4.65,s*5.7-1.04,s*5.7+1.04,zB-Math.min(1.85,p.bottom),zB)));
    // Four intentional edge contacts flex the lid slightly on closing.
    // Only the measured pad rectangles may overlap the nominal board.
    const padZones=pads.flatMap(x=>[-1,1].map(s=>box(x-1.12,x+1.12,s*W/2-.74,s*W/2+.74,zT-.24,zT+.05)));
    const button=cylinder(bx,by,zT,.87,1.29);
    const chips=union([[.33,0,4.7],[.49,3.4,2.2],[.52,-3.3,2.7]].map(([q,y,w])=>
      box(L*q-w/2,L*q+w/2,y-w/2,y+w/2,zB-1.10,zB)));
    const led=box(L*.465-.7,L*.465+.7,-.7,.7,zT,zT+.71);
    const passives=box(7.55,10.25,4.12,5.48,zT,zT+.8);
    check(p.rest>.87,'Increase Post above PCB to leave the switch free to release.');
    for(const [one,two] of [[base,cut(cap,thrust)],[base,pcb],[cap,cut(pcb,...padZones)],[cap,button],[cap,led],[cap,passives],[base,chips],...[plug,mount,solder].flatMap(o=>[[base,o],[cap,o]])]){
      check(common(one,two).volume()<1e-6,'Clearance conflict. Recheck dimensions.');
    }
    if (p.audit) {
      const contact=common(base,cap);
      const bounds=contact.boundingBox();
      const close=(a,b)=>Math.abs(a-b)<1e-5;
      check(contact.volume()>0 && close(bounds.min[0],rear)
        && close(bounds.max[0],rear+preloadX)
        && Math.max(-bounds.min[1],bounds.max[1])<.80,
        'Only the rear land should deflect the tray.');
      console.log('Unflexed contact',bounds,contact.volume());
      // Test a small perturbation in each direction. The planar rear
      // relief represents the fully seated contact surface, not an FEA.
      const seated=cut(base,box(rear,rear+preloadX,-1.6,1.6,seam-1.3,H));
      check(common(seated,cap).volume()<1e-7,'Seating conflict');
      for(const dx of [-.01,.01]){
        const shifted=move(cap,dx,0,0);
        const hit=common(seated,shifted);
        check(hit.volume()>1e-5,'Axial gap');
        if(dx<0) for(const side of [-1,1]){
          check(common(hit,box(-g-.1,-g+.1,side*7-.6,side*7+.6,seam-1.2,H)).volume()>1e-5,'Missing USB shoulder');
        }
        else check(hit.boundingBox().min[0]>=rear+preloadX-1e-6,'Missing rear contact');
        console.log('Axial shift',dx,'contact volume',hit.volume());
      }
      for(const dy of [-.026,-.023,.023,.026]){
        const shifted=move(cap,0,dy,0);
        check((common(seated,shifted).volume()>1e-6)===(Math.abs(dy)>.024),'Side fit changed');
      }
    }
    const mesh=obj=>{
      const clean=keep(keep(obj.asOriginal()).simplify(.0001));
      const m=clean.getMesh(), v=m.vertProperties, f=m.triVerts;
      check(clean.volume()>0 && clean.genus()>=0,'Empty or disconnected solid.');
      return {v,f,volume:clean.volume()};
    };
    return {base:mesh(base),cap:mesh(cap),
      pcb:mesh(pcb),plug:mesh(plug),x0,x1,inner,a,seam,H,zP,zB,zT,under,above,clips,pads,L,W,holes};
  }finally{for(const obj of owned.reverse())obj.delete()}
}
export function layout(d){
  const shift=90-(d.x0+d.x1)/2;
  return [d.base,d.cap].map(({v,f},i)=>{
    const coords=v.slice();
    for(let k=0;k<v.length;k+=3){
      coords[k]=v[k]+shift;
      coords[k+1]=90+(i?1:-1)*(d.a+3.5)+(i?-1:1)*v[k+1];
      coords[k+2]=i?Math.max(0,d.H-v[k+2]):v[k+2];
    }
    return {v:coords,f,name:i?'Lid':'Tray'};
  });
}
