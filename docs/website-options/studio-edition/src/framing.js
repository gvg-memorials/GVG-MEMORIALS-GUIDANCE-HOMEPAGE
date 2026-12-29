// Non-destructive photo framing shared by the gallery, detail view and comparison.
// Coordinates refer to the published 800px photos, or to the larger recent photographs.
// Each outline follows the stone itself. The browser never draws the surrounding lawn.
(() => {
  const box=(x1,y1,x2,y2)=>[x1,y1,x2,y1,x2,y2,x1,y2];
  const frames={
    1:[800,1201,box(0,293,800,1201)],
    2:[800,600,[2,92,799,60,798,551,2,516]],
    3:[800,534,box(0,9,800,530)],
    4:[800,515,[21,17,790,30,782,461,24,488]],
    5:[800,1423,[
      84,942,132,935,121,899,115,863,118,833,126,815,126,804,116,792,122,781,139,773,159,770,179,773,191,787,183,799,183,810,196,831,198,853,195,898,190,920,
      215,917,205,856,224,854,217,529,239,521,257,510,271,495,285,475,298,444,360,440,358,417,370,403,410,392,441,382,465,380,484,384,498,389,517,402,517,448,
      559,450,576,478,588,495,609,512,632,524,647,530,637,828,664,840,665,804,666,765,677,747,669,733,675,722,694,718,712,720,727,731,719,741,718,750,729,767,727,810,716,856,718,887,
      799,923,799,999,706,1039,622,1068,484,1102,330,1138,149,1179,124,1114,85,1013,76,970
    ]],
    6:[800,600,[81,91,682,89,651,482,138,482]],
    7:[800,600,[42,154,730,154,742,493,37,503]],
    8:[800,600,[73,158,737,155,761,483,31,477]],
    9:[800,534,[1,63,267,0,800,0,800,361,448,532,194,532,1,180]],
    10:[800,600,[71,75,666,115,664,423,76,454]],
    11:[800,1067,[
      139,919,148,880,172,841,209,764,243,711,273,667,313,630,312,561,298,515,298,476,307,452,325,433,343,421,364,414,391,413,433,423,469,428,499,422,534,402,
      556,507,574,619,581,697,574,788,557,861,528,924,249,923,225,904,171,901,152,916
    ]],
    12:[800,601,[104,176,648,163,655,442,106,443]],
    13:[800,482,[13,46,786,18,777,468,27,445]],
    14:[800,534,box(0,50,800,534)],
    15:[800,601,[46,262,755,251,786,522,19,533]],
    16:[800,601,[118,141,700,138,706,447,115,446]],
    17:[800,1067,[233,169,577,145,707,948,136,949]],
    18:[800,455,[36,23,763,13,786,437,17,437]],
    20:[800,534,box(0,97,800,534)],
    21:[1600,1067,box(270,232,1330,835)],
    22:[1600,1067,box(270,226,1330,840)],
    23:[1600,1067,box(270,233,1330,834)],
    24:[1600,1067,box(270,200,1330,867)]
  };
  // Use fractions so framing stays exact at every responsive size and screen density.
  function spec(id,img){
    const [w,h,pts]=frames[id]||[img.width,img.height,box(0,0,img.width,img.height)];
    const points=[];
    for(let i=0;i<pts.length;i+=2)points.push([pts[i],pts[i+1]]);
    const x=points.map(p=>p[0]),y=points.map(p=>p[1]);
    const left=Math.min(...x),top=Math.min(...y);
    const width=Math.max(...x)-left,height=Math.max(...y)-top;
    return {
      '--ratio':width/height,
      '--photo-w':(100*w/width)+'%',
      '--photo-h':(100*h/height)+'%',
      '--left':(-100*left/width)+'%',
      '--top':(-100*top/height)+'%',
      '--edge-mask':'polygon('+points.map(([a,b])=>100*a/w+'% '+100*b/h+'%').join(',')+')'
    };
  }
  window.frameStone=(img,id,template)=>{
    let outer=img.closest('.stone-aperture');
    if (!outer) {
      outer=document.createElement('span');
      outer.className='stone-aperture';
      const edge=document.createElement('span');
      edge.className='stone-edge';
      img.replaceWith(outer);
      edge.append(img);
      outer.append(edge);
    }
    if(template) {
      outer.style.cssText=template.closest('.stone-aperture').style.cssText;
      outer.dataset.frame=template.closest('.stone-aperture').dataset.frame;
      return;
    }
    const rect=spec(id,{width:+img.getAttribute('width'),height:+img.getAttribute('height')});
    Object.entries(rect).forEach(([prop,value])=>outer.style.setProperty(prop,value));
    outer.dataset.frame=id;
  };
})();
