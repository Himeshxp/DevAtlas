const glyphs={
 folder:'M3 6a2 2 0 0 1 2-2h5l2 3h7a2 2 0 0 1 2 2v9a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2zM3 10h18',
 person:'M16 8a4 4 0 1 1-8 0 4 4 0 1 1 8 0M4 21a8 7 0 0 1 16 0',
 code:'m7 7-5 5 5 5m10-10 5 5-5 5M14 4l-4 16',
 quiz:'M5 3h14v18H5zM8 9l2 2 5-5M9 15h6',
 choice:'M4 5h5a3 3 0 0 1 3 3v8a3 3 0 0 1-3 3H4M12 12h9M6 2 3 5l3 3m0 8-3 3 3 3',
 chat:'M21 15a3 3 0 0 1-3 3h-7l-6 4v-4a3 3 0 0 1-2-3V6a3 3 0 0 1 3-3h12a3 3 0 0 1 3 3zM8 9h8m-8 4h5',
 play:'M5 3l15 9-15 9z',
 repeat:'M3 11a9 9 0 1 1 2 7M3 4v7h7M12 7v5l3 2',
 clock:'M22 12a10 10 0 1 1-20 0 10 10 0 1 1 20 0M12 6v6l4 2',
 copy:'M8 8h13v13H8zM16 5V3H3v13h2',
 edit:'M4 16 17 3l4 4L8 20l-5 1zM14 6l4 4',
 library:'M3 4v16M8 4v16m5-16v16m3-15 5 14',
 target:'M21 12a9 9 0 1 1-9-9M16 12a4 4 0 1 1-4-4m0 4L22 2m-1 5h-4V3',
 compass:'M22 12a10 10 0 1 1-20 0 10 10 0 1 1 20 0 M16 8l-2.6 5.4L8 16l2.6-5.4z',
 graph:'M10 5a3 3 0 1 0 6 0 3 3 0 1 0-6 0 M2 18a3 3 0 1 0 6 0 3 3 0 1 0-6 0 M16 18a3 3 0 1 0 6 0 3 3 0 1 0-6 0 M11 8l-5 7m9-7 3 7M8 18h8',
 dash:'M3 3h7v7H3zM14 3h7v11h-7zM3 14h7v7H3zM14 18h7v3h-7z',
 search:'M17 10a7 7 0 1 1-14 0 7 7 0 1 1 14 0m-2 5 6 6',
 sun:'M17 12a5 5 0 1 1-10 0 5 5 0 1 1 10 0 M12 2v2m0 16v2M2 12h2m16 0h2M5 5l1 1m12 12 1 1M5 19l1-1M18 6l1-1',
 moon:'M21 13A9 9 0 0 1 11 3a9 9 0 1 0 10 10Z',
 arrow:'M4 12h16m-6-6 6 6-6 6',back:'M20 12H4m6-6-6 6 6 6',
 grid:'M3 3h7v7H3zM14 3h7v7h-7zM3 14h7v7H3zM14 14h7v7h-7z',
 list:'M3 5h2m4 0h12M3 12h2m4 0h12M3 19h2m4 0h12',
 layers:'M2 7l10-5 10 5-10 5zM2 12l10 5 10-5M2 17l10 5 10-5',
 book:'M12 6Q7 3 2 5v14q5-2 10 1 5-3 10-1V5q-5-2-10 1v14',
 bookmark:'M5 3h14v18l-7-5-7 5z',check:'M4 12l5 5L20 6',x:'M5 5l14 14M19 5 5 19',
 fit:'M3 9V3h6m6 0h6v6M3 15v6h6m6 0h6v-6',plus:'M4 12h16M12 4v16',minus:'M4 12h16',
 note:'M4 3h16v12l-6 6H4zM14 21v-6h6M8 8h8M8 12h4'
}
export const icon=(name,size=18)=>`<svg aria-hidden="true" width="${size}" height="${size}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round"><path d="${glyphs[name]}"/></svg>`
export const logo='<svg width="34" height="34" viewBox="0 0 36 36" aria-hidden="true"><path fill="#b6a0ff" d="M1 31 16 4h6L8 31z"/><path fill="#8b68ff" d="M22 4 35 31H12l4-7h8l-6-12z"/></svg>'
export const colors=['#ff995d','#b092ff','#58e4ac','#68b6ff','#e88de9','#ffd565','#7cdbe8','#fc8c8c','#75beff','#ae9afe','#ffc169','#68d6ae']
// Voxel illustrations, with a shared three-face lighting model.
export function art(i){
 const box=(x,y,w,h=w)=>`<g transform="translate(${x} ${y})"><path fill="url(#a${i})" d="M0 0l${w} ${w/2}v${h}l-${w} ${w/2} -${w} -${w/2}v-${h}z"/><path fill="#fff" opacity=".32" d="M0 0l${w} ${w/2} -${w} ${w/2} -${w} -${w/2}Z"/><path fill="#110745" opacity=".32" d="M0 ${w}l${w} -${w/2}v${h}l-${w} ${w/2}z"/></g>`
 const stack=[67,45,23].map(y=>box(64,y,38,15)+`<path d="M35 ${y+29}l13 6" stroke="#fff" stroke-width="3"/><circle cx="92" cy="${y+31}" r="2" fill="#cafff2"/>`).join('')
 const pictures=[
 `<g stroke-width="5"><path d="M47 44q-9-7 0-14t1-14m13 24q-8-7 1-15t1-16m13 34q-6-7 1-12t2-12" stroke="currentColor" fill="none" stroke-linecap="round"/>
 <ellipse cx="61" cy="101" rx="46" ry="10" fill="url(#a0)"/><path d="M87 60Q117 51 107 76Q104 84 87 85" fill="none" stroke="currentColor" stroke-width="8"/>
 <path d="M27 57Q26 102 55 102H67Q95 101 94 57" fill="url(#a0)"/>
 <ellipse cx="60.5" cy="57" rx="31" ry="9" fill="#512636" stroke="#ffd2a6"/><path d="M36 70q1 12 6 17" stroke="#ffd2a6" stroke-linecap="round"/></g>`,
 box(64,63,44,10)+box(64,41,44,10)+box(64,19,44,10)+'<path d="M55 34l-10 5 10 5m18-10 10 5-10 5m-5-14-8 18" fill="none" stroke="#fff" stroke-width="3"/>',
 stack,
 box(39,53,23)+box(90,53,23)+box(64,66,23)+box(64,24,23),
 `<path d="M18 42l92 44M18 54l92 44M18 66l92 44M110 42L18 86M110 54L18 98M110 66L18 110" stroke="currentColor" stroke-width="5"/>`+box(64,21,43,19)+box(64,16,27,12),
 '<path d="M68 10L26 73h32l-6 45 52-70H71l12-38z" fill="url(#a5)"/>',
 '<path d="M64 38L27 82h74z" fill="none" stroke="currentColor" stroke-width="4"/>'+box(64,13,17)+box(27,65,17)+box(101,65,17),
 '<path fill="url(#a7)" d="M16 26h96v66H16zM55 90h18v12h14v5H41v-5h14z"/><path fill="#271f3f" d="M22 33h84v52H22z"/><path stroke="currentColor" stroke-width="4" fill="none" d="M34 48l12 10-12 10m20 0h18"/>',
 [77,52,27].map(y=>`<path fill="url(#a8)" d="M26 ${y}v20a38 12 0 0 0 76 0v-20z"/><ellipse cx="64" cy="${y}" rx="38" ry="12" fill="currentColor"/>`).join(''),
 box(64,12,25)+box(32,57,25)+box(96,57,25),box(64,55,48,10)+box(64,30,32,12)+box(64,12,16,14),
 '<path fill="url(#a11)" d="M15 25h98v65H62l-26 20V90H15z"/><path stroke="white" stroke-width="5" d="M33 46h61M33 60h44M33 74h32"/>'
 ]
 return `<svg aria-hidden="true" class="art" viewBox="0 0 128 128"><defs><linearGradient id="a${i}" x2=".65" y2="1"><stop stop-color="#fff"/><stop offset=".32" stop-color="currentColor"/><stop offset="1" stop-color="currentColor" stop-opacity=".48"/></linearGradient></defs><path stroke="currentColor" d="M15 30h8m-4-4v8M101 16h9m-4-4v8M9 81h4m-2-2v4M109 100h7m-3-3v7"/>${pictures[i]}</svg>`
}
