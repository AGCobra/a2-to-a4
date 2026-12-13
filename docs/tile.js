"use strict";
(() => {
  const find = id => document.getElementById(id);
  const input=find("picture"), mode=find("mode"), save=find("save"), preview=find("preview"), status=find("status");
  let photo=null, pdf=null, version=0;
  const area=document.createElement("canvas");
  area.width=2520;
  area.height=3564;
  async function draw() {
    if (!photo) return;
    const job=++version;
    save.disabled=true;
    status.textContent="Preparing the six pages…";
    const turn=photo.width>photo.height;
    const w=turn?photo.height:photo.width, h=turn?photo.width:photo.height;
    const ratio=(mode.value==="fill"?Math.max:Math.min)(area.width/w,area.height/h);
    try {
      const ctx=area.getContext("2d",{alpha:false});
      ctx.fillStyle="white";
      ctx.fillRect(0,0,area.width,area.height);
      ctx.save();
      ctx.translate(area.width/2,area.height/2);
      if (turn) ctx.rotate(Math.PI/2);
      ctx.scale(ratio,ratio);
      ctx.imageSmoothingQuality="high";
      ctx.drawImage(photo,-photo.width/2,-photo.height/2);
      ctx.restore();
      const view=preview.getContext("2d");
      view.drawImage(area,0,0,420,594);
      view.textAlign="center";
      view.textBaseline="middle";
      view.font="bold 22px system-ui";
      Poster.cuts.forEach(([x,y,a,b],i) => {
        const cx=x+a/2,cy=y+b/2;
        view.lineWidth=3;
        view.strokeStyle="#fff";
        view.strokeRect(x,y,a,b);
        view.lineWidth=1.5;
        view.strokeStyle="#075d50";
        view.strokeRect(x,y,a,b);
        view.fillStyle="#075d50";
        view.beginPath();
        view.arc(cx,cy,18,0,Math.PI*2);
        view.fill();
        view.fillStyle="white";
        view.fillText(String(i+1),cx,cy);
      });
      preview.hidden=false;
      const jpeg=await new Promise(resolve => area.toBlob(resolve,"image/jpeg",.95));
      if (!jpeg) throw new Error("encoding");
      const data=new Uint8Array(await jpeg.arrayBuffer());
      if (job!==version) return;
      pdf=Poster.document(data);
      status.textContent="Ready. The numbers show assembly order. "+(turn?"Your picture rotated clockwise. ":"")+
        (ratio>2?"This picture may look blurry at A2 size.":"The PDF includes a scale check on each page.");
      save.disabled=false;
    } catch {
      if (job===version) status.textContent="Could not prepare the PDF. Try a smaller picture.";
    }
  }
  input.onchange=async () => {
    const job=++version, file=input.files[0];
    if (photo) photo.close();
    photo=pdf=null;
    save.disabled=true;
    preview.hidden=true;
    if (!file) { status.textContent="Choose a picture."; return; }
    if (!/^image\/(jpeg|png|webp)$/.test(file.type) || file.size>25000000) {
      status.textContent="Use a JPEG, PNG or WebP up to 25 MB.";
      return;
    }
    status.textContent="Reading your picture…";
    try {
      const image=await createImageBitmap(file);
      if (job!==version) { image.close(); return; }
      photo=image;
      await draw();
    } catch {
      if (job===version) status.textContent="This picture could not be read. Try a different JPEG, PNG or WebP.";
    }
  };
  mode.onchange=draw;
  save.onclick=() => {
    if (!pdf || save.disabled) return;
    const link=document.createElement("a");
    const url=URL.createObjectURL(pdf);
    link.download="a2-on-six-a4.pdf";
    link.href=url;
    document.body.append(link);
    link.click();
    link.remove();
    setTimeout(()=>URL.revokeObjectURL(url),60000);
  };
})();
