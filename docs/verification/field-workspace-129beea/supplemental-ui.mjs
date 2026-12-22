// Supplemental scripted equivalents of manual handoff checks; synthetic data only.
import { chromium } from '@playwright/test'
import fs from 'node:fs/promises'
import path from 'node:path'
import { PDFDocument,PDFArray,PDFName } from 'pdf-lib'
import { inflateSync } from 'node:zlib'
const out=path.resolve('docs/verification/field-workspace-129beea')
const origin='https://workspace.invalid',dist=path.resolve('dist')
const browser=await chromium.launch({headless:true})
const context=await browser.newContext({serviceWorkers:'block',acceptDownloads:true,viewport:{width:390,height:844}})
await context.route('**/*',r=>{const u=new URL(r.request().url());if(u.origin!==origin)return r.abort();if(u.pathname.startsWith('/api/'))return r.fulfill({status:503,json:{error:'Synthetic unavailable API'}});return r.fulfill({path:path.join(dist,r.request().isNavigationRequest()?'index.html':u.pathname.slice(1))})})
const page=await context.newPage(),records=[],errors=[]
page.on('pageerror',e=>errors.push(String(e)))
async function record(name,passed,detail){records.push({name,status:passed?'PASS':'FAIL',detail});if(!passed)await page.screenshot({path:path.join(out,name.replace(/[^a-z0-9-]/gi,'-')+'.png'),fullPage:true})}
async function layout(name){for(const [width,height] of [[320,568],[390,844],[844,390],[1024,768],[1440,900]]){await page.setViewportSize({width,height});const overflow=await page.evaluate(()=>document.documentElement.scrollWidth-innerWidth);await record(`${name}-${width}x${height}`,overflow<=1,{overflow})}}
async function control(name,locator){await locator.scrollIntoViewIfNeeded();const hit=await locator.evaluate(el=>{const r=el.getBoundingClientRect(),x=r.x+r.width/2,y=r.y+r.height/2;return {onscreen:y>0&&y<innerHeight,x, y,reachable:el.contains(document.elementFromPoint(x,y))}});await record(name,hit.onscreen&&hit.reachable,hit)}
try{
 await page.goto(origin);await page.getByRole('button',{name:/Check connection/}).waitFor()
 await page.locator('.cta-new-project').focus();await page.keyboard.press('Enter');await page.getByPlaceholder('e.g., Riverside Plot A').waitFor()
 const longName='Riverside North - '+('Long field project name '.repeat(5)).trim()
 await page.getByPlaceholder('e.g., Riverside Plot A').fill(longName)
 await layout('long-project-form')
 await page.setViewportSize({width:390,height:844});await control('save-project-unobscured',page.getByRole('button',{name:'Save Project'}))
 await page.getByRole('button',{name:'Save Project'}).focus();await page.keyboard.press('Enter')
 await page.getByRole('heading',{name:'Manhole Setup'}).waitFor();await page.locator('main input').first().fill('MH-001')
 await page.setViewportSize({width:844,height:390});await control('save-manhole-landscape-unobscured',page.getByRole('button',{name:'Save Manhole'}))
 await page.getByRole('button',{name:'Save Manhole'}).click();await page.getByRole('heading',{name:'Upload Inspection Evidence'}).waitFor()
 await layout('long-project-upload');await page.screenshot({path:path.join(out,'upload-long-name.png'),fullPage:true})
 await page.goto(origin);await page.locator('.dashboard-table-row').waitFor();await record('keyboard-save-and-reload',await page.locator('.dashboard-table-row').innerText().then(t=>t.includes('Riverside North')),longName)
 await page.setViewportSize({width:390,height:844});await page.locator('.user-profile-btn').click();await page.getByRole('dialog').waitFor()
 await control('profile-save-unobscured',page.getByRole('button',{name:'Save Profile'}))
 await page.keyboard.press('Escape');const escaped=await page.getByRole('dialog').count()===0
 await record('profile-escape-dismissal',escaped,'Expected Escape to dismiss the modal for keyboard users; supplemental check, no source assertion changed.')
 if(!escaped)await page.getByRole('button',{name:'Close dialog'}).click()
 await record('profile-focus-return',await page.locator('.user-profile-btn').evaluate(el=>document.activeElement===el),'Focus should return to the opening button after dismissing the dialog.')
 await page.evaluate(()=>document.documentElement.style.zoom='2');const zoomOverflow=await page.evaluate(()=>document.documentElement.scrollWidth-innerWidth)
 await record('css-200-percent-zoom-reflow',zoomOverflow<=1,{overflow:zoomOverflow,method:'CSS zoom; does not certify browser toolbar zoom or assistive hardware'})
 await page.screenshot({path:path.join(out,'dashboard-css-zoom-200.png'),fullPage:true});await page.evaluate(()=>document.documentElement.style.zoom='')
 const fixture=await page.evaluate(()=>new Promise((resolve,reject)=>{const q=indexedDB.open('pipe-joint-inspection-db');q.onsuccess=()=>{const db=q.result;const read=db.transaction(['projects','manholes'],'readonly');const p=read.objectStore('projects').getAll(),m=read.objectStore('manholes').getAll();read.oncomplete=()=>{const project=p.result[0],manhole=m.result[0],now=new Date().toISOString(),tx=db.transaction(['inspectionImages','inspectionResults'],'readwrite');for(const [i,status] of ['PASS','REVIEW','FAIL'].entries()){const id='synthetic-'+status.toLowerCase();tx.objectStore('inspectionImages').put({id,projectId:project.id,manholeId:manhole.id,fileName:id+'.png',mimeType:'image/png',blobKey:id+'-blob',orderIndex:i,jointLabel:'Synthetic joint '+(i+1),captureSource:'upload',queueStatus:'completed',createdAt:now});tx.objectStore('inspectionResults').put({id:id+'-result',imageId:id,projectId:project.id,manholeId:manhole.id,jointLabel:'Synthetic joint '+(i+1),originalGapMm:null,finalGapMm:null,status,processedAt:now,overrideApplied:false,executionSource:'LOCAL_PREVIEW_UNVERIFIED',measurementSource:'offline-preview',resultStatus:'REVIEW_REQUIRED',candidateGapMm:4.0,authoritativeGapMm:null,cvDebug:{pipeDetected:true,gapPixels:12.3},notes:'SYNTHETIC COUNTS FIXTURE - no actual inspection, calibration or model inference.'})}tx.oncomplete=()=>{db.close();resolve({project:project.id,manhole:manhole.id})};tx.onerror=()=>reject(tx.error)}};q.onerror=()=>reject(q.error)}))
 await page.goto(origin+'/projects/'+fixture.project+'/summary');await page.getByRole('heading',{name:'Inspection Summary',exact:true}).waitFor()
 const counts=await page.locator('.summary-kpi-card strong').allTextContents();await record('summary-mixed-counts',JSON.stringify(counts)===JSON.stringify(['FAIL','1','1','1']),counts)
 await layout('mixed-summary')
 const download=page.waitForEvent('download');await page.getByRole('button',{name:'Export JSON',exact:true}).click();const jsonDownload=await download;const exportPath=path.join(out,'synthetic-counts-export.json');await jsonDownload.saveAs(exportPath);const data=JSON.parse(await fs.readFile(exportPath,'utf8'))
 await record('export-counts-and-no-physical-promotion',data.results.length===3&&data.results.every(r=>r.gapValueMm===null)&&['PASS','REVIEW','FAIL'].every(s=>data.results.filter(r=>r.gapStatus===s).length===1),{count:data.results.length,statuses:data.results.map(r=>r.gapStatus),gapValues:data.results.map(r=>r.gapValueMm)})
 const pdfWaiting=page.waitForEvent('download');await page.getByRole('button',{name:'Export PDF',exact:true}).click();const pdfDownload=await pdfWaiting;const pdfPath=path.join(out,'synthetic-counts-export.pdf');await pdfDownload.saveAs(pdfPath)
 const pdf=await PDFDocument.load(await fs.readFile(pdfPath));let texts='';for(const p of pdf.getPages()){let contents=p.node.Contents();if(!(contents instanceof PDFArray))continue;for(let i=0;i<contents.size();i++){const stream=pdf.context.lookup(contents.get(i));let bytes=stream.contents;if(stream.dict.get(PDFName.of('Filter'))?.toString().includes('FlateDecode'))bytes=inflateSync(bytes);for(const match of Buffer.from(bytes).toString().matchAll(/<([0-9a-f]+)>\s*Tj/gi))texts+=Buffer.from(match[1],'hex').toString('latin1')+'\n'}}
 await record('pdf-counts-match-summary',texts.includes('Inspections: 3')&&texts.includes('PASS: 1  REVIEW: 1  FAIL: 1'),{pages:pdf.getPageCount(),matched: texts.match(/PASS:.*FAIL:.*\n/)?.[0]})
 await page.goto(origin+'/inspections/synthetic-review-result/results');await page.locator('.inspection-result-card').first().waitFor()
 await record('uncalibrated-result-unavailable',await page.getByText('Measurement unavailable — calibration or reliable joint boundaries required',{exact:false}).count()>0,'Synthetic candidate4mm and12.3px remain review-only with physical mm unavailable.')
 await layout('uncalibrated-results');await page.screenshot({path:path.join(out,'synthetic-uncalibrated-results.png'),fullPage:true})
 await record('browser-exceptions',errors.length===0,errors)
}catch(error){records.push({name:'supplemental-run',status:'BLOCKED',detail:String(error)});await page.screenshot({path:path.join(out,'supplemental-blocked.png'),fullPage:true}).catch(()=>{})}
finally{await fs.writeFile(path.join(out,'supplemental.json'),JSON.stringify({mode:'SCRIPTED_MANUAL_EQUIVALENTS_SYNTHETIC_ONLY',records},null,2));await browser.close()}
console.log(JSON.stringify(records,null,2));if(records.some(r=>r.status!=='PASS'))process.exitCode=1
