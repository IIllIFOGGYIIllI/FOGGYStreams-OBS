(function gtaTest(){
 const fs=require("node:fs"),vm=require("node:vm"),assert=require("node:assert/strict");
 const html=fs.readFileSync("gta-vi/index.html","utf8"),js=html.split("<script>")[1].split("</script>")[0];
 const ctx=vm.createContext({URL,URLSearchParams,location:{search:""},document:{querySelector:()=>({})},Intl,Date});
 vm.runInContext(js.slice(0,js.lastIndexOf("gtaRuntime();")),ctx);
 const checks=vm.runInContext(`(()=>{const m=gtaModel(),s={...defaults,custom:{labels:{"VI":"Custom Logo"},screens:{starting:["Status","My Title","Second Line","<Test>","Timer"],brb:["A","B","C","D","No Timer"]}}};const h=m.render("starting",s,"");return [h.includes("My Title"),h.includes("&lt;Test&gt;"),h.includes("Custom Logo"),!m.render("brb",s,"").includes('id="timer"'),m.render("gameplay-clean",s,"")==="",m.minutes({})===10,Object.keys(scenes).every(k=>typeof m.render(k,s,"")==="string")]})()`,ctx);
 assert.ok(checks.every(Boolean));
 const repeated=vm.runInContext(`(()=>{const m=gtaModel(),draft={...defaults};const c=m.ensureDraft(draft);c.screens.starting=["A","First Edit","C","D","E"];const first=JSON.parse(JSON.stringify(m.ensureDraft(draft)));c.screens={...c.screens,starting:["A","Second Edit","C","D","E"]};const second=JSON.parse(JSON.stringify(m.ensureDraft(draft)));return [first.screens.starting[1]==="First Edit",second.screens.starting[1]==="Second Edit",m.render("starting",{...defaults,custom:second},"").includes("Second Edit"),c===draft.custom]})()`,ctx);
 assert.ok(repeated.every(Boolean));console.log("Repeated edits after Apply retain the live draft reference");console.log("GTA VI custom text, escaping, BRB, clean gameplay and all 17 scenes passed");
})();
