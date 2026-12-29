import {ApplicationPolyfill} from '@paperback/runtime-polyfills';
import vm from 'node:vm';
import fs from 'node:fs';
import assert from 'node:assert/strict';
for (const id of ['Atsumaru','MangaFire']){
 const app=ApplicationPolyfill(),ctx=vm.createContext({Application:app,TextEncoder,TextDecoder,URL,console,ArrayBuffer});
 const atsu=id==='Atsumaru';
 const item={id:'test',title:'Test',medium:'Comic',type:'Manhwa',image:'test.png',poster:{large:'https://example.org/test.png'}};
 let last;
 app.scheduleRequest=async ({url})=>{
  last=decodeURIComponent(url);
  const data=url.includes('availableFilters')?{genres:[{id:'abc',name:'Action'},{id:'xyz',name:'Romance'}],types:[],statuses:[]}:url.includes('/documents/search')?{hits:[],found:0}:{items:[item]};
  return [{status:200},new TextEncoder().encode(atsu?JSON.stringify(data):'<head></head>').buffer];
 };
 app.getDefaultUserAgent=async()=>'Test';
 app.executeInWebView=async c=>{last=c.source.html;return {result:[{data:{data:[item]}}],storage:{cookies:[]}}};
 vm.runInContext(fs.readFileSync('bundles/'+id+'/index.js','utf8'),ctx);
 const source=ctx.source[id],sections=await source.getDiscoverSections();
 assert.deepEqual(Array.from(sections,x=>x.title),atsu?['Trending Now','New Series','Latest Updates','Genres']:['Most Recent Popular','Recommended for You','Latest Updates']);
 for(const [i,s] of sections.entries()){
  const {items}=await source.getDiscoverSectionItems(s);
  assert.equal(items[0].type,['featuredCarouselItem','prominentCarouselItem','simpleCarouselItem','genresCarouselItem'][i]);
  assert.ok(last.includes((atsu?['/popular','/recentlyAdded','/recentlyUpdated','availableFilters']:['/titles/top','score','chapter_updated_at'])[i]));
  if(i===3) for(const [j,g] of items.entries()){
   await source.getSearchResults(g.searchQuery,undefined);assert.ok(last.includes('genreIds')&&last.includes(['abc','xyz'][j]));
  }
 }
 if(!atsu){app.setState('recentid','lastReadTitle');await source.getDiscoverSectionItems(sections[1]);assert.ok(last.includes('/recommendations')&&last.includes('recentid'));}
 console.log(id,'fixture checks passed');
}
