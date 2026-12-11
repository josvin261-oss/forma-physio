// Each shortcut uses the same outline weight and a mint highlight at the joint.
const pictograms={
 Neck:['M19 4c-1 8 0 11-3 14-3 2-9 3-11 6-2 3-2 8-2 12m26-32c1 8 0 11 3 14 3 2 9 3 11 6 2 3 2 8 2 12M18 12q6 3 12 0M11 22c5 1 8 3 10 6m16-6c-5 1-8 3-10 6m-3-3v15',24,17],
 Shoulder:['M28 4c1 8-2 10-8 12l-6 1C6 18 4 23 4 30l-1 11m14-14c-2 5-3 8-3 14m3-9c6 2 10 2 17 0m5-25-1 6c0 5 3 6 7 8m-24-4c2 3 7 4 12 4m-15 6c0-3-2-5-5-6',12,22],
 'Lower back':['M11 4c1 6 4 13 3 19l-2 6c-2 4-2 8-1 13M37 4c-1 6-4 13-3 19l2 6c2 4 2 8 1 13M24 5v4m0 4v4m0 4v6m-12 4q6-3 12 2 6-5 12-2M14 9l5 7m15-7-5 7m-5 17v7',24,23],
 Hip:['M11 4q4 8-1 17C6 29 7 33 9 42m28-38q-4 8 1 17c4 8 3 12 1 21M12 13q12 6 24 0M9 24c7 1 11 6 15 10 4-4 8-9 15-10M24 34v8m0-33v1',12,23],
 Knee:['M12 3c2 5 6 10 8 14 2 4-1 7-5 11l-9 12M27 3l7 12c4 6 3 9-1 14-4 6-8 9-10 13M20 17q4 2 8 1m-7 6q3 2 6 2m3-10c3 3 4 6 2 10M13 31l-1 5',29,22],
 Ankle:['M15 3c0 10-2 18-4 24-2 6-4 12 3 13 4 1 8-2 12-1 6 2 12 3 17 1 2-1 1-4-1-5l-8-4-9-7c-2-2-1-12 0-21M11 25l-3 8m12-10c-3-2-5 1-4 4 1 2 4 2 5 0m5 3 3 3',18,25]
}
function areaIcon(name){
 const [path,x,y]=pictograms[name]
 return '<svg class="anatomy-glyph" viewBox="0 0 48 48" fill="none" aria-hidden="true"><circle cx="'+x+'" cy="'+y+'" r="9.8" fill="#bcebd0"/><path d="'+path+'" stroke="currentColor" stroke-width="1.65" stroke-linejoin="round" stroke-linecap="round"/><circle cx="'+x+'" cy="'+y+'" r="3.3" fill="#11874f" stroke="white" stroke-width="1.2"/></svg>'
}
