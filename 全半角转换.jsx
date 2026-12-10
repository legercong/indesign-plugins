//DESCRIPTION: Full-width <-> half-width converter for digits, letters, punctuation, CJK marks and spaces.
// NOTE: this file is intentionally 100% ASCII. Chinese UI labels are written as \uXXXX escapes.
//       Do NOT paste raw Chinese text into this file: app.doScript() re-serializes the source and
//       non-ASCII bytes break the ExtendScript tokenizer (JS Error 64, "hex" conversion).
//
// Usage: Window > Utilities > Scripts > double click (right click > Refresh after editing this file).
//        Or: File > Scripts > Other Scripts...
// Undo:  the whole batch is one undo step (Ctrl+Z once).

var ZH_VER = "1.0";

/* ============================ UI TEXT ============================ */

var T = {
  TITLE:      "\u5168\u534A\u89D2\u8F6C\u6362 v" + ZH_VER,
  DIR_F2H:    "\u5168\u89D2 \u2192 \u534A\u89D2",
  DIR_H2F:    "\u534A\u89D2 \u2192 \u5168\u89D2",
  SCOPE:      "\u8303\u56F4",
  SCOPE_LIST: ["\u9009\u4E2D\u5185\u5BB9/\u6587\u672C\u6846", "\u5F53\u524D\u9875", "\u6574\u4E2A\u6587\u6863", "\u6240\u6709\u6253\u5F00\u7684\u6587\u6863"],
  CAT:        "\u8F6C\u6362\u5185\u5BB9",
  L_NUM:      "\u6570\u5B57   0-9  \u2194  \uFF10-\uFF19",
  L_ALPHA:    "\u5B57\u6BCD   A-Z a-z  \u2194  \uFF21-\uFF3A \uFF41-\uFF5A",
  L_PUNCT:    "\u6807\u70B9   ! ? , . : ; ( ) [ ] { } / ~ \u7B49",
  L_CJK:      "\u4E2D\u6587\u6807\u70B9  \u3002\u3001\u300C\u300D\u300E\u300F\u3010\u3011\u300A\u300B\u201C\u201D\u2026\u2014\u00B7",
  L_SPACE:    "\u7A7A\u683C   \u534A\u89D2\u7A7A\u683C \u2194 \u5168\u89D2\u7A7A\u683C\uFF08\u9ED8\u8BA4\u4E0D\u52FE\uFF09",
  SUB:        "\u4EC5\u300C\u534A\u89D2 \u2192 \u5168\u89D2\u300D\u65F6\u751F\u6548",
  L_PERIOD:   "\u534A\u89D2\u53E5\u70B9 .  \u2192  \u4E2D\u6587\u53E5\u53F7\u300C\u3002\u300D",
  L_ANGLE:    "\u534A\u89D2\u5C16\u62EC\u53F7 < >  \u2192  \u4E66\u540D\u53F7\u300C\u300A\u300B\u300D",
  L_QUOTE:    "\u76F4\u5F15\u53F7 \" \u548C '  \u2192  \u5F2F\u5F15\u53F7\uFF08\u6309\u524D\u540E\u6587\u914D\u5BF9\uFF09",
  L_PROT1:    "\u8DF3\u8FC7\u4E0D\u8F6C\u6362\u7684\u5B57\u7B26\uFF08\u53EF\u9009\uFF09",
  L_PROT2:    "\u4F8B\uFF1A\u8F93\u5165  , .  \u4F1A\u8FDE\u5E26\u8DF3\u8FC7  \uFF0C\uFF0E\u3002\u2026  \u7B49\u7B49\u4EF7\u5199\u6CD5",
  BTN_RUN:    "\u5F00\u59CB\u8F6C\u6362",
  BTN_UNDO:   "\u64A4\u9500\u4E0A\u4E00\u6B65",
  BTN_CLOSE:  "\u5173\u95ED",

  NO_DOC:     "\u8BF7\u5148\u6253\u5F00\u4E00\u4E2A InDesign \u6587\u6863\u518D\u8FD0\u884C\u672C\u811A\u672C\u3002",
  NO_DOC2:    "\u6CA1\u6709\u6253\u5F00\u7684\u6587\u6863\u3002",
  NO_CATEGORY:"\u8BF7\u81F3\u5C11\u52FE\u9009\u4E00\u7C7B\u8981\u8F6C\u6362\u7684\u5B57\u7B26\u3002",
  NO_PATTERN: "\u5F53\u524D\u52FE\u9009\u7EC4\u5408\u6CA1\u6709\u53EF\u5339\u914D\u7684\u5B57\u7B26\u3002",
  NO_TARGET:  "\u672A\u627E\u5230\u53EF\u5904\u7406\u7684\u6587\u5B57\u3002\n\u8BF7\u5148\u7528\u6587\u5B57\u5DE5\u5177\u9009\u4E2D\u8981\u8F6C\u6362\u7684\u6587\u5B57\uFF08\u6216\u9009\u4E2D\u6587\u672C\u6846\uFF09\uFF0C\u518D\u8BD5\u3002",
  ASK_TITLE:  "\u786E\u8BA4\u6279\u91CF\u8F6C\u6362",
  IP_NOTE:    "\u5F53\u524D\u53EA\u6709\u63D2\u5165\u70B9\uFF08\u672A\u9009\u4E2D\u6587\u5B57\uFF09\uFF0C\u5DF2\u6309\u300C\u6240\u5728\u6587\u672C\u6846\u6574\u7BC7\u300D\u5904\u7406\u3002",
  FIND_FAIL:  "\u67E5\u627E\u5931\u8D25\uFF1A",
  RUN_ERR:    "\u6267\u884C\u51FA\u9519\uFF1A",
  UNDO_ERR:   "\u6CA1\u6709\u53EF\u64A4\u9500\u7684\u64CD\u4F5C\u3002\n\uFF08",
  UNDO_OK:    "\u5DF2\u8F6C\u6362 ",
  UNDO_UNIT:  " \u4E2A\u5B57\u7B26\uFF08",
  UNDO_OBJ:   " \u4E2A\u6587\u672C\u5BF9\u8C61\uFF09\u3002",
  UNDO_NONE:  "\u6CA1\u6709\u9700\u8981\u8F6C\u6362\u7684\u5B57\u7B26\u3002",
  UNDO_SKIP:  "\n\u8DF3\u8FC7 ",
  UNDO_SKIP2: " \u5904\uFF08\u5939\u5E26\u951A\u70B9\u5BF9\u8C61\u7B49\u7279\u6B8A\u5B57\u7B26\uFF0C\u7D22\u5F15\u65E0\u6CD5\u9010\u5B57\u5BF9\u9F50\uFF09\u3002",
  UNDO_HINT:  "\n\uFF08Ctrl+Z \u53EF\u4E00\u6B21\u5168\u90E8\u64A4\u9500\uFF09"
};

function askBody(n, scopeName, dirName) {
  return "\u5C06\u5BF9 " + n + " \u4E2A\u6587\u672C\u5BF9\u8C61\uFF08" + scopeName + "\uFF09\u6267\u884C" + dirName +
         "\u8F6C\u6362\u3002\n\u6587\u6863\u8F83\u5927\u65F6\u53EF\u80FD\u9700\u8981\u4E00\u4E9B\u65F6\u95F4\uFF0C\u662F\u5426\u7EE7\u7EED\uFF1F";
}

/* ============================ CHARACTER TABLES ============================ */

/* full-width / CJK punctuation -> half-width. FF01-FF5E uses the offset rule,
   so only the exceptions live in this table. Values may be multi-char. */
var F2H_MAP = {};
F2H_MAP[0x3000] = " ";
F2H_MAP[0xFF61] = ".";
F2H_MAP[0xFF62] = "\"";
F2H_MAP[0xFF63] = "\"";
F2H_MAP[0xFF64] = ",";
F2H_MAP[0xFF65] = "\u00B7";
F2H_MAP[0x3001] = ",";
F2H_MAP[0x3002] = ".";
F2H_MAP[0x3003] = "=";
F2H_MAP[0x3008] = "<";
F2H_MAP[0x3009] = ">";
F2H_MAP[0x300A] = "<";
F2H_MAP[0x300B] = ">";
F2H_MAP[0x300C] = "\"";
F2H_MAP[0x300D] = "\"";
F2H_MAP[0x300E] = "'";
F2H_MAP[0x300F] = "'";
F2H_MAP[0x3010] = "[";
F2H_MAP[0x3011] = "]";
F2H_MAP[0x3014] = "(";
F2H_MAP[0x3015] = ")";
F2H_MAP[0x3016] = "{";
F2H_MAP[0x3017] = "}";
F2H_MAP[0x301C] = "~";
F2H_MAP[0x301D] = "\"";
F2H_MAP[0x301E] = "\"";
F2H_MAP[0x301F] = "\"";
F2H_MAP[0x30FB] = "\u00B7";
F2H_MAP[0x00A0] = " ";
F2H_MAP[0x2002] = " ";
F2H_MAP[0x2003] = " ";
F2H_MAP[0x2004] = " ";
F2H_MAP[0x2005] = " ";
F2H_MAP[0x2006] = " ";
F2H_MAP[0x2007] = " ";
F2H_MAP[0x2008] = " ";
F2H_MAP[0x2009] = " ";
F2H_MAP[0x200A] = " ";
F2H_MAP[0x202F] = " ";
F2H_MAP[0x205F] = " ";
F2H_MAP[0x2010] = "-";
F2H_MAP[0x2011] = "-";
F2H_MAP[0x2012] = "-";
F2H_MAP[0x2013] = "-";
F2H_MAP[0x2014] = "-";
F2H_MAP[0x2015] = "-";
F2H_MAP[0x2018] = "'";
F2H_MAP[0x2019] = "'";
F2H_MAP[0x201A] = "'";
F2H_MAP[0x201B] = "'";
F2H_MAP[0x201C] = "\"";
F2H_MAP[0x201D] = "\"";
F2H_MAP[0x201E] = "\"";
F2H_MAP[0x201F] = "\"";
F2H_MAP[0x2039] = "<";
F2H_MAP[0x203A] = ">";
F2H_MAP[0x00AB] = "\"";
F2H_MAP[0x00BB] = "\"";
F2H_MAP[0x2025] = "..";
F2H_MAP[0x2026] = "...";

/* half-width -> full-width extras (FF01-FF5E uses the offset rule as well) */
var H2F_MAP = {};
H2F_MAP[0x0020] = "\u3000";
H2F_MAP[0x00A0] = "\u3000";
H2F_MAP[0xFF61] = "\u3002";
H2F_MAP[0xFF62] = "\u300C";
H2F_MAP[0xFF63] = "\u300D";
H2F_MAP[0xFF64] = "\u3001";
H2F_MAP[0xFF65] = "\u30FB";

var FF_PUNCT_CATS   = [[0xFF01,0xFF0F],[0xFF1A,0xFF20],[0xFF3B,0xFF40],[0xFF5B,0xFF60]];
var F2H_CJK_LIST    = [0x3001,0x3002,0x3003,0x3008,0x3009,0x300A,0x300B,0x300C,0x300D,
                       0x300E,0x300F,0x3010,0x3011,0x3014,0x3015,0x3016,0x3017,0x301C,
                       0x301D,0x301E,0x301F,0x30FB,0xFF61,0xFF62,0xFF63,0xFF64,0xFF65,
                       0x2010,0x2011,0x2012,0x2013,0x2014,0x2015,0x2018,0x2019,0x201A,
                       0x201B,0x201C,0x201D,0x201E,0x201F,0x2025,0x2026,0x2039,0x203A,
                       0x00AB,0x00BB];
var H2F_CJK_LIST    = [0xFF61,0xFF62,0xFF63,0xFF64,0xFF65];
var SPACE_F2H       = [0x3000,0x00A0,0x2002,0x2003,0x2004,0x2005,0x2006,0x2007,
                       0x2008,0x2009,0x200A,0x202F,0x205F];
var SPACE_H2F       = [0x00A0];
var HALF_PUNCT_CATS = [[0x21,0x2F],[0x3A,0x40],[0x5B,0x60],[0x7B,0x7E]];

/* context that means "this straight quote should become an opening quote" */
var OPEN_CONTEXT = "\u3000\u0020\u00A0\t\r\n"
  + "()[{}]\u3014\uFF3B\uFF08\u300A\u300C\u300E\u3016\u3010\u3008\uFF1C\u3008\u301D\u00AB\u201C\u2018\u201B\u201E"
  + ".,:;:!?-_/\\"
  + "\u3001\u3002\uFF0C\uFF0E\uFF1A\uFF1B\uFF01\uFF1F\u2026\u2025\u2014\uFF5E\u00B7";

/* ============================ GREP PATTERN ============================ */

function escCls(ch) {
  var c = ch.charCodeAt(0);
  if (c === 0x5C || c === 0x5D || c === 0x5E || c === 0x2D) return "\\" + ch;
  return ch;
}
function rangeCls(a, b) {
  if (a === b) return escCls(String.fromCharCode(a));
  return escCls(String.fromCharCode(a)) + "-" + escCls(String.fromCharCode(b));
}
function listCls(arr) {
  var s = "";
  for (var i = 0; i < arr.length; i++) s += rangeCls(arr[i], arr[i]);
  return s;
}
function catsToCls(cats) {
  var s = "";
  for (var i = 0; i < cats.length; i++) s += rangeCls(cats[i][0], cats[i][1]);
  return s;
}

function buildPattern(o) {
  var cls = "";
  if (o.dir === "f2h") {
    if (o.num)   cls += rangeCls(0xFF10, 0xFF19);
    if (o.alpha) cls += rangeCls(0xFF21, 0xFF3A) + rangeCls(0xFF41, 0xFF5A);
    if (o.punct) cls += catsToCls(FF_PUNCT_CATS);
    if (o.cjk)   cls += listCls(F2H_CJK_LIST);
    if (o.space) cls += listCls(SPACE_F2H);
  } else {
    if (o.num)   cls += rangeCls(0x30, 0x39);
    if (o.alpha) cls += rangeCls(0x41, 0x5A) + rangeCls(0x61, 0x7A);
    if (o.punct) cls += catsToCls(HALF_PUNCT_CATS);
    if (o.space) cls += rangeCls(0x20, 0x20) + listCls(SPACE_H2F);
    if (o.cjk)   cls += listCls(H2F_CJK_LIST);
  }
  if (cls === "") return null;
  return "[" + cls + "]+";
}

/* ============================ PER-CHAR MAP ============================ */

function quoteOpens(pc) {
  if (!pc) return true;
  return OPEN_CONTEXT.indexOf(pc) >= 0;
}

function mapChar(ch, o, prevCh, quoteIsOpen) {
  var c = ch.charCodeAt(0), h;
  if (o.dir === "f2h") {
    if (c >= 0xFF01 && c <= 0xFF5E) {
      h = c - 0xFEE0;
      if (h >= 0x30 && h <= 0x39) return o.num   ? String.fromCharCode(h) : null;
      if (h >= 0x41 && h <= 0x5A) return o.alpha ? String.fromCharCode(h) : null;
      if (h >= 0x61 && h <= 0x7A) return o.alpha ? String.fromCharCode(h) : null;
      return o.punct ? String.fromCharCode(h) : null;
    }
    if (o.space && (c === 0x3000 || (c >= 0x2002 && c <= 0x200A) || c === 0x202F || c === 0x205F)) return " ";
    return o.cjk ? (F2H_MAP[c] || null) : null;
  }
  if (c >= 0x21 && c <= 0x7E) {
    h = c + 0xFEE0;
    if (c >= 0x30 && c <= 0x39) return o.num ? String.fromCharCode(h) : null;
    if (c === 0x2E) {
      if (!o.punct) return null;
      return (o.cjk && o.period) ? "\u3002" : String.fromCharCode(h);
    }
    if (c === 0x3C || c === 0x3E) {
      if (!o.punct) return null;
      if (o.cjk && o.angle) return (c === 0x3C) ? "\u300A" : "\u300B";
      return String.fromCharCode(h);
    }
    if (c === 0x22 || c === 0x27) {
      if (!o.punct) return null;
      if (o.cjk && o.smartQuote) {
        /* Double quotes pair by order of appearance in the story, which handles
           the common Chinese case where a quote follows a character directly. */
        if (c === 0x22) {
          var open = (typeof quoteIsOpen === "boolean") ? quoteIsOpen : quoteOpens(prevCh);
          return open ? "\u201C" : "\u201D";
        }
        return quoteOpens(prevCh) ? "\u2018" : "\u2019";
      }
      return String.fromCharCode(h);
    }
    if (c >= 0x41 && c <= 0x7A) {
      if (c >= 0x5B && c <= 0x60) return o.punct ? String.fromCharCode(h) : null;
      return o.alpha ? String.fromCharCode(h) : null;
    }
    return o.punct ? String.fromCharCode(h) : null;
  }
  if (c === 0x20) return o.space ? "\u3000" : null;
  if (o.space && c === 0x00A0) return "\u3000";
  return o.cjk ? (H2F_MAP[c] || null) : null;
}

/* ==== MARKER: ENGINE ==== */

var gTargets = [], gOpts = null;
var gChanged = 0, gSkipped = 0, gMsg = "";

function peekPrevChar(t) {
  try {
    var c = t.characters.item(0).previousItem(Characters.ALL);
    if (!c) return "";
    var s = charText(c);
    return s ? s.charAt(0) : "";
  } catch (e) { return ""; }
}

/* Rewrite only the characters that really change, so every run keeps its own
   character formatting. Edits go back-to-front to stay index-safe when a
   mapping grows (ellipsis etc). */
/* InDesign returns some characters as a SpecialCharacters enum object instead
   of a string (a lone straight quote, an ellipsis, a dash, ...). Reading
   .length on that object throws a host error that try/catch cannot intercept,
   so the type is always checked first and the enum name is translated here. */
var SPECIAL_CHARS = {
  DOUBLE_STRAIGHT_QUOTE: "\"",
  SINGLE_STRAIGHT_QUOTE: "'",
  LEFT_DOUBLE_QUOTE: "\u201C",
  RIGHT_DOUBLE_QUOTE: "\u201D",
  LEFT_SINGLE_QUOTE: "\u2018",
  RIGHT_SINGLE_QUOTE: "\u2019",
  SINGLE_LOW_9_QUOTE: "\u201A",
  DOUBLE_LOW_9_QUOTE: "\u201E",
  ELLIPSIS_CHARACTER: "\u2026",
  EM_DASH: "\u2014",
  EN_DASH: "\u2013",
  FIGURE_DASH: "\u2012",
  HORIZONTAL_BAR: "\u2015",
  NONBREAKING_HYPHEN: "\u2011",
  DISCRETIONARY_HYPHEN: "\u00AD",
  IDEOGRAPHIC_SPACE: "\u3000",
  NORMAL_SPACE: " ",
  NONBREAKING_SPACE: "\u00A0",
  EM_SPACE: "\u2003",
  EN_SPACE: "\u2002",
  THIN_SPACE: "\u2009",
  HAIR_SPACE: "\u200A",
  PUNCTUATION_SPACE: "\u2008",
  THIRD_SPACE: "\u2004",
  QUARTER_SPACE: "\u2005",
  SIXTH_SPACE: "\u2006",
  FLUSH_SPACE: "\u2001",
  FIGURE_SPACE: "\u2007"
};

function charText(c) {
  var v;
  try { v = c.contents; } catch (e) { return null; }
  if (typeof v === "string") return v;
  var nm = String(v);
  return SPECIAL_CHARS.hasOwnProperty(nm) ? SPECIAL_CHARS[nm] : null;
}

/* Whole run as a plain string, or null when it holds something untranslatable. */
function runString(run) {
  var s = null;
  try { s = run.contents; } catch (e) { s = null; }
  if (typeof s === "string") return s;
  var chars, parts = [], q, t;
  try { chars = run.characters.everyItem().getElements(); } catch (e2) { return null; }
  for (q = 0; q < chars.length; q++) {
    t = charText(chars[q]);
    if (t === null) return null;
    parts[parts.length] = t;
  }
  return parts.join("");
}

function applyRun(run, o, quoteBase) {
  var chars = null, q;
  var s = runString(run);
  if (!s) return;

  var needPeek = (o.dir === "h2f" && o.smartQuote && o.cjk && o.punct);
  var targets = [], any = false, prev, k, ch, t;
  var qSeen = (typeof quoteBase === "number") ? quoteBase : 0, qOpen;
  for (k = 0; k < s.length; k++) {
    ch = s.charAt(k);
    if (k === 0) prev = needPeek ? peekPrevChar(run) : "";
    else prev = s.charAt(k - 1);
    qOpen = undefined;
    if (needPeek && ch === "\"" && !o.protect[ch]) { qOpen = (qSeen % 2 === 0); qSeen++; }
    t = o.protect[ch] ? null : mapChar(ch, o, prev, qOpen);
    targets[k] = (t && t !== ch) ? t : null;
    if (targets[k]) any = true;
  }
  if (!any) return;

  if (!chars) {
    try { chars = run.characters.everyItem().getElements(); }
    catch (e2) { gSkipped++; return; }
  }
  if (chars.length !== s.length) { gSkipped++; return; }   /* anchored objects etc: cannot align index by index */
  for (k = chars.length - 1; k >= 0; k--) {   /* write back-to-front so length-changing maps stay safe */
    if (!targets[k]) continue;
    try {
      /* Character.contents keeps only ONE character, so a growing map
         (ellipsis -> "...") must write the head and insert the tail. */
      if (targets[k].length === 1) {
        chars[k].contents = targets[k];
      } else {
        chars[k].contents = targets[k].charAt(0);
        chars[k].insertionPoints.item(-1).contents = targets[k].substring(1);
      }
      gChanged++;
    }
    catch (e3) { gSkipped++; }
  }
}

function convertOne(textObj, o) {
  var runs;
  /* InDesign reads the pattern from app.findGrepPreferences.findWhat;
     findGrep() itself only takes an optional reverseOrder flag. */
  try { runs = textObj.findGrep(); }
  catch (e) { gMsg = T.FIND_FAIL + e.message; return; }
  if (!runs || !runs.length) return;
  /* Forward pass first: number the straight double quotes so they pair up in
     reading order. Only needed when smart quotes are actually being produced. */
  var parity = null, i, k, rs, seen = 0;
  if (o.dir === "h2f" && o.smartQuote && o.cjk && o.punct) {
    parity = [];
    for (i = 0; i < runs.length; i++) {
      parity[i] = seen;
      rs = runString(runs[i]);
      if (typeof rs === "string") {
        for (k = 0; k < rs.length; k++) if (rs.charAt(k) === "\"" && !o.protect["\""]) seen++;
      }
    }
  }
  /* Back-to-front across the whole story: findGrep results are resolved by
     index, so a mapping that grows (ellipsis -> "...") would shift every run
     that comes after it. Editing the last run first keeps all indices valid. */
  for (i = runs.length - 1; i >= 0; i--) {
    /* keep going if one run fails, and report the first failure in the summary */
    try { applyRun(runs[i], o, parity ? parity[i] : 0); }
    catch (e2) { gSkipped++; if (!gMsg) gMsg = "applyRun: " + e2.message; }
  }
}

function doConvert() {
  for (var i = 0; i < gTargets.length; i++) convertOne(gTargets[i], gOpts);
}

/* ============================ SCOPE ============================ */

/* InDesign DOM objects have no .typename, and that host error escapes try/catch.
   constructor.name is a plain JS property and is always safe. */
function typeNameOf(o) {
  try { return o.constructor.name; } catch (e) { return ""; }
}

function collectTargets(scope) {
  var out = [], i, j, s;
  var doc = app.activeDocument;

  if (scope === 0) {
    var sel = app.selection;
    var frames = [], ipStory = null;
    for (i = 0; i < sel.length; i++) {
      s = sel[i];
      var tn = typeNameOf(s);
      if (tn === "InsertionPoint") { ipStory = s; continue; }
      if (tn === "TextFrame" || tn === "TextPath" || tn === "Story" ||
          tn === "Table" || tn === "Cell" || tn === "Character" || tn === "Word" ||
          tn === "Line" || tn === "Paragraph" || tn === "Text") {
        frames[frames.length] = s;
      }
    }
    if (!frames.length && ipStory) {
      try { out[out.length] = ipStory.parent; } catch (e) {}
      gMsg = T.IP_NOTE;
      return out;
    }
    for (i = 0; i < frames.length; i++) out[out.length] = frames[i];
    return out;
  }

  if (scope === 1) {
    var pg = null;
    try {
      if (app.selection.length) {
        var pd = app.selection[0].parent;
        if (typeNameOf(pd) === "Page") pg = pd;
      }
    } catch (e0) {}
    if (!pg) { try { pg = app.activeWindow.activePage; } catch (e1) {} }
    if (!pg) { try { pg = doc.pages.item(0); } catch (e2) {} }
    if (pg) {
      try {
        var items = pg.textFrames.everyItem().getElements();
        for (i = 0; i < items.length; i++) out[out.length] = items[i];
      } catch (e3) {}
    }
    return out;
  }

  var docs = (scope === 3) ? app.documents : [doc];
  for (j = 0; j < docs.length; j++) {
    /* Footnote text belongs to its story, so stories cover it. */
    var st = docs[j].stories.everyItem().getElements();
    for (i = 0; i < st.length; i++) out[out.length] = st[i];
  }
  return out;
}

/* ============================ OPTIONS ============================ */

function buildProtect(str) {
  var m = {};
  if (!str) return m;
  for (var i = 0; i < str.length; i++) m[str.charAt(i)] = true;
  return m;
}

/* One protected character protects its whole full/half-width equivalence class:
   typing "," also spares the U+FF0C, the ideographic comma and the halfwidth form. */
var LINK = {};
function linkChars(a, b) {
  if (!LINK[a]) LINK[a] = "";
  if (LINK[a].indexOf(b) < 0) LINK[a] += b;
}
function linkTable(tab) {
  for (var key in tab) {
    if (!tab.hasOwnProperty(key)) continue;
    var code = parseInt(key, 10);
    if (isNaN(code)) continue;
    var ch = String.fromCharCode(code), v = tab[key], i;
    for (i = 0; i < v.length; i++) { linkChars(ch, v.charAt(i)); linkChars(v.charAt(i), ch); }
  }
}
linkTable(F2H_MAP);
linkTable(H2F_MAP);

function equivSet(ch) {
  var seen = {}, queue = [ch], head = 0, out = "";
  while (head < queue.length) {
    var x = queue[head++];
    if (seen[x] || !x) continue;
    seen[x] = true;
    out += x;
    var c = x.charCodeAt(0), nb = [], i;
    if (c >= 0x21 && c <= 0x7E) nb[nb.length] = String.fromCharCode(c + 0xFEE0);
    if (c >= 0xFF01 && c <= 0xFF5E) nb[nb.length] = String.fromCharCode(c - 0xFEE0);
    if (c === 0x20) nb[nb.length] = "\u3000";
    if (c === 0x3000) nb[nb.length] = " ";
    var l = LINK[x];
    if (l) for (i = 0; i < l.length; i++) nb[nb.length] = l.charAt(i);
    for (i = 0; i < nb.length; i++) if (!seen[nb[i]]) queue[queue.length] = nb[i];
  }
  return out;
}

function expandProtect(m) {
  var extra = {}, ch, set;
  for (ch in m) {
    if (!m.hasOwnProperty(ch)) continue;
    set = equivSet(ch);
    for (var i = 0; i < set.length; i++) extra[set.charAt(i)] = true;
  }
  for (ch in extra) { if (extra.hasOwnProperty(ch)) m[ch] = true; }
  return m;
}

function summaryText() {
  var s;
  if (gChanged > 0) s = T.UNDO_OK + gChanged + T.UNDO_UNIT + gTargets.length + T.UNDO_OBJ;
  else s = T.UNDO_NONE;
  if (gSkipped > 0) s += T.UNDO_SKIP + gSkipped + T.UNDO_SKIP2;
  if (gMsg) s += "\n" + gMsg;
  s += T.UNDO_HINT;
  return s;
}

/* ============================ MAIN ============================ */

/* Native InDesign dialog (app.dialogs), same approach as the Adobe sample
   scripts. ScriptUI is deliberately NOT used here:
     - new Window("panel")   -> JS error 19, invalid window type
     - new Window("dialog")  -> modal, InDesign then refuses every document edit
     - new Window("palette") -> does not appear reliably from the Scripts panel
   The native dialog is shown, its values are read, it is destroyed, and only
   then is the document touched. */

function readOptions(v) {
  var o = {
    dir:        v.dir ? "h2f" : "f2h",
    num:        v.num,
    alpha:      v.alpha,
    punct:      v.punct,
    cjk:        v.cjk,
    space:      v.space,
    period:     v.period,
    angle:      v.angle,
    smartQuote: v.smartQuote,
    scope:      v.scope,
    protect:    buildProtect(v.protect)
  };
  expandProtect(o.protect);
  return o;
}

function runConvert(o) {
  gMsg = "";
  if (!o.num && !o.alpha && !o.punct && !o.cjk && !o.space) { alert(T.NO_CATEGORY); return; }
  o.pat = buildPattern(o);
  if (!o.pat) { alert(T.NO_PATTERN); return; }

  var targets = collectTargets(o.scope);
  if (!targets || !targets.length) { alert(T.NO_TARGET); return; }

  if (o.scope >= 2) {
    var scopeName = T.SCOPE_LIST[o.scope];
    var dirName = " " + (o.dir === "f2h" ? T.DIR_F2H : T.DIR_H2F) + " ";
    if (!confirm(askBody(targets.length, scopeName, dirName), true, T.ASK_TITLE)) return;
  }

  gTargets = targets; gOpts = o; gChanged = 0; gSkipped = 0;
  try {
    app.findGrepPreferences = NothingEnum.NOTHING;
    app.changeGrepPreferences = NothingEnum.NOTHING;
    app.findGrepPreferences.findWhat = o.pat;
  } catch (e0) { alert(T.RUN_ERR + e0.message); return; }

  /* Group the whole batch into ONE undo entry. String form only: passing a
     function makes ExtendScript re-serialize and re-compile its source. */
  var mode = null;
  try { mode = (typeof UndoModes !== "undefined") ? (UndoModes.FAST_ENTIRE_SCRIPT || UndoModes.ENTIRE_SCRIPT) : null; }
  catch (e1) { mode = null; }

  var done = false;
  if (mode) {
    try { app.doScript("doConvert();", undefined, undefined, mode); done = true; }
    catch (e2) { done = false; }
  }
  if (!done) { try { doConvert(); } catch (e3) { alert(T.RUN_ERR + e3.message); return; } }
  try { app.findGrepPreferences = NothingEnum.NOTHING; } catch (e4) {}
  alert(summaryText());
}

function askUser() {
  var dlg = app.dialogs.add({name: T.TITLE, canCancel: true});
  var col = dlg.dialogColumns.add();

  var pDir = col.borderPanels.add();
  var rg = pDir.radiobuttonGroups.add();
  rg.radiobuttonControls.add({staticLabel: T.DIR_F2H, checkedState: true});
  rg.radiobuttonControls.add({staticLabel: T.DIR_H2F});

  var rowScope = col.dialogRows.add();
  rowScope.staticTexts.add({staticLabel: T.SCOPE});
  var dd = rowScope.dropdowns.add({stringList: T.SCOPE_LIST, selectedIndex: 0});

  var pCat = col.borderPanels.add();
  var catCol = pCat.dialogColumns.add();
  catCol.dialogRows.add().staticTexts.add({staticLabel: T.CAT});
  var cbNum   = catCol.dialogRows.add().checkboxControls.add({staticLabel: T.L_NUM,   checkedState: true});
  var cbAlpha = catCol.dialogRows.add().checkboxControls.add({staticLabel: T.L_ALPHA, checkedState: false});
  var cbPunct = catCol.dialogRows.add().checkboxControls.add({staticLabel: T.L_PUNCT, checkedState: true});
  var cbCjk   = catCol.dialogRows.add().checkboxControls.add({staticLabel: T.L_CJK,   checkedState: true});
  var cbSpace = catCol.dialogRows.add().checkboxControls.add({staticLabel: T.L_SPACE, checkedState: false});

  var pSub = col.borderPanels.add();
  var subCol = pSub.dialogColumns.add();
  subCol.dialogRows.add().staticTexts.add({staticLabel: T.SUB});
  var cbPeriod = subCol.dialogRows.add().checkboxControls.add({staticLabel: T.L_PERIOD, checkedState: false});
  var cbAngle  = subCol.dialogRows.add().checkboxControls.add({staticLabel: T.L_ANGLE,  checkedState: false});
  var cbQuote  = subCol.dialogRows.add().checkboxControls.add({staticLabel: T.L_QUOTE,  checkedState: false});

  var rowProt = col.dialogRows.add();
  rowProt.staticTexts.add({staticLabel: T.L_PROT1});
  var ebProt = rowProt.textEditboxes.add({editContents: "", minWidth: 140});
  col.staticTexts.add({staticLabel: T.L_PROT2});

  var values = null;
  if (dlg.show() === true) {
    values = {
      dir:        rg.selectedButton,
      scope:      dd.selectedIndex,
      num:        cbNum.checkedState,
      alpha:      cbAlpha.checkedState,
      punct:      cbPunct.checkedState,
      cjk:        cbCjk.checkedState,
      space:      cbSpace.checkedState,
      period:     cbPeriod.checkedState,
      angle:      cbAngle.checkedState,
      smartQuote: cbQuote.checkedState,
      protect:    ebProt.editContents
    };
  }
  dlg.destroy();          /* must close before touching the document */
  return values;
}

function main() {
  if (!app.documents.length) { alert(T.NO_DOC); return; }
  var v = askUser();
  if (v === null) return;              /* cancelled */
  runConvert(readOptions(v));
}

try { main(); }
catch (eTop) { alert("ERR: " + eTop.message + "  [line " + eTop.line + "]"); }
