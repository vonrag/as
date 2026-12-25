const {chromium}=require('playwright');
(async()=>{const b=await chromium.launch();const p=await b.newPage({viewport:{width:1024,height:1024}});
await p.goto('file:///home/user/as/Motion/brand/logo.html');await p.waitForTimeout(800);
await p.screenshot({path:'logo-bylo-delo.png'});await b.close();})();
