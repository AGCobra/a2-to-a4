"use strict";
// Dimensions and crop origins are in millimeters, measured from the poster's top left.
const Poster = (() => {
  const cuts = [
    [0,0,200,214], [0,204,230,200], [0,394,230,200],
    [190,0,230,200], [190,190,230,200], [220,380,200,214]
  ];
  const pt = n => (n * 72 / 25.4).toFixed(5);
  const coords = (...list) => list.map(pt).join(" ");
  const encoder = new TextEncoder();
  const bytes = s => typeof s === "string" ? encoder.encode(s) : s;

  function document(jpeg) {
    const pieces = [], offsets = [0];
    let length = 0;
    function add(part) {
      const chunk = bytes(part);
      pieces.push(chunk);
      length += chunk.byteLength;
    }
    function object(content, stream) {
      const id = offsets.length;
      offsets.push(length);
      add(id + " 0 obj\n<< " + content);
      if (stream) {
        const data = bytes(stream);
        add(" /Length " + data.byteLength + " >>\nstream\n");
        add(data);
        add("\nendstream");
      } else add(" >>");
      add("\nendobj\n");
    }
    add("%PDF-1.4\n");
    add(new Uint8Array([37,226,227,207,211,10]));
    object("/Type /Catalog /Pages 2 0 R");
    object("/Type /Pages /Count 6 /Kids [5 0 R 7 0 R 9 0 R 11 0 R 13 0 R 15 0 R]");
    object("/Type /XObject /Subtype /Image /Width 2520 /Height 3564 /ColorSpace /DeviceRGB /BitsPerComponent 8 /Filter /DCTDecode", jpeg);
    object("/Type /Font /Subtype /Type1 /BaseFont /Helvetica");
    cuts.forEach(([left,top,w,h],i) => {
      const portrait = w < h;
      const [W,H] = portrait ? [210,297] : [297,210];
      const x = (W-w)/2, y = (H-h)/2;
      const label = (i+1) + " / 6     " + (i<3?"LEFT":"RIGHT") + "     " + ["TOP","MIDDLE","BOTTOM"][i%3];
      const contents = [
        "q", coords(x,y,w,h)+" re W n",
        pt(420)+" 0 0 "+pt(594)+" "+coords(x-left, y+h+top-594)+" cm /Image Do Q",
        "0.52 G 0.32 w "+coords(x+0.1,y+0.1,w-0.2,h-0.2)+" re S",
        "q "+(portrait ? "1 0 0 1 "+coords(5,16) : "0 1 -1 0 "+coords(16,5))+" cm",
        "0.15 g 0.15 G 0.65 w BT /Label 11 Tf 0 0 Td ("+label+") Tj ET",
        "BT /Label 9 Tf "+coords(120,0)+" Td (50 mm) Tj ET",
        coords(140,1)+" m "+coords(190,1)+" l "+coords(140,-1)+" m "+coords(140,3)+" l "+
           coords(190,-1)+" m "+coords(190,3)+" l S Q"
      ].join("\n");
      object("/Type /Page /Parent 2 0 R /MediaBox [0 0 "+coords(W,H)+"] "+
             "/Resources << /XObject << /Image 3 0 R >> /Font << /Label 4 0 R >> >> /Contents "+(6+2*i)+" 0 R");
      object("",contents);
    });
    const xref = length;
    add("xref\n0 "+offsets.length+"\n0000000000 65535 f \n");
    for(const offset of offsets.slice(1)) add(String(offset).padStart(10,"0")+" 00000 n \n");
    add("trailer\n<< /Size "+offsets.length+" /Root 1 0 R >>\nstartxref\n"+xref+"\n%%EOF\n");
    return new Blob(pieces,{type:"application/pdf"});
  }
  return {cuts,document};
})();
if (typeof module !== "undefined") module.exports = Poster;
