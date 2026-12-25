// The two legacy foreground layers now hold one warm mote and one cold cloud.
function h9(n){
 const c=document.createElement("canvas");c.width=112;c.height=84;
 const g=c.getContext('2d'),q=g.createRadialGradient(56,42,0,56,42,39);
 q.addColorStop(0,n?'#f2ddbcb0':'#d1ebe73d');q.addColorStop(.35,n?'#e4c59521':'#a9cfd42b');q.addColorStop(1,'#abbec000');
 g.fillStyle=q;g.fillRect(0,0,112,84);
 if(n){g.fillStyle='#fbe3bb';g.beginPath();g.moveTo(56,35);g.lineTo(59,43);g.lineTo(55,48);g.lineTo(52,44);g.fill()}
 return c;
}
