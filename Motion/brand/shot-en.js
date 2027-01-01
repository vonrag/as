const {chromium}=require('playwright');
(async()=>{const b=await chromium.launch();const p=await b.newPage({viewport:{width:1024,height:1024}});
for(const [f,a,bb,s] of [['logo-en-it-happened','It','happened!','300,128'],['logo-en-back-in-the-day','Back in','the day!','165']]){
await p.goto('file:///home/user/as/Motion/brand/logo-en.html?a='+encodeURIComponent(a)+'&b='+encodeURIComponent(bb)+'&s='+s);await p.waitForTimeout(700);
await p.screenshot({path:f+'.png'});}
await b.close();})();
