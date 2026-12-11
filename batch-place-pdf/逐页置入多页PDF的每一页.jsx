//DESCRIPTION: [Optimized] Place every page of a multipage PDF - defaults fixed: target = current document, anchor page = page you are on, Cancel = abort.
//Batch-Place-PDF-optimized.jsx
// InDesign already ships a sample script for this (Scripts panel: "Place Every Page of a Multipage PDF",
// file PlaceMultipagePDF.jsx). THIS FILE IS AN OPTIMIZED REPLACEMENT OF IT - same engine, sane defaults.
// What was changed vs. the shipped sample:
//  1) Target document dropdown used to default to "New Document"  -> now defaults to the ACTIVE document;
//     open documents are listed first, "New Document" moved to the end of the list.
//  2) Anchor page dropdown used to default to the LAST page of the whole document (a 660-page book opened
//     on page 658!) -> now defaults to the page you are actually looking at / have selected.
//  3) Clicking Cancel used to fall through and place every PDF AFTER THE LAST PAGE -> Cancel now aborts
//     the whole job (both dialogs).
//  4) The page list used to show page labels only, which are ambiguous and repeat as soon as a section
//     restarts numbering -> each entry is prefixed with its absolute position, e.g. "#6  4".
//  5) Page lookup by label is unreliable -> the anchor page is resolved by Page.id; the "current page" is
//     read from the selection first, then from the layout window's activePage.
//  6) The per-page progress alert was replaced by a single end-of-run summary (page count, first/last PDF
//     page actually placed, anchor page label + position) so you can tell a silent failure from a success.
//  7) Duplicated selections of the same file are de-duplicated by full path; past-the-last-PDF-page detection
//     keeps InDesign from looping back to page 1 and placing the whole file twice.
// Notes on the ExtendScript quirks this file has to work around:
//  - every string is ASCII-only; Chinese UI text is written as \uXXXX escapes, because feeding raw non-ASCII
//    bytes to the InDesign script engine is what triggers JS Error 8 / 64
//  - Page.index is the index INSIDE THE SPREAD, not the page order, and page names repeat as soon as a section
//    restarts numbering -> match pages by .id
//  - obj.typename throws in ID 2024 -> use instanceof LayoutWindow instead
// Undo: one Ctrl+Z does not undo everything (each place is its own step); check the result before saving.
main();


function main(){
	//Make certain that user interaction (display of dialogs, etc.) is turned on.
	app.scriptPreferences.userInteractionLevel = UserInteractionLevels.interactWithAll;
	//The "current document / current page" hint MUST be taken before the file dialog opens:
	//once a native file dialog has been shown, the active window and the selection are not guaranteed
	//to be where they were.
	var myHintDoc = null;
	var myHintPage = -1;
	if(app.documents.length > 0){
		myHintDoc = getActiveDoc();
		myHintPage = indexOfActivePage(myHintDoc);
	}
	//Display a standard Open File dialog box. 3rd argument true = allow multi selection
	var myPDFFiles = File.openDialog("\u9009\u62E9\u4E00\u4E2A\u6216\u591A\u4E2A PDF \u6587\u4EF6", "", true);
	if(myPDFFiles == null || myPDFFiles == ""){return;}
	if(!(myPDFFiles instanceof Array)){myPDFFiles = [myPDFFiles];}
	//picking the same file twice would place the whole document twice, so de-duplicate on full path
	var mySeenFile = new Object;
	var myUnique = new Array;
	for(var f = 0; f < myPDFFiles.length; f++){
		var myKey = myPDFFiles[f].fsName;
		if(mySeenFile[myKey] != true){
			mySeenFile[myKey] = true;
			myUnique.push(myPDFFiles[f]);
		}
	}
	myPDFFiles = myUnique;

	var myDocument, myPage, myNewDocument;
	if(app.documents.length != 0){
		var myTemp = myChooseDocument(myHintDoc);
		myDocument = myTemp[0];
		myNewDocument = myTemp[1];
		if(myDocument == ""){return;}
	}
	else{
		//nothing open at all: make a document and use its (empty) first page right away
		myDocument = app.documents.add();
		myNewDocument = true;
	}

	if(myNewDocument == false){
		//the "current page" default only means something if the user kept the same document
		var myPreferred = -1;
		if(isSameDoc(myDocument, myHintDoc)){myPreferred = myHintPage;}
		myPage = myChoosePage(myDocument, myPreferred);
		//\u53D6\u6D88 = \u6574\u4E2A\u5BFC\u5165\u8FC7\u7A0B\u7EC8\u6B62\uFF0C\u4E00\u9875\u90FD\u4E0D\u653E
		if(myPage == ""){return;}
	}
	else{
		myPage = myDocument.pages.item(0);
	}

	var myAnchorIndex = indexOfPage(myDocument, myPage);
	var myAnchorName = myPage.name;
	var myTotal = 0;
	var myLines = new Array;
	//the first page of a brand new document is empty anyway, so spend it; otherwise always start a new page
	var myUseFirstPage = myNewDocument;
	for(var i = 0; i < myPDFFiles.length; i++){
		var myResult = myPlacePDF(myDocument, myPage, myPDFFiles[i], (i == 0 && myUseFirstPage == true));
		myPage = myResult[0];
		myTotal = myTotal + myResult[1];
		myLines.push("  " + myPDFFiles[i].name + "  " + myResult[1] + " \u9875");
	}
	var myLastIndex = indexOfPage(myDocument, myPage);
	var myMsg = "\u5DF2\u7F6E\u5165 " + myPDFFiles.length + " \u4E2A PDF\uFF0C\u5171\u65B0\u589E " + myTotal + " \u9875" +
		"\n\u76EE\u6807\u6587\u6863\uFF1A" + myDocument.name +
		"\n\u951A\u70B9\uFF1A\u7B2C " + (myAnchorIndex + 1) + " \u9875\uFF08\u9875\u540D " + myAnchorName + "\uFF09\u4E4B\u540E" +
		"\n\u76EE\u524D\u505C\u5728\uFF1A\u7B2C " + (myLastIndex + 1) + " \u9875" +
		"\n" + myLines.join("\n");
	alert(myMsg);
}

function getActiveDoc(){
	try{
		return app.activeDocument;
	}
	catch(e){
		try{
			return app.documents.item(0);
		}
		catch(e2){
			return null;
		}
	}
}

function docId(myDocument){
	if(myDocument == null){return -1;}
	try{
		return myDocument.id;
	}
	catch(e){
		return -1;
	}
}

function isSameDoc(a, b){
	var ia = docId(a);
	var ib = docId(b);
	if(ia >= 0 && ib >= 0){return ia == ib;}
	try{
		return a.name == b.name;
	}
	catch(e){
		return false;
	}
}

//ordinal position of a Page inside document.pages, -1 when not found
function indexOfPage(myDocument, myPage){
	if(myDocument == null || myPage == null){return -1;}
	var myId = -1;
	try{
		myId = myPage.id;
	}
	catch(e){
		return -1;
	}
	if(myId < 0){return -1;}
	for(var i = 0; i < myDocument.pages.length; i++){
		var pid;
		try{
			pid = myDocument.pages.item(i).id;
		}
		catch(e3){
			break;
		}
		if(pid == myId){return i;}
	}
	return -1;
}

//page that holds the current selection (-1 when there is none)
function selectionPageId(){
	try{
		var mySel = app.selection;
		if(mySel == null || mySel.length == 0){return -1;}
		for(var i = 0; i < mySel.length; i++){
			try{
				var myParentPage = mySel[i].parentPage;
				if(myParentPage != null){
					var myId = myParentPage.id;
					if(myId >= 0){return myId;}
				}
			}
			catch(e2){}
		}
	}catch(e){}
	return -1;
}

//page the layout window is currently showing (-1 when it is some other kind of window)
function windowPageId(){
	try{
		var myWindow = app.activeWindow;
		if(myWindow == null){return -1;}
		if(myWindow instanceof LayoutWindow){
			var myActivePage = myWindow.activePage;
			if(myActivePage != null){return myActivePage.id;}
		}
	}catch(e){}
	return -1;
}

//current page as an ordinal index; selection wins over the view, -1 when neither is available
function indexOfActivePage(myDocument){
	if(myDocument == null){return -1;}
	var myIds = new Array;
	var mySelId = selectionPageId();
	if(mySelId >= 0){myIds.push(mySelId);}
	var myWinId = windowPageId();
	if(myWinId >= 0){myIds.push(myWinId);}
	if(myIds.length == 0){return -1;}
	for(var i = 0; i < myDocument.pages.length; i++){
		var pid;
		try{
			pid = myDocument.pages.item(i).id;
		}
		catch(e){
			break;
		}
		for(var k = 0; k < myIds.length; k++){
			if(pid == myIds[k]){return i;}
		}
	}
	return -1;
}

function myChooseDocument(myHintDoc){
	var myDocumentNames = new Array;
	var myDocList = new Array;
	var myDefault = 0;
	for(var myDocumentCounter = 0; myDocumentCounter < app.documents.length; myDocumentCounter++){
		var myDoc = app.documents.item(myDocumentCounter);
		myDocList.push(myDoc);
		myDocumentNames.push(myDoc.name);
		if(isSameDoc(myDoc, myHintDoc)){myDefault = myDocumentCounter;}
	}
	//"New Document" moves to the END of the list, so that index 0 is a real document again
	//and the default selection can be the active document.
	myDocList.push(null);
	myDocumentNames.push("New Document");
	var myChooseDocumentDialog = app.dialogs.add({name:"\u9009\u62E9\u76EE\u6807\u6587\u6863", canCancel:true});
	with(myChooseDocumentDialog.dialogColumns.add()){
		with(dialogRows.add()){
			with(dialogColumns.add()){
				staticTexts.add({staticLabel:"\u628A PDF \u7F6E\u5165\u5230\uFF1A"});
			}
			with(dialogColumns.add()){
				var myChooseDocumentDropdown = dropdowns.add({stringList:myDocumentNames, selectedIndex:myDefault});
			}
		}
	}
	var myResult = myChooseDocumentDialog.show();
	var myDocument, myNewDocument;
	if(myResult == true){
		if(myChooseDocumentDropdown.selectedIndex == myDocList.length - 1){
			myDocument = app.documents.add();
			myNewDocument = true;
		}
		else{
			myDocument = myDocList[myChooseDocumentDropdown.selectedIndex];
			myNewDocument = false;
		}
		myChooseDocumentDialog.destroy();
	}
	else{
		myDocument = "";
		myNewDocument = "";
		myChooseDocumentDialog.destroy();
	}
	return [myDocument, myNewDocument];
}

//myPreferred: ordinal index to pre select, -1 = fall back to the last page
function myChoosePage(myDocument, myPreferred){
	var myPageNames = new Array;
	//page names repeat as soon as a section restarts numbering, so prefix the real position
	for(var myCounter = 0; myCounter < myDocument.pages.length; myCounter++){
		myPageNames.push("#" + (myCounter + 1) + "  " + myDocument.pages.item(myCounter).name);
	}
	var myDefault = myDocument.pages.length - 1;
	if(myPreferred != null && myPreferred >= 0 && myPreferred < myPageNames.length){myDefault = myPreferred;}
	var myChoosePageDialog = app.dialogs.add({name:"\u9009\u62E9\u63D2\u5165\u9875", canCancel:true});
	with(myChoosePageDialog.dialogColumns.add()){
		with(dialogRows.add()){
			with(dialogColumns.add()){
				staticTexts.add({staticLabel:"\u5728\u5176\u540E\u63D2\u5165\uFF08#\u53F7=\u6587\u6863\u91CC\u7684\u7B2C\u51E0\u9875\uFF0C\u540E\u9762=\u9875\u9762\u4E0A\u663E\u793A\u7684\u9875\u7801\uFF09\uFF1A"});
			}
			with(dialogColumns.add()){
				var myChoosePageDropdown = dropdowns.add({stringList:myPageNames, selectedIndex:myDefault});
			}
		}
	}
	var myResult = myChoosePageDialog.show();
	if(myResult != true){
		myChoosePageDialog.destroy();
		//cancel must stop the whole run, not silently fall back to a page
		return "";
	}
	var myPage = myDocument.pages.item(myChoosePageDropdown.selectedIndex);
	myChoosePageDialog.destroy();
	return myPage;
}

//myAnchorPage: pages are added after it; returns [last page used, how many pages were placed]
function myPlacePDF(myDocument, myAnchorPage, myPDFFile, myUseFirstPage){
	app.pdfPlacePreferences.pdfCrop = PDFCrop.cropMedia;
	var myCounter = 1;
	var myBreak = false;
	var myPlacedCount = 0;
	//remembering "page 1" is not enough: past the last page InDesign either wraps back to page 1
	//(catchable) or simply stays on the last page forever (undetectable, would place the file twice)
	var myLastNumber = -1;
	//myLast must be a Page object, never a placement result (its parent may be a rectangle)
	var myLast = myAnchorPage;
	while(myBreak == false){
		var myTargetPage;
		if(myUseFirstPage == true && myCounter == 1){
			myTargetPage = myAnchorPage;
		}
		else{
			myTargetPage = myDocument.pages.add(LocationOptions.after, myLast);
		}
		app.pdfPlacePreferences.pageNumber = myCounter;
		var myPlaced = myTargetPage.place(File(myPDFFile), [0,0])[0];
		//Number() is required: some versions hand back a string, and "10" <= "9" is true
		var myNumber = Number(myPlaced.pdfAttributes.pageNumber);
		if(myCounter > 1 && myNumber <= myLastNumber){
			//page number stopped moving forward -> we wrapped past the last page, drop the page we just made
			myTargetPage.remove();
			myBreak = true;
		}
		else{
			myLastNumber = myNumber;
			myLast = myTargetPage;
			myPlacedCount = myPlacedCount + 1;
		}
		myCounter = myCounter + 1;
	}
	return [myLast, myPlacedCount];
}
