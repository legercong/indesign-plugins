//DESCRIPTION: [Batch relink] Relink many links to a new folder in ONE pass, keeping every link's own PDF page number.
//BatchRelinkKeepPage.jsx
// Why this exists: the InDesign UI path "Relink + Search for Missing Links in This Folder" re-places every hit
// using app.pdfPlacePreferences, so a 60-page PDF that was placed one page per InDesign page collapses onto
// page 1 for all 60 links. Turning ON "Show Import Options" keeps the pages but pops a dialog per link.
// Verified on InDesign 2024: Link.relink(file) does NOT reset pdfAttributes.pageNumber, so doing it per link
// from a script gives batch relinking with every page number preserved.
// Matching rules (see dialog): exact file name, or case-insensitive, or additionally ignore a leading
// numeric prefix like "4." / "12." A prefix-stripped match is only used when it is UNIQUE inside the folder,
// because files like "4.xxx128 hao).pdf" and "5.xxx128 hao).pdf" can both exist in the same folder.
// Undo: every relink is its own undo step. Save first, or test on a copy.
main();


function main(){
	var myDocNames = ["\u5f53\u524d\u6587\u6863", "\u6240\u6709\u6253\u5f00\u7684\u6587\u6863"];
	var myScopeNames = ["\u53ea\u5904\u7406\u7f3a\u5931\u7684\u94fe\u63a5", "\u5904\u7406\u5168\u90e8\u94fe\u63a5"];
	var myMatchNames = [
		"\u6587\u4ef6\u540d\u5b8c\u5168\u76f8\u540c",
		"\u5ffd\u7565\u5927\u5c0f\u5199",
		"\u5ffd\u7565\u5927\u5c0f\u5199 + \u5ffd\u7565\u5f00\u5934\u7684\u5e8f\u53f7\u524d\u7f00\uff084. / 12\u3001\uff09"
	];

	var myDialog = app.dialogs.add({name:"\u6279\u91cf\u91cd\u94fe\u63a5\uff08\u4fdd\u7559 PDF \u9875\u7801\uff09", canCancel:true});
	with(myDialog){
		with(dialogColumns.add()){
			with(dialogRows.add()){
				with(dialogColumns.add()){ staticTexts.add({staticLabel:"\u5904\u7406\u8303\u56f4\uff1a"}); }
				with(dialogColumns.add()){ var myDocDrop = dropdowns.add({stringList:myDocNames, selectedIndex:0}); }
			}
			with(dialogRows.add()){
				with(dialogColumns.add()){ staticTexts.add({staticLabel:"\u94fe\u63a5\u7b5b\u9009\uff1a"}); }
				with(dialogColumns.add()){ var myScopeDrop = dropdowns.add({stringList:myScopeNames, selectedIndex:0}); }
			}
			with(dialogRows.add()){
				with(dialogColumns.add()){ staticTexts.add({staticLabel:"\u5339\u914d\u65b9\u5f0f\uff1a"}); }
				with(dialogColumns.add()){ var myMatchDrop = dropdowns.add({stringList:myMatchNames, selectedIndex:1}); }
			}
			staticTexts.add({staticLabel:"\u4e0b\u4e00\u6b65\u9009\u62e9\u65b0\u7684\u6587\u4ef6\u5939\uff1b\u6bcf\u4e2a\u94fe\u63a5\u4fdd\u6301\u81ea\u5df1\u539f\u6765\u7684 PDF \u9875\u7801\u4e0d\u53d8\u3002"});
			staticTexts.add({staticLabel:"\u6ce8\u610f\uff1a\u6bcf\u4e2a\u94fe\u63a5\u662f\u72ec\u7acb\u7684\u64a4\u9500\u6b65\u9aa4\uff0c\u8dd1\u4e4b\u524d\u5148\u5b58\u76d8\u3002"});
		}
	}
	var myOk = myDialog.show();
	if(myOk != true){ myDialog.destroy(); return; }
	var myWhichDoc = myDocDrop.selectedIndex;
	var myWhichScope = myScopeDrop.selectedIndex;
	var myMatchMode = myMatchDrop.selectedIndex;
	myDialog.destroy();

	var myFolder = Folder.selectDialog("\u9009\u62e9 PDF \u73b0\u5728\u6240\u5728\u7684\u6587\u4ef6\u5939");
	if(myFolder == null){ return; }

	var myDocs = collectDocs(myWhichDoc);
	if(myDocs.length == 0){ alert("\u6ca1\u6709\u53ef\u5904\u7406\u7684\u6587\u6863\u3002"); return; }

	var myFiles = indexFolder(myFolder, myMatchMode);
	if(myFiles.count == 0){ alert("\u8fd9\u4e2a\u6587\u4ef6\u5939\u91cc\u6ca1\u6709 PDF \u6587\u4ef6\u3002\n" + myFolder.fsName); return; }

	var myReport = runRelink(myDocs, myFiles, myWhichScope, myMatchMode);
	myReport.push("\u6587\u4ef6\u5939\uff1a" + myFolder.fsName);
	myReport.push("\u6587\u4ef6\u5939\u91cc\u53ef\u7528\u7684 PDF\uff1a" + myFiles.count + " \u4e2a");
	alert(myReport.join("\n"), "\u6279\u91cf\u91cd\u94fe\u63a5\u5b8c\u6210");
}


function collectDocs(myWhichDoc){
	var out = [];
	if(myWhichDoc == 0){
		if(app.documents.length > 0) out.push(app.activeDocument);
	}
	else{
		for(var i = 0; i < app.documents.length; i++) out.push(app.documents[i]);
	}
	return out;
}


// Lower-case + optionally strip a leading numbering prefix, so "4.foo.pdf" can match "foo.pdf".
function keyOf(myName, myMatchMode){
	var s = String(myName);
	if(myMatchMode >= 1) s = s.toLowerCase();
	if(myMatchMode >= 2){
		var m = s.match(/^[\s]*[0-9]+\s*[.\u3001\-\u3010\[]?/);
		while(m != null && m[0].length < s.length){
			s = s.substring(m[0].length);
			m = s.match(/^[\s]*[0-9]+\s*[.\u3001\-\u3010\[]?/);
		}
	}
	return s;
}


function indexFolder(myFolder, myMatchMode){
	var list = myFolder.getFiles(/\.(pdf|ai|eps|psd|tif|tiff|jpg|jpeg|png|indd)$/i);
	if(list == null) list = [];
	var exact = {};   // lower name -> File
	var loose = {};    // prefix-stripped key -> File or "AMBIGUOUS"
	var looseHits = {};
	var n = 0;
	for(var i = 0; i < list.length; i++){
		var f = list[i];
		// NOTE: File/Folder are host objects here; hasOwnProperty() returns false for them, so test the type.
		if(!(f instanceof File)) continue;
		if(!f.exists) continue;
		n++;
		var k1 = keyOf(f.displayName, 1);
		if(!exact[k1]) exact[k1] = f;
		var k2 = keyOf(f.displayName, 2);
		if(loose[k2] == undefined){ loose[k2] = f; looseHits[k2] = 1; }
		else looseHits[k2] = looseHits[k2] + 1;
	}
	for(var k3 in looseHits){
		if(looseHits[k3] > 1) loose[k3] = "AMBIGUOUS";
	}
	return {count:n, exact:exact, loose:loose};
}


// Returns the best File for a link name, or null. Never guesses between two candidates.
function findMatch(myLinkName, myFiles, myMatchMode){
	var kExact = keyOf(myLinkName, 0);
	var f = myFiles.exact[kExact];
	if(f != undefined && String(f.displayName) === String(myLinkName)) return f;
	if(myMatchMode == 0) return null;
	f = myFiles.exact[keyOf(myLinkName, 1)];
	if(f != undefined) return f;
	if(myMatchMode < 2) return null;
	f = myFiles.loose[keyOf(myLinkName, 2)];
	if(f != undefined && f != "AMBIGUOUS") return f;
	return null;
}


function runRelink(myDocs, myFiles, myWhichScope, myMatchMode){
	var lines = [];
	var done = 0, skipped = 0, notFound = 0, pageMoved = 0, errs = 0;
	var missingNames = {};
	var movedPages = {};
	for(var d = 0; d < myDocs.length; d++){
		var doc = myDocs[d];
		var L = doc.links;
		var docDone = 0, docMiss = 0;
		for(var i = 0; i < L.length; i++){
			var lk = L[i];
			var st = "?", nm = "?";
			try{ st = String(lk.status); }catch(e){ st = "ERR"; }
			try{ nm = String(lk.name); }catch(e){ nm = "ERR"; }
			if(myWhichScope == 0 && st === "NORMAL"){ skipped++; continue; }
			var before = "?";
			try{ before = String(lk.parent.pdfAttributes.pageNumber); }catch(e){ before = "-"; }
			var hit = findMatch(nm, myFiles, myMatchMode);
			if(hit == null){
				notFound++; docMiss++;
				missingNames[nm] = (missingNames[nm] || 0) + 1;
				continue;
			}
			try{
				lk.relink(hit);
			}catch(e){
				errs++;
				continue;
			}
			done++; docDone++;
			// re-fetch by id: a Link object is stale right after relink()
			var after = "?";
			try{
				var lk2 = null;
				for(var w = 0; w < L.length; w++){ if(L[w].id === lk.id){ lk2 = L[w]; break; } }
				if(lk2 != null) after = String(lk2.parent.pdfAttributes.pageNumber);
				else after = "gone";
			}catch(e){ after = "-"; }
			if(before !== "-" && after !== "-" && before !== after){
				pageMoved++;
				movedPages[nm + " " + before + "->" + after] = 1;
			}
		}
		lines.push(doc.name + "  \u91cd\u94fe\u63a5\u6210\u529f " + docDone + " \u4e2a\uff0c\u627e\u4e0d\u5230\u6587\u4ef6 " + docMiss + " \u4e2a");
	}
	lines.push("----");
	lines.push("\u6210\u529f\u91cd\u94fe\u63a5\uff1a" + done + " \u4e2a");
	lines.push("\u9875\u7801\u53d1\u751f\u53d8\u5316\uff1a" + pageMoved + " \u4e2a\uff08\u5e94\u4e3a 0\uff09");
	lines.push("\u627e\u4e0d\u5230\u5bf9\u5e94\u6587\u4ef6\uff1a" + notFound + " \u4e2a");
	lines.push("\u672a\u5904\u7406\uff08\u72b6\u6001\u6b63\u5e38\uff09\uff1a" + skipped + " \u4e2a");
	if(errs > 0) lines.push("\u91cd\u94fe\u63a5\u62a5\u9519\uff1a" + errs + " \u4e2a");
	var mn = [];
	for(var k in missingNames){ mn.push(k + " \u00d7" + missingNames[k]); }
	if(mn.length > 0){
		lines.push("");
		lines.push("\u4ee5\u4e0b\u6587\u4ef6\u540d\u5728\u8be5\u6587\u4ef6\u5939\u91cc\u6ca1\u6709\u5339\u914d\uff1a");
		for(var z = 0; z < mn.length && z < 15; z++) lines.push("  " + mn[z]);
		if(mn.length > 15) lines.push("  ... \u8fd8\u6709 " + (mn.length - 15) + " \u4e2a");
	}
	var mp = [];
	for(var k2 in movedPages){ mp.push(k2); }
	if(mp.length > 0){
		lines.push("");
		lines.push("\u9875\u7801\u88ab\u6539\u53d8\u7684\u94fe\u63a5\uff1a");
		for(var z2 = 0; z2 < mp.length && z2 < 10; z2++) lines.push("  " + mp[z2]);
	}
	return lines;
}
