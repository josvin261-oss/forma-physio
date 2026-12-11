const readerRoot=new URL('assets/reader/',document.baseURI)
function readerScript(file){
 return new Promise((resolve,reject)=>{
  const tag=document.createElement('script')
  tag.src=new URL(file,readerRoot).href
  tag.onload=resolve
  tag.onerror=()=>reject(new Error('The local reader could not load. Paste the report text below.'))
  document.head.append(tag)
 })
}
async function readReport(file,progress,cancelled){
 if(!file||file.size>12*1024*1024)throw Error('Choose a file up to 12 MB or paste the relevant text.')
 let ocr,pdf,task
 const pages=[]
 async function recognize(image){
  if(cancelled())throw Error('Reading cancelled.')
  progress('Reading the image on this device…')
  if(!window.Tesseract)await readerScript('tesseract.min.js')
  if(!ocr)ocr=await Tesseract.createWorker('eng',1,{
   workerPath:new URL('worker.min.js',readerRoot).href,
   corePath:new URL('tesseract-core-lstm.wasm.js',readerRoot).href,
   langPath:readerRoot.href.slice(0,-1),workerBlobURL:false,cacheMethod:'none',
   logger:m=>{if(m.status==='recognizing text')progress('Recognising text · '+Math.floor(m.progress*100)+'%')},
   errorHandler:()=>{}
  })
  if(cancelled())throw Error('Reading cancelled.')
  return (await ocr.recognize(image)).data.text
 }
 try{
  if(/\.pdf$/i.test(file.name)){
   const reader=await import('./assets/reader/pdf.min.mjs')
   reader.GlobalWorkerOptions.workerSrc=new URL('pdf.worker.min.mjs',readerRoot).href
   task=reader.getDocument({data:await file.arrayBuffer(),isEvalSupported:false,disableAutoFetch:true,useWorkerFetch:false,enableXfa:false})
   pdf=await task.promise
   if(pdf.numPages>12)throw Error('Choose a report of up to 12 pages or paste the relevant text.')
   for(let i=1;i<=pdf.numPages;i++){
    if(cancelled())throw Error('Reading cancelled.')
    progress('Reading page '+i+' of '+pdf.numPages+'…')
    const page=await pdf.getPage(i)
    let str=(await page.getTextContent()).items.map(t=>(t.str||'')+(t.hasEOL?'\n':' ')).join('')
    if(str.replace(/\s/g,'').length<24){
     const initial=page.getViewport({scale:1}),viewport=page.getViewport({scale:Math.min(2.5,2000/Math.max(initial.width,initial.height))})
     const canvas=document.createElement('canvas')
     canvas.width=Math.ceil(viewport.width);canvas.height=Math.ceil(viewport.height)
     await page.render({canvas,canvasContext:canvas.getContext('2d'),viewport}).promise
     str=await recognize(canvas)
     canvas.width=canvas.height=0
    }
    pages.push(str);page.cleanup()
   }
  }else if(/\.docx$/i.test(file.name)){
   if(!window.fflate)await readerScript('index.js')
   const data=fflate.unzipSync(new Uint8Array(await file.arrayBuffer()),{filter:item=>item.name==='word/document.xml'&&item.originalSize<4500000})['word/document.xml']
   if(!data)throw Error('Cannot read this Word file. Paste its text or try a smaller DOCX.')
   const xml=new DOMParser().parseFromString(fflate.strFromU8(data),'application/xml')
   pages.push([...xml.getElementsByTagNameNS('*','p')].map(node=>node.textContent).join('\n'))
  }else if(/\.(txt|md)$/i.test(file.name))pages.push(await file.text())
  else if(/\.(png|jpe?g|webp)$/i.test(file.name)){
   const bmp=await createImageBitmap(file)
   const c=document.createElement('canvas'),ratio=Math.min(1,2400/Math.max(bmp.width,bmp.height))
   c.width=bmp.width*ratio;c.height=bmp.height*ratio
   const ctx=c.getContext('2d')
   ctx.fillStyle='white';ctx.fillRect(0,0,c.width,c.height);ctx.drawImage(bmp,0,0,c.width,c.height)
   bmp.close();pages.push(await recognize(c));c.width=c.height=0
  }else throw Error('Choose a PDF, DOCX, TXT, JPG, PNG or WebP file.')
  const result=pages.join('\n\n').replaceAll('\u0000','').trim()
  if(result.length<5)throw Error('No readable text found. Try a clearer image or paste the report text.')
  if(result.length>60000)throw Error('This report is too long. Paste the relevant sections below.')
  return result
 }finally{if(ocr)await ocr.terminate();if(task)await task.destroy()}
}
function reportClues(str){
 const lines=str.split(/\n|(?<=[.!?])\s+/).map(x=>x.trim()).filter(Boolean)
 const important=/restri[ct]|avoid|no lifting|do not|immobili[sz]|weight.?bear|\bNWB\b|\bPWB\b|fractur|dislocat|ruptur|\btear\b|surgery|post.?op|compression|thrombo|embol|malignan|cast\b|brace\b|contraindic|urgent|emergency|infection|tumou?r|\bDVT\b/i
 const flag=lines.some(x=>important.test(x))
 const shown=lines.filter(x=>important.test(x)||/impression|advice|follow.up|diagnos|recommend|physio|conclusion|plan\b|management|rehab/i.test(x))
 const found=Object.keys(areas).filter(n=>[n,...areas[n][2].split(' ').filter(v=>v.length>4)].some(v=>new RegExp('\\b'+v+'s?\\b','i').test(str)))
 return {flag,shown:shown.slice(0,5),found:found.slice(0,6)}
}


