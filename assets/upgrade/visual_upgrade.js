/* Zona Morta — Visual Upgrade Kit 01
 * Standalone procedural landmark library for Three.js r128.
 * Nothing is spawned automatically. Call ZMAssets.create...() and add the returned Group to your scene.
 */
(function (root) {
  'use strict';
  const T = root.THREE;
  if (!T) { console.warn('[ZMAssets] Three.js non trovato: caricare dopo Three.js.'); return; }
  const mat = (color, roughness=1, metalness=0) => new T.MeshStandardMaterial({color, roughness, metalness});
  const M = {
    concrete: mat(0x77766b), dark: mat(0x292b27), rust: mat(0x75452f), rust2: mat(0x9a5838),
    wood: mat(0x59432e), wood2: mat(0x806344), glass: new T.MeshStandardMaterial({color:0x34454a,roughness:.28,metalness:.25,transparent:true,opacity:.48}),
    roof: mat(0x49483f), plaster: mat(0xaaa18a), faded: mat(0x777c68), yellow: mat(0xc0a34e),
    green: mat(0x465b36), leaf: mat(0x34482d), weeds: mat(0x687343), black: mat(0x171916)
  };
  function group(name){const g=new T.Group();g.name=name;return g;}
  function box(g,x,y,z,w,h,d,m,rx=0,ry=0,rz=0){const o=new T.Mesh(new T.BoxGeometry(w,h,d),m);o.position.set(x,y,z);o.rotation.set(rx,ry,rz);o.castShadow=true;o.receiveShadow=true;g.add(o);return o;}
  function cyl(g,x,y,z,r1,r2,h,m,seg=8,rx=0,rz=0){const o=new T.Mesh(new T.CylinderGeometry(r1,r2,h,seg),m);o.position.set(x,y,z);o.rotation.set(rx,0,rz);o.castShadow=true;o.receiveShadow=true;g.add(o);return o;}
  function roofSlab(g,x,y,z,w,d,angle=0){return box(g,x,y,z,w,.18,d,M.roof,angle,0,0);}
  function createGasStation(){
    const g=group('ZM_Abandoned_Gas_Station');
    box(g,0,.14,0,11,.28,8,M.concrete);
    // kiosk shell, broken roof and service windows
    box(g,0,1.55,-1.1,5.2,2.8,3.2,M.plaster);
    box(g,0,2.98,-1.1,5.55,.24,3.55,M.roof,.02,0,-.025);
    box(g,-1.45,1.85,.54,1.05,1.05,.08,M.glass);
    box(g,1.25,1.65,.55,1.35,.72,.08,M.dark);
    box(g,0,2.42,.58,2.7,.18,.12,M.rust);
    // torn canopy on two battered posts
    box(g,0,3.45,2.6,8.5,.24,3.1,M.faded,.04,0,-.025);
    for(const x of [-3.65,3.65]) cyl(g,x,1.82,2.55,.13,.17,3.3,M.rust,8);
    box(g,0,3.58,2.6,8.7,.12,3.25,M.rust,.03,0,.01);
    // two pumps with hoses and display panels
    for(const x of [-2.05,0,2.05]){
      box(g,x,.78,2.05,.72,1.35,.62,M.rust2);
      box(g,x,.98,1.72,.43,.35,.035,M.black);
      box(g,x,.35,1.72,.52,.13,.05,M.dark);
      cyl(g,x+.28,.62,2.12,.035,.035,.62,M.black,6,Math.PI/2);
    }
    // weeds, debris and a fallen sign
    box(g,-4.3,.55,-2.1,1.5,.12,.55,M.rust,.12,0,.25);
    for(let i=0;i<13;i++){const x=-5+((i*37)%97)/10,z=-3+((i*19)%53)/10;const h=.25+(i%4)*.13;box(g,x,h/2,z,.06,h,.06,M.weeds,0,i*.7,.1);}
    return g;
  }
  function createRuinedHouse(){
    const g=group('ZM_Ruined_House');
    box(g,0,.12,0,7.6,.24,6.2,M.concrete);
    box(g,0,1.55,-2.9,7.2,3.0,.22,M.faded);
    box(g,-3.5,1.55,0,.22,3,5.9,M.plaster);
    box(g,3.5,1.55,-.4,.22,3,5.1,M.plaster);
    box(g,0,1.55,2.9,7.2,3,.22,M.plaster);
    // broken roof sections leave the interior exposed
    roofSlab(g,-1.65,3.12,-1.3,3.5,3.2,-.12);
    roofSlab(g,2.45,3.05,-2.1,2.0,2.0,.08);
    // door, window frames, collapsed beam and interior rubble
    box(g,-.7,1.1,2.79,1.15,2.1,.08,M.dark);
    box(g,-2.3,1.9,-2.76,1.35,1.0,.12,M.dark);
    box(g,-2.3,1.9,-2.66,1.18,.82,.08,M.glass);
    box(g,1.8,.22,.4,2.6,.35,.8,M.concrete,.08,0,.3);
    box(g,.4,.18,-1.3,2.2,.3,.45,M.wood,.15,0,-.22);
    box(g,1.2,.12,1.8,1.1,.22,.7,M.roof);
    return g;
  }
  function createWreckedSedan(){
    const g=group('ZM_Wrecked_Sedan');
    box(g,0,.72,0,4.2,.72,1.85,M.rust2,0,0,0);
    box(g,0,1.28,-.05,2.35,.72,1.62,M.dark,0,0,0);
    box(g,-.02,1.31,.79,1.8,.48,.035,M.glass);
    box(g,-.02,1.31,-.79,1.8,.48,.035,M.glass);
    box(g,-1.2,1.33,0,.035,.5,1.4,M.glass,0,0,.08);
    box(g,1.15,1.3,0,.035,.45,1.35,M.glass,0,0,-.08);
    box(g,0,1.63,-.05,2.5,.12,1.8,M.rust,-.04,0,.02);
    for(const x of [-1.35,1.35]) for(const z of [-.98,.98]){
      cyl(g,x,.48,z,.43,.43,.22,M.black,12,Math.PI/2);
      cyl(g,x,.48,z*1.04,.2,.2,.24,M.rust,8,Math.PI/2);
    }
    box(g,-2.08,.6,0,.12,.22,1.2,M.yellow);
    box(g,2.08,.6,0,.12,.18,1.2,M.black);
    // hood buckled and trunk slightly open
    box(g,-1.55,1.15,0,.95,.12,1.8,M.rust,-.16,0,.03);
    box(g,1.65,1.08,0,.8,.1,1.8,M.rust,.14,0,0);
    return g;
  }
  function createRoadBarricade(){
    const g=group('ZM_Road_Barricade');
    box(g,0,.78,0,3.6,.72,.3,M.rust2);
    for(let i=0;i<4;i++) box(g,-1.3+i*.85,.8,.17,.34,.76,.035,M.yellow,0,0,-.48);
    for(const x of [-1.45,1.45]){box(g,x,.3,0,.18,.6,.18,M.wood);box(g,x,.12,0,.65,.14,.5,M.concrete);}
    return g;
  }
  function createOvergrowth(){
    const g=group('ZM_Overgrowth_Patch');
    for(let i=0;i<22;i++){
      const a=i*2.399, r=.25+(i%6)*.18, x=Math.cos(a)*r,z=Math.sin(a)*r,h=.35+(i%5)*.16;
      const blade=box(g,x,h/2,z,.055,h,.055,M.weeds,0,a,.13);
      blade.rotation.z=Math.sin(a)*.25;
    }
    for(let i=0;i<5;i++){const x=Math.sin(i*4.2)*.75,z=Math.cos(i*3.1)*.7;cyl(g,x,.28,z,.18,.28,.55,M.green,6);}
    return g;
  }
  root.ZMAssets = Object.freeze({version:'1.0.0',createGasStation,createRuinedHouse,createWreckedSedan,createRoadBarricade,createOvergrowth});
})(window);
