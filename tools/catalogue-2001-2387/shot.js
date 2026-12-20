const { chromium } = require('playwright');
(async()=>{const [,, html, png]=process.argv;const b=await chromium.launch();const p=await b.newPage({viewport:{width:1560,height:900}});await p.goto('file://'+html);await p.screenshot({path:png,fullPage:true});await b.close();})();
