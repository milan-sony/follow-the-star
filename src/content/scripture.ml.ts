// Malayalam: Sathyavedapusthakam (സത്യവേദപുസ്തകം), British and Foreign Bible Society 1910 — PUBLIC DOMAIN.
// Primary source: CrossWire SWORD module "Mal1910" v2.0 (2023-01-07),
//   https://www.crosswire.org/sword/modules/ModInfo.jsp?modName=Mal1910
//   (module page and mal1910.conf: "Distribution License: Public Domain"; TextSource=https://github.com/tfbf/sathyavedapusthakam),
//   text taken from the same USFM it was built from: https://github.com/tfbf/sathyavedapusthakam (master, usfm/*.usfm,
//   each file headed "\rem Copyright Information: Public Domain"; scan: https://archive.org/details/Sathyavedapusthakam_1910).
//   Book names are the source's own \h titles. Original 1910 orthography (dot-reph ൎ etc.) kept as in the source.
// NOT eBible: eBible's only 1910 edition (https://ebible.org/find/details.php?id=mal2015) is a revised,
//   contemporary-orthography text "© 2015 The Free Bible Foundation", CC BY-SA 4.0 — not public domain, so not used.
// Verification (2026-12-04): every verse (all 29 passages) was compared programmatically with the SWORD module
//   output (identical apart from markup) and with Malayalam Wikisource
//   https://ml.wikisource.org/wiki/സത്യവേദപുസ്തകം/<book>/അദ്ധ്യായം_<n> (separate digitisation, often modern ർ/ര്യ
//   spelling). After normalising orthography, Wikisource differs in: word spacing (ദാവീദുഗൃഹത്തിലുള്ള / ദാവീദ്
//   ഗൃഹത്തിലുള്ള, യാക്കോബുഗൃഹത്തിന്നു, നിന്റെമേൽ, വാക്കുപോലെ, പുകഴ്ത്തിയുംകൊണ്ടു, വന്നുനില്ക്കുവോളം, സമാധാനപ്രഭു,
//   നമ്മോടു കൂടെ); punctuation (Mt 1:22 ; vs ., Mt 2:1 : vs ., Mt 2:10 ; vs :); ബേത്ത്ലേഹെം vs ബേത്ളേഹെം;
//   Lk 2:4 നസറെത്ത് vs നസറത്ത്; Mt 2:11 മറിയയോടുംകൂടെ vs മറിയയോടുകൂടെ (eBible mal2015 agrees with this file on
//   both); and evident Wikisource typos (മനുഷ്യർക്കും, അവർക്കും, പറഞഞു). Source text kept in every case.
// Notes: (1) Mt 2:1 — the only edit to source text: stray space "ബേത്ത്ലേ ഹെമിൽ" joined to ബേത്ത്ലേഹെമിൽ
//   (matches Wikisource and eBible mal2015).
//   (2) Key matthew-1-23 — Malayalam word order puts the Immanuel prophecy first; the source numbers that
//   sentence v22 and "എന്നു കർത്താവു ... സംഭവിച്ചു" v23, so this entry is vv.22–23 with ref 1:22-23.
//   Source has modern ർ in Mt 1:22–24 (ഗർഭിണിയായി, കർത്താവു, ചേർത്തുകൊണ്ടു) where Wikisource has ൎ; source kept.
//   (3) Lk 2:14 — the full verse includes "എന്നു പറഞ്ഞു." ("they said"); the curly quotes are in the source.
//   Multi-verse keys join verses with a single space, no verse numbers. No footnote markers exist in the source.
import type { ScriptureKey } from "./scripture";
export interface ScriptureMl { ref: string; text: string; translation: "Sathyavedapusthakam 1910" }
export const SCRIPTURE_ML: Record<ScriptureKey, ScriptureMl> = {
  "luke-1-26-27": { ref: "ലൂക്കൊസ് 1:26-27", text: "ആറാം മാസത്തിൽ ദൈവം ഗബ്രീയേൽദൂതനെ നസറെത്ത് എന്ന ഗലീലപട്ടണത്തിൽ, ദാവീദുഗൃഹത്തിലുള്ള യോസേഫ് എന്നൊരു പുരുഷന്നു വിവാഹം നിശ്ചയിച്ചിരുന്ന കന്യകയുടെ അടുക്കൽ അയച്ചു; ആ കന്യകയുടെ പേർ മറിയ എന്നു ആയിരുന്നു.", translation: "Sathyavedapusthakam 1910" },
  "luke-1-28": { ref: "ലൂക്കൊസ് 1:28", text: "ദൂതൻ അവളുടെ അടുക്കൽ അകത്തു ചെന്നു: കൃപലഭിച്ചവളേ, നിനക്കു വന്ദനം; കൎത്താവു നിന്നോടുകൂടെ ഉണ്ടു എന്നു പറഞ്ഞു.", translation: "Sathyavedapusthakam 1910" },
  "luke-1-30-31": { ref: "ലൂക്കൊസ് 1:30-31", text: "ദൂതൻ അവളോടു: മറിയയേ, ഭയപ്പെടേണ്ടാ; നിനക്കു ദൈവത്തിന്റെ കൃപ ലഭിച്ചു. നീ ഗൎഭം ധരിച്ചു ഒരു മകനെ പ്രസവിക്കും; അവന്നു യേശു എന്നു പേർ വിളിക്കേണം.", translation: "Sathyavedapusthakam 1910" },
  "luke-1-32-33": { ref: "ലൂക്കൊസ് 1:32-33", text: "അവൻ വലിയവൻ ആകും; അത്യുന്നതന്റെ പുത്രൻ എന്നു വിളിക്കപ്പെടും; കൎത്താവായ ദൈവം അവന്റെ പിതാവായ ദാവീദിന്റെ സിംഹാസനം അവന്നു കൊടുക്കും അവൻ യാക്കോബുഗൃഹത്തിന്നു എന്നേക്കും രാജാവായിരിക്കും; അവന്റെ രാജ്യത്തിന്നു അവസാനം ഉണ്ടാകയില്ല എന്നു പറഞ്ഞു.", translation: "Sathyavedapusthakam 1910" },
  "luke-1-35": { ref: "ലൂക്കൊസ് 1:35", text: "അതിന്നു ദൂതൻ: പരിശുദ്ധാത്മാവു നിന്റെമേൽ വരും; അത്യുന്നതന്റെ ശക്തി നിന്റെമേൽ നിഴലിടും; ആകയാൽ ഉത്ഭവിക്കുന്ന വിശുദ്ധപ്രജ ദൈവപുത്രൻ എന്നു വിളിക്കപ്പെടും.", translation: "Sathyavedapusthakam 1910" },
  "luke-1-38": { ref: "ലൂക്കൊസ് 1:38", text: "അതിന്നു മറിയ: ഇതാ, ഞാൻ കൎത്താവിന്റെ ദാസി; നിന്റെ വാക്കുപോലെ എനിക്കു ഭവിക്കട്ടെ എന്നു പറഞ്ഞു; ദൂതൻ അവളെ വിട്ടുപോയി.", translation: "Sathyavedapusthakam 1910" },
  "matthew-1-20-21": { ref: "മത്തായി 1:20-21", text: "ഇങ്ങനെ നിനെച്ചിരിക്കുമ്പോൾ കൎത്താവിന്റെ ദൂതൻ അവന്നു സ്വപ്നത്തിൽ പ്രത്യക്ഷനായി: ദാവീദിന്റെ മകനായ യോസേഫേ, നിന്റെ ഭാൎയ്യയായ മറിയയെ ചേൎത്തുകൊൾവാൻ ശങ്കിക്കേണ്ടാ; അവളിൽ ഉല്പാദിതമായതു പരിശുദ്ധാത്മാവിനാൽ ആകുന്നു. അവൾ ഒരു മകനെ പ്രസവിക്കും; അവൻ തന്റെ ജനത്തെ അവരുടെ പാപങ്ങളിൽ നിന്നു രക്ഷിപ്പാനിരിക്കകൊണ്ടു നീ അവന്നു യേശു എന്നു പേർ ഇടേണം എന്നു പറഞ്ഞു.", translation: "Sathyavedapusthakam 1910" },
  "matthew-1-23": { ref: "മത്തായി 1:22-23", text: "“കന്യക ഗർഭിണിയായി ഒരു മകനെ പ്രസവിക്കും; അവന്നു ദൈവം നമ്മോടു കൂടെ എന്നൎത്ഥമുള്ള ഇമ്മാനൂവേൽ എന്നു പേർ വിളിക്കും” എന്നു കർത്താവു പ്രവാചകൻ മുഖാന്തരം അരുളിച്ചെയ്തതു നിവൃത്തിയാകുവാൻ ഇതൊക്കെയും സംഭവിച്ചു.", translation: "Sathyavedapusthakam 1910" },
  "matthew-1-24": { ref: "മത്തായി 1:24", text: "യോസേഫ് ഉറക്കം ഉണൎന്നു. കൎത്താവിന്റെ ദൂതൻ കല്പിച്ചതുപോലെ ചെയ്തു, ഭാര്യയെ ചേർത്തുകൊണ്ടു.", translation: "Sathyavedapusthakam 1910" },
  "luke-2-1": { ref: "ലൂക്കൊസ് 2:1", text: "ആ കാലത്തു ലോകം ഒക്കെയും പേർവഴി ചാൎത്തേണം എന്നു ഔഗുസ്തൊസ് കൈസരുടെ ഒരു ആജ്ഞ പുറപ്പെട്ടു.", translation: "Sathyavedapusthakam 1910" },
  "luke-2-4-5": { ref: "ലൂക്കൊസ് 2:4-5", text: "അങ്ങനെ യോസേഫും ദാവീദിന്റെ ഗൃഹത്തിലും കുലത്തിലും ഉള്ളവൻ ആകകൊണ്ടു തനിക്കു വിവാഹം നിശ്ചയിച്ചിരുന്ന മറിയ എന്ന ഗൎഭിണിയായ ഭാൎയ്യയോടും കൂടെ ചാൎത്തപ്പെടേണ്ടതിന്നു ഗലീലയിലെ നസറെത്ത് പട്ടണം വിട്ടു, യെഹൂദ്യയിൽ ബേത്ത്ലേഹെം എന്ന ദാവീദിൻ പട്ടണത്തിലേക്കു പോയി.", translation: "Sathyavedapusthakam 1910" },
  "luke-2-6-7": { ref: "ലൂക്കൊസ് 2:6-7", text: "അവർ അവിടെ ഇരിക്കുമ്പോൾ അവൾക്കു പ്രസവത്തിനുള്ള കാലം തികെഞ്ഞു. അവൾ ആദ്യജാതനായ മകനെ പ്രസവിച്ചു, ശീലകൾ ചുറ്റി വഴിയമ്പലത്തിൽ അവൎക്കു സ്ഥലം ഇല്ലായ്കയാൽ പശുത്തൊട്ടിയിൽ കിടത്തി.", translation: "Sathyavedapusthakam 1910" },
  "luke-2-8-9": { ref: "ലൂക്കൊസ് 2:8-9", text: "അന്നു ആ പ്രദേശത്തു ഇടയന്മാർ രാത്രിയിൽ ആട്ടിൻ കൂട്ടത്തെ കാവൽകാത്തു വെളിയിൽ പാൎത്തിരുന്നു. അപ്പോൾ കൎത്താവിന്റെ ഒരു ദൂതൻ അവരുടെ അരികെ നിന്നു, കൎത്താവിന്റെ തേജസ്സ് അവരെ ചുറ്റിമിന്നി, അവർ ഭയപരവശരായിതീൎന്നു.", translation: "Sathyavedapusthakam 1910" },
  "luke-2-10-11": { ref: "ലൂക്കൊസ് 2:10-11", text: "ദൂതൻ അവരോടു: ഭയപ്പെടേണ്ടാ; സൎവ്വജനത്തിന്നും ഉണ്ടാവാനുള്ളോരു മഹാസന്തോഷം ഞാൻ നിങ്ങളോടു സുവിശേഷിക്കുന്നു. കൎത്താവായ ക്രിസ്തു എന്ന രക്ഷിതാവു ഇന്നു ദാവീദിന്റെ പട്ടണത്തിൽ നിങ്ങൾക്കായി ജനിച്ചിരിക്കുന്നു.", translation: "Sathyavedapusthakam 1910" },
  "luke-2-12": { ref: "ലൂക്കൊസ് 2:12", text: "നിങ്ങൾക്കു അടയാളമോ; ശീലകൾ ചുറ്റി പശുത്തൊട്ടിയിൽ കിടക്കുന്ന ഒരു ശിശുവിനെ നിങ്ങൾ കാണും എന്നു പറഞ്ഞു.", translation: "Sathyavedapusthakam 1910" },
  "luke-2-13-14": { ref: "ലൂക്കൊസ് 2:13-14", text: "പെട്ടെന്നു സ്വൎഗ്ഗീയ സൈന്യത്തിന്റെ ഒരു സംഘം ദൂതനോടു ചേൎന്നു ദൈവത്തെ പുകഴ്ത്തി. “അത്യുന്നതങ്ങളിൽ ദൈവത്തിന്നു മഹത്വം; ഭൂമിയിൽ ദൈവപ്രസാദമുള്ള മനുഷ്യൎക്കു സമാധാനം” എന്നു പറഞ്ഞു.", translation: "Sathyavedapusthakam 1910" },
  "luke-2-14": { ref: "ലൂക്കൊസ് 2:14", text: "“അത്യുന്നതങ്ങളിൽ ദൈവത്തിന്നു മഹത്വം; ഭൂമിയിൽ ദൈവപ്രസാദമുള്ള മനുഷ്യൎക്കു സമാധാനം” എന്നു പറഞ്ഞു.", translation: "Sathyavedapusthakam 1910" },
  "luke-2-15-16": { ref: "ലൂക്കൊസ് 2:15-16", text: "ദൂതന്മാർ അവരെ വിട്ടു സ്വൎഗ്ഗത്തിൽ പോയശേഷം ഇടയന്മാർ: നാം ബേത്ത്ലേഹെമോളം ചെന്നു കൎത്താവു നമ്മോടു അറിയിച്ച ഈ സംഭവം കാണേണം എന്നു തമ്മിൽ പറഞ്ഞു. അവർ ബദ്ധപ്പെട്ടു ചെന്നു, മറിയയെയും യോസേഫിനെയും പശുത്തൊട്ടിയിൽ കിടക്കുന്ന ശിശുവിനെയും കണ്ടു.", translation: "Sathyavedapusthakam 1910" },
  "luke-2-17-18": { ref: "ലൂക്കൊസ് 2:17-18", text: "കണ്ടശേഷം ഈ പൈതലിനെക്കുറിച്ചു തങ്ങളോടു പറഞ്ഞ വാക്കു അറിയിച്ചു. കേട്ടവർ എല്ലാവരും ഇടയന്മാർ പറഞ്ഞതിനെക്കുറിച്ചു ആശ്ചൎയ്യപ്പെട്ടു.", translation: "Sathyavedapusthakam 1910" },
  "luke-2-19": { ref: "ലൂക്കൊസ് 2:19", text: "മറിയ ഈ വാൎത്ത ഒക്കെയും ഹൃദയത്തിൽ സംഗ്രഹിച്ചു ധ്യാനിച്ചുകൊണ്ടിരുന്നു.", translation: "Sathyavedapusthakam 1910" },
  "luke-2-20": { ref: "ലൂക്കൊസ് 2:20", text: "തങ്ങളോടു അറിയിച്ചതുപോലെ ഇടയന്മാർ കേട്ടതും കണ്ടതുമായ എല്ലാറ്റിനെയും കുറിച്ചു ദൈവത്തെ മഹത്വപ്പെടുത്തിയും പുകഴ്ത്തിയുംകൊണ്ടു മടങ്ങിപ്പോയി.", translation: "Sathyavedapusthakam 1910" },
  "matthew-2-1-2": { ref: "മത്തായി 2:1-2", text: "ഹെരോദാരാജാവിന്റെ കാലത്തു യേശു യെഹൂദ്യയിലെ ബേത്ത്ലേഹെമിൽ ജനിച്ചശേഷം, കിഴക്കുനിന്നു വിദ്വാന്മാർ യെരൂശലേമിൽ എത്തി: യെഹൂദന്മാരുടെ രാജാവായി പിറന്നവൻ എവിടെ? ഞങ്ങൾ അവന്റെ നക്ഷത്രം കിഴക്കു കണ്ടു അവനെ നമസ്കരിപ്പാൻ വന്നിരിക്കുന്നു എന്നു പറഞ്ഞു.", translation: "Sathyavedapusthakam 1910" },
  "matthew-2-9-10": { ref: "മത്തായി 2:9-10", text: "രാജാവു പറഞ്ഞതു കേട്ടു അവർ പുറപ്പെട്ടു; അവർ കിഴക്കു കണ്ട നക്ഷത്രം ശിശു ഇരിക്കുന്ന സ്ഥലത്തിന്നു മീതെ വന്നുനില്ക്കുവോളം അവൎക്കു മുമ്പായി പൊയ്ക്കൊണ്ടിരുന്നു. നക്ഷത്രം കണ്ടതുകൊണ്ടു അവർ അത്യന്തം സന്തോഷിച്ചു;", translation: "Sathyavedapusthakam 1910" },
  "matthew-2-11": { ref: "മത്തായി 2:11", text: "ആ വീട്ടിൽ ചെന്നു, ശിശുവിനെ അമ്മയായ മറിയയോടുംകൂടെ കണ്ടു, വീണു അവനെ നമസ്കരിച്ചു; നിക്ഷേപപാത്രങ്ങളെ തുറന്നു അവന്നു പൊന്നും കുന്തുരുക്കവും മൂരും കാഴ്ചവെച്ചു.", translation: "Sathyavedapusthakam 1910" },
  "micah-5-2": { ref: "മീഖാ 5:2", text: "നീയോ, ബേത്ത്ലേഹേം എഫ്രാത്തേ, നീ യെഹൂദാസഹസ്രങ്ങളിൽ ചെറുതായിരുന്നാലും യിസ്രായേലിന്നു അധിപതിയായിരിക്കേണ്ടുന്നവൻ എനിക്കു നിന്നിൽനിന്നു ഉത്ഭവിച്ചുവരും; അവന്റെ ഉത്ഭവം പണ്ടേയുള്ളതും പുരാതനമായതും തന്നേ.", translation: "Sathyavedapusthakam 1910" },
  "isaiah-9-6": { ref: "യെശയ്യാവു 9:6", text: "നമുക്കു ഒരു ശിശു ജനിച്ചിരിക്കുന്നു; നമുക്കു ഒരു മകൻ നല്കപ്പെട്ടിരിക്കുന്നു; ആധിപത്യം അവന്റെ തോളിൽ ഇരിക്കും; അവന്നു അത്ഭുതമന്ത്രി, വീരനാം ദൈവം, നിത്യപിതാവു, സമാധാനപ്രഭു എന്നു പേർ വിളിക്കപ്പെടും.", translation: "Sathyavedapusthakam 1910" },
  "isaiah-9-2": { ref: "യെശയ്യാവു 9:2", text: "ഇരുട്ടിൽ നടന്ന ജനം വലിയൊരു വെളിച്ചം കണ്ടു; അന്ധതമസ്സുള്ള ദേശത്തു പാൎത്തവരുടെ മേൽ പ്രകാശം ശോഭിച്ചു.", translation: "Sathyavedapusthakam 1910" },
  "john-1-5": { ref: "യോഹന്നാൻ 1:5", text: "വെളിച്ചം ഇരുളിൽ പ്രകാശിക്കുന്നു; ഇരുളോ അതിനെ പിടിച്ചടക്കിയില്ല.", translation: "Sathyavedapusthakam 1910" },
  "john-1-14": { ref: "യോഹന്നാൻ 1:14", text: "വചനം ജഡമായി തീൎന്നു, കൃപയും സത്യവും നിറഞ്ഞവനായി നമ്മുടെ ഇടയിൽ പാൎത്തു. ഞങ്ങൾ അവന്റെ തേജസ്സ് പിതാവിൽ നിന്നു ഏകജാതനായവന്റെ തേജസ്സായി കണ്ടു.", translation: "Sathyavedapusthakam 1910" },
};
