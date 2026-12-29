// The shared WillForFree interview, with account and reporting code removed by the source exporter.
import { adviceFor, resourceFor, funeralSource, funeralLabel, trustAdvice, trustLabel, livingTrustUrl } from "./estate-planning.js";
import { warning, goOn, skipped, reviewDetail, skipEffect, noteAction, notePrivacy, noteEffect, saveNote, setReviewNote,
blankAdvice, careEntries, deferred } from "./planning.js";
import { disclosesPressure, makerConcern, noteConcern, representsSomeoneElse } from "./local-wording.js";
import { ownChoicesHelp } from "./suitability.js";
import { cloneOriginal, useKitFileNames } from "./language-menu.js";
import { confirmAnswerRemoval, confirmLanguageRestart, confirmWording } from "./language-control.js";
import { pageLanguage, guardLanguageChanges, setLanguage, usingPageLanguage, sentence, wording, captureWording, restoreWording,
clearWording, display, editionNotice, translatedList } from "./locale.js";
import { businessFile, ownsBusiness } from "./business.js";
import { QUESTION_LIMIT, replyLimit, setupLengthHint, shortHelp } from "./chat-limits.js";
import { setupConnectionInfo } from "./connection-info.js";
import { navigationLanded } from "./navigation-feedback.js";
import { setUpInformationNavigation } from "./information-nav.js";
import { YES, STOP, interviewCards, courtFormLines, coveredLater, friendlyValue, reviewLabel, reviewQuestionTitle, mattersForReview } from "./interview-copy.js";
import { requiresChoice, manageTurn, currentHelp, responseHint, chooseLocalTopic, canSkipQuestion } from "./conversation.js";
import { directSubject, guidance, helpFor, helpMenu, isGeneralTopicRequest, isTopicChoice } from "./interview-help.js";
import { interviewProgress } from "./progress.js";
import { needsAdvice, notesEntries, wishesProfile, item, cash, adviceOption, giftCurrency, giftKey, giftText, giftList, doneGifts,
noExtra, giftIntents, keepForAdvice, differentTerms, adviceForPatterns, giftRequestPatterns, recordedGiftReference } from "./extras.js";
import { sections } from "./document.js";
import { profile, planDescription, executionProfile } from "./markets.js";
import { locationUI } from "./geo.js";
import { guideResources } from "./guide-sources.js";
import { setupLocationGuidance } from "./will-guide.js";
import { setupSponsorDownload } from "./sponsor-download.js";
import { trafficEvent } from "./traffic.js";
import { downloadAgreement } from "./download-notice.js";
import { completionSummary } from "./legal-locations.js";
import { hasMaineCourtReferral, maineAuthoredFit, maineOriginal, maineProbateCourts, mainePublisher, maineSpouseAmount, texasGuardianGuidance,
texasInformalMarriage } from "./procedures.js";
import {
  questions,
  texasAlternates,
  readAnswer,
  pendingClarifications,
  amountRangeHint,
  preserveAsNotes,
  recordedCard,
  confirmedOrganizationGift,
  recordsPlanningChoice,
  recheckEarlierRecipients,
  reopenEligibility,
  revisitChoices,
  losesDetails,
  withdrawAnswer,
  planningEntries,
  usesEarlierChoicesNotice,
  validateState,
  formatValue,
  savedAdviceFormat,
  savedAnswerText,
  authority,
  sensitive,
  pressurePause
} from "./will.js";
import {
  help,
  isQuestion,
  topicsFor
} from "./flow.js";
import { hasPublisherForm, mainePreviewUrl, unavailableKitFile } from "./publisher-forms.js";
import { topicHelpEnabled, placeForSession, serviceOpen } from "./release.js";
import { createTopicRequest } from "./topic-request.js";
import { setupChatAI } from "./chat-ai.js";
const $ = (id) => document.getElementById(id), panel = $("conversation"), feed = $("messages"), choices = $("quick"), form = $(
"reply-form"), reply = $("reply"), review = $("review"), done = $("complete");
let data = { version: 2, place: null, answers: {} }, current = null, stage = "home", active = null, generation = 0, busy = !1,
editing = null, pendingGiftWho = null, pendingGiftRequest = null, pending = !1, downloadAttempt = 0, kitTools, kitLoadAttempts = 0,
downloadWork, answerWork;
function cancelAnswerPDF() {
  answerWork?.abort(), answerWork = void 0;
}
function cancelDownload() {
  downloadAttempt++, downloadWork?.abort(), downloadWork = void 0, pending = !1;
}
function loadKitTools(signal) {
  if (!kitTools) {
    const retry = (document.querySelector('meta[name="wff-kit-module"]')?.content || "/kit.js") + "?retry=" + kitLoadAttempts,
    loading = kitLoadAttempts ? import(retry) : import("./kit.js"), forget = () => {
      kitTools === attempt && (kitTools = null, kitLoadAttempts++);
    }, attempt = loading.catch((error) => {
      throw forget(), Error("Could not load the document tools. Please retry.", { cause: error });
    }).finally(() => signal.removeEventListener("abort", forget));
    kitTools = attempt, signal.addEventListener("abort", forget, { once: !0 });
  }
  return kitTools;
}
const openingLength = setupLengthHint($("opening"), $("opening-length")), replyLength = setupLengthHint(reply, $("reply-\
length"));
function freshChatName() {
  return "wff-chat-" + crypto.randomUUID();
}
for (const field of [$("opening"), reply])
  field.name = freshChatName(), field.form.addEventListener("formdata", (event) => event.formData.delete(field.name));
let remoteRetryAt = 0;
const sponsorDialog = $("sponsor-dialog"), helpTopicDialog = $("help-topic-dialog"), downloadTerms = $("download-terms"),
acceptTerms = $("accept-download-terms"), agreementText = $("download-responsibility"), saveZip = $("save-zip"), downloadConsentDialog = $(
"download-consent-dialog");
let downloadTrigger = null, offerReceipt = null, guestSaving = !1, cards = [], part = 0, shown = null, lastQuestion = null,
giftCue = null, earlyGift = !1, openingRequest = 0;
const documentLanguage = () => pageLanguage(), receipts = /* @__PURE__ */ new Map();
let pendingCheck = null, visibleCheckTitle = "", visibleCheckLines = [];
const deliberate = [], openForKits = await serviceOpen();
openForKits || ($("welcome").setAttribute("data-closed", ""), $("hero-title").textContent = "WillForFree.", $("welcome").
querySelector(".promises").hidden = !0, $("home-closed-message").hidden = !1, $("welcome").querySelector(".hero-chat").hidden =
!0);
const chatAI = setupChatAI(), geo = locationUI((place) => {
  $("thread-place").textContent = profile(place).label;
}, openForKits && !0);
location.hash === "#place-chip" && geo.show();
function el(tag, value, cls) {
  const n = document.createElement(tag);
  return value !== void 0 && (n.textContent = value), cls && (n.className = cls), n;
}
function verbatim(tag, value) {
  const node = el(tag, value);
  return node.dataset.verbatim = "", node;
}
function button(label, fn, cls = "choice") {
  const b = el("button", label, cls);
  return b.type = "button", b.addEventListener("click", fn), b;
}
function link(label, url, cls) {
  const a = el("a", label, cls);
  return a.href = url, (url.startsWith("https:") || url.startsWith("/forms/")) && (a.target = "_blank", a.rel = "noopene\
r noreferrer"), a;
}
const chatMotion = matchMedia("(prefers-reduced-motion: no-preference)");
function arrive(element, delay = 0) {
  chatMotion.matches && element.animate(
    [{ opacity: 0, transform: "translateY(4px)" }, { opacity: 1, transform: "translateY(0)" }],
    { duration: 180, delay, easing: "cubic-bezier(.2,.75,.25,1)", fill: "backwards" }
  );
}
function message(who, value) {
  const row = el("div", void 0, "msg " + who);
  if (who === "assistant") {
    const icon = el("span", "\u2022");
    icon.setAttribute("aria-hidden", "true"), icon.className = "mini-icon", row.append(icon);
  }
  const b = el("div", void 0, "bubble");
  b.append(
    el("strong", who === "assistant" ? "WillForFree: " : "You: ", "message-speaker"),
    who === "assistant" ? assistantText(value) : value === "[Private information hidden]" ? document.createTextNode(value) :
    verbatim("span", value)
  ), row.append(b), feed.append(row);
  const delay = who === "assistant" && row.previousElementSibling?.classList.contains("user") ? 45 : 0;
  for (const child of row.children) arrive(child, delay);
  const scroll = $("chat-scroll");
  return scroll.scrollTop = scroll.scrollHeight, row;
}
function echo(raw) {
  return message("user", sensitive(raw) ? "[Private information hidden]" : raw);
}
function historyAt(section, open = !1) {
  if (!feed.querySelector(".user")) return;
  const history = el("details", void 0, "chat-recap");
  history.open = open, history.append(el("summary", "Your conversation so far"));
  const list = el("ol");
  for (const row of feed.children) {
    const li = el("li");
    for (const child of row.querySelector(".bubble").childNodes) child.matches?.(".help-topics") || li.append(cloneOriginal(
    child));
    li.className = row.classList.contains("user") ? "said-user" : "said-assistant", list.append(li);
  }
  history.append(list), section.append(history), open && list.lastElementChild && (list.scrollTop = list.scrollHeight);
}
function lastReplyInView(row) {
  const scroll = $("chat-scroll"), prior = row.previousElementSibling, previousUser = prior?.classList.contains("user") ?
  prior : prior?.previousElementSibling?.classList.contains("user") ? prior.previousElementSibling : null, anchor = previousUser &&
  row.getBoundingClientRect().bottom - previousUser.getBoundingClientRect().top <= scroll.clientHeight - 8 ? previousUser :
  row, top = scroll.scrollTop + anchor.getBoundingClientRect().top - scroll.getBoundingClientRect().top - 4;
  scroll.scrollTop = Math.max(0, Math.min(top, scroll.scrollHeight - scroll.clientHeight));
}
function stamp(label) {
  if (!lastQuestion || !label) return;
  const b = lastQuestion.querySelector(".bubble");
  b.querySelector(".chosen-answer")?.remove();
  const receipt = el("span", label, "chosen-answer");
  b.append(receipt), arrive(receipt);
}
function updateChoicesHint() {
  $("more-choices").hidden = !choices.children.length || choices.scrollHeight - choices.clientHeight - choices.scrollTop <
  2;
}
function showCurrentChoices(row) {
  choices.scrollTop = 0, navigationLanded(), requestAnimationFrame(() => {
    stage !== "chat" || feed.lastElementChild !== row || (updateChoicesHint(), lastReplyInView(row), panel.hasAttribute(
    "data-fullscreen") && (panel.scrollTop = 0));
  });
}
choices.addEventListener("scroll", updateChoicesHint, { passive: !0 });
const choiceResize = new ResizeObserver(() => requestAnimationFrame(updateChoicesHint));
function openReviewNote() {
  stage === "chat" && !busy && active && showHelpRoute(noteEffect, { returnable: !0, composeNote: !0 });
}
$("question-note").addEventListener("click", openReviewNote);
const skipFieldButton = button("Skip this question", () => {
  stage === "chat" && !busy && canSkipQuestion(active, shown) && showHelpRoute(skipEffect, { returnable: !0, choice: deferred });
}, "text-btn");
$("more-choices").addEventListener("click", () => {
  const bottom = choices.getBoundingClientRect().bottom, next = [...choices.children].find((b) => b.getBoundingClientRect().
  bottom > bottom - 2);
  next && (choices.scrollTop += next.getBoundingClientRect().top - choices.getBoundingClientRect().top - 4, next.focus({
  preventScroll: !0 })), updateChoicesHint();
});
function setBusy(on) {
  busy = on, reply.disabled = on, $("question-note").disabled = on, form.querySelector("button").disabled = on, form.setAttribute(
  "aria-busy", String(on));
  for (const b of choices.children) b.disabled = on;
}
function formVisible(on) {
  skipFieldButton.remove(), form.hidden = !on, $("answers-panel").hidden = !on, $("browse-help").hidden = !on, $("questi\
on-note").hidden = !on, $("undo").hidden = !on, choices.hidden = !on, on ? choiceResize.observe(choices) : choiceResize.
  unobserve(choices), on || choices.replaceChildren();
}
function stageTitle(value) {
  $("chapter").textContent = value, $("chapter").hidden = !value;
}
const typingPointer = matchMedia("(hover: hover) and (pointer: fine)");
function focusInput() {
  typingPointer.matches && !reading && !document.querySelector("dialog[open]") && reply.focus({ preventScroll: !0 });
}
function paintStage(list = [], id = "") {
  panel.dataset.stage = stage, $("chat-page").hidden = stage !== "chat";
  const title = current && (notesOnly() || needsAdvice(data.answers)) ? "Your planning notes" : "Your will, in little st\
eps.", heading = $("conv-title");
  heading.textContent !== display(title) && (heading.textContent = title);
  const progress = interviewProgress(list, id, stage, part, cards.length);
  $("journey").hidden = !progress, progress && ($("journey-name").textContent = progress.label, $("journey-count").textContent =
  progress.count, $("journey-meter").value = progress.value, $("journey-meter").setAttribute("aria-valuetext", sentence(
  "{0}, {1}", wording(progress.label), wording(progress.count))));
}
function startOf(section) {
  navigationLanded(), section.scrollTop = 0, panel.scrollTop = 0, window.scrollTo({ top: 0, behavior: "instant" });
  const heading = section.querySelector("h2");
  heading && (heading.id = section.id + "-title", section.setAttribute("aria-labelledby", heading.id), heading.tabIndex =
  -1, heading.focus({ preventScroll: !0 }));
}
const instagramBrowser = /\bInstagram\b/i.test(navigator.userAgent);
panel.toggleAttribute("data-instagram-browser", instagramBrowser);
let restingHeight = 0, viewportWidth = 0;
function viewport() {
  const view = window.visualViewport;
  if (panel.hidden || view && view.scale !== 1) return;
  const visibleHeight = view?.height || window.innerHeight, h = instagramBrowser ? Math.min(window.innerHeight, visibleHeight) :
  visibleHeight, frame = panel.closest(".site-frame"), scroll = $("chat-scroll"), followLatest = frame.style.getPropertyValue(
  "--thread-viewport") !== h + "px" && stage === "chat" && !reading && scroll.scrollHeight - scroll.clientHeight - scroll.
  scrollTop < 2, width = window.innerWidth, typing = panel.contains(document.activeElement) && document.activeElement.matches(
  "textarea, input");
  (!typing || width !== viewportWidth) && (restingHeight = h), viewportWidth = width, frame.style.setProperty("--thread-\
viewport", h + "px"), frame.style.setProperty("--thread-top", (view?.offsetTop || 0) + "px");
  const keyboard = typing && Math.max(restingHeight, window.innerHeight) - h > 120;
  panel.toggleAttribute("data-keyboard", keyboard), panel.toggleAttribute("data-compact", h < 460 || keyboard), followLatest &&
  feed.lastElementChild && lastReplyInView(feed.lastElementChild);
}
window.visualViewport?.addEventListener("resize", viewport);
window.visualViewport?.addEventListener("scroll", viewport);
window.addEventListener("resize", viewport);
let normalChatScrollY = 0, normalPanelScroll = 0;
function toggleChatFullscreen() {
  navigationLanded();
  const scroll = $("chat-scroll"), atEnd = scroll.scrollHeight - scroll.clientHeight - scroll.scrollTop < 2, first = !atEnd &&
  Array.from(feed.children).find((row) => row.offsetTop + row.offsetHeight > scroll.scrollTop), offset = first ? scroll.
  scrollTop - first.offsetTop : 0, pageTop = window.scrollY, panelTop = panel.scrollTop, expanded = panel.toggleAttribute(
  "data-fullscreen");
  expanded && (normalChatScrollY = pageTop, normalPanelScroll = panelTop), panel.scrollTop = expanded ? 0 : normalPanelScroll,
  window.scrollTo({ top: expanded ? 0 : normalChatScrollY, behavior: "instant" }), atEnd ? scroll.scrollTop = scroll.scrollHeight :
  first && (scroll.scrollTop = first.offsetTop + Math.min(offset, first.offsetHeight - 1));
}
$("chat-fullscreen").addEventListener("click", toggleChatFullscreen);
document.addEventListener("keydown", (event) => {
  event.key !== "Escape" || event.defaultPrevented || event.isComposing || event.repeat || panel.hidden || !panel.hasAttribute(
  "data-fullscreen") || document.querySelector("dialog[open]") || (event.preventDefault(), toggleChatFullscreen());
});
function outputProfile() {
  return wishesProfile(executionProfile(current, data.answers), data.answers, data.issues);
}
function setThread() {
  panel.hidden = !1, viewport(), $("welcome").hidden = !0, reading || window.scrollTo({ top: 0, behavior: "instant" });
}
function reset({ keepConversation = !1 } = {}) {
  cancelAnswerPDF(), keepConversation || (panel.removeAttribute("data-fullscreen"), clearWording()), topicPicks.clear(),
  generation++, $("edition-note").hidden = !0, openingRequest++, receipts.clear(), pendingCheck = null, deliberate.length =
  0, cards = [], part = 0, shown = null, lastQuestion = null, giftCue = null, earlyGift = !1, stage = "home", panel.dataset.
  stage = "home", delete panel.dataset.question, delete panel.dataset.part, delete panel.dataset.parts, $("journey").hidden =
  !0, $("journey-meter").value = 0, $("home-guide").open && $("home-guide").close(), $("chat-ai-dialog").open && $("chat\
-ai-dialog").close(), helpTopicDialog.open && helpTopicDialog.close(), $("chat-scroll").scrollTop = 0, $("chat-page").hidden =
  !0, formVisible(!1), data = { version: 2, place: null, answers: {} }, current = null, active = null, editing = null, pendingGiftWho =
  null, pendingGiftRequest = null, cancelDownload(), $("document-notice").hidden = !0, downloadConsentDialog.open && downloadConsentDialog.
  close(), sponsorDialog.open && sponsorDialog.close(), downloadTrigger = null, offerReceipt = null, acceptTerms.checked =
  !1, setBusy(!1), feed.replaceChildren(), choices.replaceChildren(), done.replaceChildren(), review.replaceChildren(), done.
  removeAttribute("aria-labelledby"), review.removeAttribute("aria-labelledby"), done.hidden = !0, review.hidden = !0, panel.
  hidden = !0, $("welcome").hidden = !1, reply.value = "", $("opening").value = "", openingLength.reset(), replyLength.reset();
}
function sourceLinks(checkingMaineChoice = !1) {
  if (!current.legalSource) return [];
  if (current.key === "US-ME" && (checkingMaineChoice || data.answers.mainePaperChoice === skipped || hasMaineCourtReferral(
  data.record)))
    return [link("Find your Maine probate court", maineProbateCourts, "help-link")];
  if (current.route === "statutory")
    return [link("Maine statutory will and its notices", mainePublisher, "help-link with-arrow")];
  const [title, url] = authority(executionProfile(current, data.answers));
  return [link(title, url, "help-link with-arrow")];
}
function notesOnly() {
  return current.use === "planning" || current.use === "appointment";
}
async function startNotes(place, retained = null, carryChat = !1) {
  const oldFeed = carryChat ? [...feed.children] : [];
  reset({ keepConversation: carryChat }), carryChat && feed.append(...oldFeed), data = retained || { version: 2, purpose: "\
planning", place, answers: {} };
  const epoch = generation, jurisdiction = await placeForSession(place, "planning");
  epoch === generation && (current = jurisdiction, setThread(), message("assistant", "These are notes for you to keep or\
 take to an appointment. They won\u2019t include a will to sign."), ask());
}
function setAdviceFor(source) {
  data.answers.adviceFor = display(source), data.adviceForFormat = captureWording(source);
}
function showHelpRoute(reason, options) {
  return usingPageLanguage(() => renderHelpRoute(reason, options));
}
function renderHelpRoute(reason, { returnable = !1, choice = "", pressure = !1, composeNote = !1 } = {}) {
  cancelAnswerPDF();
  const was = active, at = part, card = shown, draft = composeNote ? reply.value : "", businessCheck = was?.id === "busi\
nessTransfer" || was?.id === "businessWishes", selected = choice === deferred || card?.options?.some((option) => option.
  label === choice), question = card && was ? reviewQuestionTitle(was, card, current, data.answers) : "", reportedChoice = choice ?
  sentence("Answer: {0}.", selected ? wording(choice) : choice) : "", topic = returnable && !composeNote && !pressure &&
  selected ? card?.topic : void 0, advice = adviceFor(current, topic), rawIssue = pressure ? display("You said someone m\
ay be pressuring you.") : card ? display(question) + (reportedChoice ? " " + display(reportedChoice) : "") : display(reason),
  pausedCards = card && selected && !pressure ? [
    ...pendingCheck?.id === was.id ? pendingCheck.cards.slice(0, at) : [],
    recordedCard(question, reportedChoice, [...visibleCheckLines, ...advice])
  ] : [], maineChoice = was?.id === "mainePaperChoice" && !pressure, issue = rawIssue.replace(/[\p{Cc}\p{Cf}]+/gu, " ").
  replace(/\s+/gu, " ").trim().slice(0, 1e3);
  stage = "helper", formVisible(!1), done.hidden = !0, review.hidden = !1, review.className = "helper-card";
  const title = composeNote ? noteAction : pressure ? "Your will needs to be your choice" : returnable ? "Let\u2019s pause on\
 this question" : "Before you continue", explanation = el("p", reason);
  explanation.id = "pause-explanation", review.replaceChildren(el("p", current.label, "helper-place"), el("h2", title), explanation);
  for (const line of advice.slice(1)) review.append(el("p", line));
  const resource = resourceFor(current, topic);
  if (resource && review.append(link(...resource, "help-link")), returnable && card) {
    const context = el("p", composeNote ? question : sentence("The question was: {0}", wording(question)), "paused-quest\
ion");
    context.id = "pause-question", review.append(context);
  }
  const noteLabel = el("label", reviewDetail, "review-detail-label"), note = el("textarea"), noteStatus = el("p", void 0,
  "helper-status"), privacy = el("p", notePrivacy);
  privacy.id = "note-privacy", noteLabel.htmlFor = note.id = "pause-detail", note.name = freshChatName(), note.autocomplete =
  "off", note.spellcheck = !0, note.setAttribute("autocorrect", "on"), note.maxLength = 600, note.rows = composeNote ? 4 :
  2, noteStatus.id = "pause-detail-status", noteStatus.setAttribute("role", "status"), note.setAttribute("aria-described\
by", [returnable && card ? "pause-question" : "", explanation.id, privacy.id, noteStatus.id].filter(Boolean).join(" "));
  const saved = data.reviewNotes?.find((n) => n.id === was?.id && n.part === at), oldGiftNote = composeNote && was?.id.startsWith(
  "orgTerms") && data.answers[was.id] === deferred && data.answers[was.id.replace("Terms", "Request")], previousIssue = data.
  issues?.[was?.id || "opening"];
  note.value = saved?.text || previousIssue?.[0] === at && previousIssue[2] || (oldGiftNote && !["Leave open", skipped].
  includes(oldGiftNote) ? oldGiftNote : ""), review.append(privacy, noteLabel, note, noteStatus);
  const readDetail = () => {
    const value = note.value.trim().replace(/\s+/gu, " "), concern = value && usingPageLanguage(() => noteConcern(value));
    return concern === "pressure" ? (showHelpRoute(pressurePause, { pressure: !0 }), null) : concern && was && !notesOnly() ?
    (usingPageLanguage(() => revisitEligibility(concern)), null) : value && (sensitive(value) || /[\p{Cc}\p{Cf}]/u.test(
    value)) ? (noteStatus.textContent = display("Enter a brief answer without account numbers, passwords or contact deta\
ils."), note.focus(), null) : value;
  }, actions = el("div", void 0, "helper-actions"), returnToQuestion = () => {
    composeNote && feed.lastElementChild === lastQuestion && lastQuestion.remove(), ask(was.id, at), draft && (reply.value =
    draft, reply.dispatchEvent(new Event("input")));
  }, saveDetail = (target, value) => {
    saved?.text !== value && usingPageLanguage(() => setReviewNote(target, was.id, at, question, value));
    const previous = target.issues?.[was.id];
    previous?.[0] === at && previous.length === 3 && (target.issues = { ...target.issues, [was.id]: previous.slice(0, 2) });
  }, saveAndReturn = () => {
    const value = readDetail();
    value !== null && (saveDetail(data, value), returnToQuestion());
  };
  if (composeNote) {
    const save = button(saveNote, saveAndReturn, "primary-btn"), update = () => {
      const empty = !note.value.trim();
      save.disabled = empty && !saved, save.textContent = empty && saved ? "Remove note" : saveNote;
    };
    note.addEventListener("input", update), update(), actions.append(save, button("Cancel", returnToQuestion, "outline-b\
tn")), review.append(actions), stageTitle(current.label), paintStage(), startOf(review), typingPointer.matches && note.focus(
    { preventScroll: !0 });
    return;
  }
  if (was && (returnable || pressure)) {
    const back = button("Back to this question", saveAndReturn, "primary-btn"), update = () => {
      back.textContent = note.value.trim() ? saveNote : "Back to this question";
    };
    note.addEventListener("input", update), update(), actions.append(back);
  }
  let snapshot = null, earlierRemoved = !1, notesRemoveDetails = !1;
  const openNotes = async (details) => {
    if (notesRemoveDetails) {
      const epoch = generation;
      if (!await confirmAnswerRemoval() || epoch !== generation || stage !== "helper" || was !== active) return;
    }
    was && saveDetail(snapshot, details), startNotes(data.place, snapshot, !0);
  }, next = button(goOn, async () => {
    const id = was?.id || "opening", response = (pressure ? "You said someone may be pressuring you." : choice || reason).
    replace(/[\p{Cc}\p{Cf}]/gu, " ").trim().slice(0, 650), details = readDetail();
    if (details !== null) {
      if (snapshot && earlierRemoved) {
        openNotes(details);
        return;
      }
      if (was) {
        const trial = { ...data.answers, [id]: skipped }, keep = new Set(questions(current, trial).map((q) => q.id)), retained = Object.
        fromEntries(Object.entries(trial).filter(([key]) => keep.has(key)));
        if (losesDetails(questions(current, data.answers), data.answers, retained, id)) {
          const epoch = generation;
          if (!await confirmAnswerRemoval() || epoch !== generation || stage !== "helper" || was !== active) return;
        }
        withdrawAnswer(current, data, id);
      }
      if ((data.issues ||= {})[id] = !was && details ? [at, response, details] : [at, response], was) {
        saveDetail(data, details), data.answers[id] = skipped, pausedCards.length && ((data.confirmedChecks ||= {})[id] =
        pausedCards);
        const live = new Set(questions(current, data.answers).map((q) => q.id));
        for (const key of Object.keys(data.answers)) live.has(key) || delete data.answers[key];
        deliberate.push({ id, part: at });
      }
      editing = null, pendingCheck = null, pendingGiftWho = null, receipts.clear(), ask();
    }
  }, "outline-btn");
  if (actions.append(next), !pressure && !notesOnly()) {
    const noteState = { ...data, answers: { ...data.answers }, issues: { ...data.issues }, confirmedChecks: { ...data.confirmedChecks } },
    withdrawal = was ? withdrawAnswer(current, noteState, was.id) : null;
    earlierRemoved = !!withdrawal?.earlierRemoved;
    const retainedCards = pausedCards.length ? [...withdrawal?.earlierCards || [], ...pausedCards] : [];
    try {
      snapshot = preserveAsNotes(current, noteState, issue, retainedCards);
    } catch {
    }
    maineChoice && snapshot && snapshot.record.push(["Find your Maine probate court", maineProbateCourts]);
    const all = questions(current, noteState.answers);
    if (was && snapshot) {
      const retained = Object.fromEntries(all.filter((q) => Object.hasOwn(noteState.answers, q.id)).map((q) => [q.id, noteState.
      answers[q.id]]));
      notesRemoveDetails = losesDetails(questions(current, data.answers), data.answers, retained, was.id);
    }
    const fallbackRows = () => all.filter((q) => Object.hasOwn(noteState.answers, q.id) && noteState.answers[q.id] !== skipped).
    map((q) => {
      const value = noteState.answers[q.id];
      return [reviewLabel(q), q.values?.includes(value) ? display(value === YES ? "Confirmed" : friendlyValue(value, current)) :
      formatValue(value)];
    }), status = el("p", void 0, "helper-status");
    status.setAttribute("role", "status");
    const download = button("Download my answers (PDF)", async () => {
      const details = readDetail();
      if (details === null) return;
      const epoch = generation;
      cancelAnswerPDF();
      const request = answerWork = new AbortController();
      download.disabled = !0, status.textContent = "Preparing your answers PDF\u2026";
      try {
        const { makeAnswerPDF, save } = await loadKitTools(request.signal);
        if (request.signal.aborted || epoch !== generation || !download.isConnected) return;
        const partial = { ...data };
        was && saveDetail(partial, details);
        const record = snapshot?.record || [["Question to discuss", issue], ...maineChoice ? [["Find your Maine probate \
court", maineProbateCourts]] : []], earlier = snapshot ? usingPageLanguage(() => planningEntries(snapshot.place, record)) :
        [], matters = usingPageLanguage(() => mattersForReview(current, noteState.answers, void 0, all, record, partial.
        reviewNotes, void 0, savedAnswerText(noteState, "extraRequest")));
        !was && details && matters.push(["For local advice", details, !0]);
        const filename = usingPageLanguage(() => display("WillForFree-my-answers.pdf")), pdf = await makeAnswerPDF(current,
        snapshot ? [] : fallbackRows(), { partial: !0, earlier, matters }, request.signal);
        if (request.signal.aborted || epoch !== generation || !download.isConnected) return;
        save(new Blob([pdf], { type: "application/pdf" }), filename), status.textContent = "Your answers PDF is download\
ing.";
      } catch {
        !request.signal.aborted && download.isConnected && (status.textContent = "Your PDF couldn\u2019t be created. Please t\
ry again.");
      } finally {
        answerWork === request && (answerWork = void 0), download.disabled = !1;
      }
    }, "outline-btn");
    if (actions.append(download, el("small", "Keep these answers to discuss with someone. They are not a will."), status),
    snapshot && (Object.keys(noteState.answers).length || pausedCards.length > 1)) {
      const other = el("details", void 0, "other-options");
      other.append(el("summary", businessCheck ? "Prefer to make notes for an adviser?" : "Want to make notes for an adv\
iser?"), el("p", "Add the questions or wishes you\u2019d like to discuss, then download them as a PDF.")), other.append(
      button("Make a notes kit", () => {
        const details = readDetail();
        details !== null && openNotes(details);
      }, "outline-btn")), actions.append(other);
    }
  }
  if (returnable || actions.append(button("Go to the start", confirmReset, "text-btn")), review.append(actions), !pressure &&
  returnable && ["businessOwnership", "businessTransfer", "businessWishes"].includes(was?.id) && review.append(link("Rea\
d the guide for business owners", "/why-do-i-need-a-will/#business", "help-link")), returnable && card?.tip && card.tip !==
  reason) {
    const more = el("details", void 0, "other-options");
    more.append(el("summary", "Why this matters"), el("p", card.tip)), review.append(more);
  }
  const sources = sourceLinks(maineChoice);
  if (sources.length) {
    const section = el("div", void 0, "helper-source");
    section.append(el("p", "Where to check the rules"), ...sources), current.country === "CA" && ["localLaw", "canadaEst\
ates"].includes(was?.id) && section.append(link("Estate services for First Nations", "https://www.sac-isc.gc.ca/eng/1100\
100032357/1581866877231", "help-link with-arrow")), review.append(section);
  }
  historyAt(review, !!feed.lastElementChild?.classList.contains("user")), stageTitle(current.label), paintStage(), startOf(
  review);
}
function courtCopy() {
  if (current?.route !== "official") return null;
  const language = documentLanguage(), place = { ...current, documentLanguage: language }, finish2 = courtFormLines(place),
  text = { edition: helpFor("edition", place), finishHelp: shortHelp(translatedList(finish2, " ")) }, lines = { finish: finish2 };
  return place.key === "US-TX" && (lines.guardian = texasGuardianGuidance(language), text.guardianHelp = helpFor("guardi\
an", place, { descendants: "I have children or grandchildren" }), text.guardianCheck = shortHelp(translatedList(lines.guardian,
  " ")), text.alternates = texasAlternates(language).prompt, text.alternateIntro = sentence("You\u2019re in the right place. \
{0}", wording(text.alternates)), text.alternateReminder = sentence("Here\u2019s the next thing I need from you: {0}", wording(
  text.alternates))), { lines, text };
}
function courtTextKey(value) {
  const copy = courtCopy();
  return copy && Object.keys(copy.text).find((key) => copy.text[key] === value);
}
function assistantText(value) {
  const key = courtTextKey(value);
  if (!key) return document.createTextNode(value);
  const node = el("span", value);
  return node.dataset.courtText = key, node;
}
function refreshCourtCopy() {
  const copy = courtCopy();
  if (copy) {
    for (const list of panel.querySelectorAll("[data-court-lines]")) {
      const lines = copy.lines[list.dataset.courtLines];
      lines && list.replaceChildren(...lines.map((line) => el("li", line)));
    }
    for (const node of panel.querySelectorAll("[data-court-text]")) {
      const value = copy.text[node.dataset.courtText];
      value && (node.textContent = value);
    }
    stage !== "chat" || !active || !lastQuestion?.querySelector("[data-court-lines],[data-court-text=alternates]") || (active.
    id === "txAlternates" && (active = texasAlternates(documentLanguage())), cards = copyFor(active, questions(current, data.
    answers)), shown = cards[part], visibleCheckTitle = shown.title, visibleCheckLines = shown.lines);
  }
}
document.addEventListener("wff:language", () => {
  if (current && (displayDocumentUse(), refreshCourtCopy()), stage === "review") {
    const saved = review.querySelector(".recorded-wishes");
    saved && paintEarlierChoices(saved), showReviewWarning(review, ["planning", "appointment"].includes(outputProfile().
    use));
  }
  if (stage === "finished") {
    const result = done.querySelector(".download-card");
    result && showReviewWarning(result, ["planning", "appointment"].includes(outputProfile().use)), setDownloadTermsLink(),
    acceptTerms.checked = !1, updateDownloadConsent();
  }
  stage === "chat" && active?.id === "extraRequest" && pendingGiftRequest?.shown === reply.value && (pendingGiftRequest.
  shown = display(restoreWording(pendingGiftRequest.format)), reply.value = pendingGiftRequest.shown);
});
function displayDocumentUse() {
  const notice = current.key === "US-TX" && current.use === "official" ? "This software is not a substitute for the advi\
ce of an attorney." : "", language = documentLanguage(), edition = editionNotice(stage === "route" && current.key === "U\
S-ME" ? { ...current, route: "statutory" } : current, language), output = stage === "review" || stage === "finished" ? outputProfile() :
  null, guardianNote = output?.key === "US-TX" && output.route === "official" && data.answers.descendants === "I have ch\
ildren or grandchildren" ? texasGuardianGuidance(language)[1] : "";
  $("edition-note").textContent = guardianNote ? translatedList([edition, guardianNote], " ") : edition, $("edition-note").
  hidden = !edition, $("method-note").textContent = notice, $("document-notice").hidden = !notice, $("notice-full").textContent =
  notice, $("notice-trigger").textContent = "Not a substitute for an attorney";
}
$("notice-trigger").addEventListener("click", () => $("notice-dialog").showModal());
$("notice-close").addEventListener("click", () => $("notice-dialog").close());
function prepared(subject, maineChoice = !1) {
  const { execution, household, descendants } = data.answers;
  return helpFor(subject, outputProfile(), { execution, household, descendants, maineChoice, savesToAccount: !1 });
}
function guidanceLink(answer) {
  let url = guideResources(current, pageLanguage()).family || current.legalSource;
  return answer === guidance.danishWillChallenge && (url = "https://www.retsinformation.dk/eli/lta/2021/1347"), answer ===
  guidance.expenses && current.key === "CA-ON" && (url = "https://www.ontario.ca/laws/statute/90t23"), answer === guidance.
  tax && (url = { CA: "https://www.canada.ca/en/revenue-agency/services/tax/individuals/life-events/doing-taxes-someone-\
died.html", US: "https://www.irs.gov/individuals/deceased-person", GB: "https://www.gov.uk/probate-estate/settling-debts\
-and-taxes" }[current.country] || url), url ? link("Where to check the rules", url, "help-link") : null;
}
function dismissOnBackdrop(event) {
  const dialog = event.currentTarget;
  if (event.target !== dialog) return;
  const { left, right, top, bottom } = dialog.getBoundingClientRect();
  (event.clientX < left || event.clientX > right || event.clientY < top || event.clientY > bottom) && dialog.close();
}
helpTopicDialog.addEventListener("click", dismissOnBackdrop);
function openHelpTopic(trigger, subject, label, maineChoice) {
  const answer = prepared(subject, maineChoice);
  $("help-topic-title").textContent = label, $("help-topic-answer").textContent = answer;
  const source = guidanceLink(answer);
  source?.classList.add("with-arrow"), $("help-topic-source").replaceChildren(...source ? [source] : []), trigger.focus(
  { preventScroll: !0 }), helpTopicDialog.showModal(), $("help-topic-copy").scrollTop = 0;
}
function browseHelp(section, maineChoice = !1) {
  const menu = el("details", void 0, "help-topics"), summary = el("summary", "Help topics"), list = el("div", void 0, "h\
elp-topic-list");
  stage === "chat" && canSkipQuestion(active, shown) && list.append(skipFieldButton);
  for (const [subject, label] of helpMenu) {
    const topic = button(label, () => usingPageLanguage(() => openHelpTopic(topic, subject, label, maineChoice)), "text-\
btn");
    topic.setAttribute("aria-haspopup", "dialog"), topic.setAttribute("aria-controls", helpTopicDialog.id), list.append(
    topic);
  }
  menu.append(summary, list);
  const source = guidanceLink();
  return source && menu.append(source), section.append(menu), menu;
}
$("browse-help").addEventListener("click", () => {
  if (stage !== "chat" || busy) return;
  let menu = feed.querySelector(".msg:last-child .help-topics");
  menu || (menu = browseHelp(message("assistant", help.general).querySelector(".bubble"))), menu.open = !0, menu.querySelector(
  "summary").focus();
});
function showExplanation(answer, maineChoice = !1) {
  const bubble = message("assistant", answer).querySelector(".bubble");
  if (current.country === "US" && (answer === guidance.lifetime || answer === guidance.international) && bubble.append(el(
  "p", trustAdvice), link(trustLabel, livingTrustUrl, "help-link")), answer === guidance.unknown) browseHelp(bubble, maineChoice);
  else if ([guidance.expenses, guidance.tax, guidance.debt, guidance.probate, guidance.familyRights, guidance.international,
  guidance.capacity, guidance.danishWillChallenge].includes(answer)) {
    const resource = guidanceLink(answer);
    resource && bubble.append(resource);
  }
}
const topicPicks = /* @__PURE__ */ new Map(), requestTopic = createTopicRequest();
async function explain(value, area = "opening", tags = topicsFor(value), maineChoice = !1) {
  const epoch = generation, subject = directSubject(value, current), permission = chatAI.signal, canRequest = () => !permission.
  aborted && generation === epoch;
  if (subject) return prepared(subject, maineChoice);
  if (!tags.length) return guidance.unknown;
  const general = isGeneralTopicRequest(value);
  if (tags.length > 1 && !isTopicChoice(value)) return guidance.unknown;
  if (tags.length === 1 && !general && !["process", "province"].includes(tags[0])) return guidance.unknown;
  let topic = chooseLocalTopic(tags, area);
  const cacheKey = area + "|" + [...tags].sort().join("|");
  if (canRequest() && topicPicks.has(cacheKey)) topic = topicPicks.get(cacheKey);
  else if (value.length <= QUESTION_LIMIT && Date.now() >= remoteRetryAt && tags.length > 1 && canRequest() && await topicHelpEnabled() &&
  canRequest())
    try {
      const response = await requestTopic(tags, area, canRequest, permission);
      if (canRequest() && (response.status === 429 || response.status === 503)) {
        const seconds = Number(response.headers.get("Retry-After")) || 60;
        remoteRetryAt = Date.now() + Math.min(3600, Math.max(1, seconds)) * 1e3;
      }
      if (response.ok && (response.headers.get("content-type") || "").includes("application/json")) {
        const result = await response.json();
        canRequest() && tags.includes(result.topic) && (topic = result.topic, topicPicks.set(cacheKey, topic));
      }
    } catch {
    }
  return generation !== epoch || !current ? guidance.unknown : topic === "children" ? prepared("guardian", maineChoice) :
  ["signing", "price", "process", "privacy"].includes(topic) ? prepared(topic === "price" ? "cost" : topic, maineChoice) :
  help[topic] || guidance.unknown;
}
function copyFor(q, all) {
  const legacy = all.slice(0, all.findIndex((k) => k.id === "legacyConsent")).filter((k) => k.values?.[0] === YES);
  return interviewCards(q, current, data.answers, legacy);
}
function ask(id = null, at = 0) {
  return cancelAnswerPDF(), (!data.answers.adviceFor || data.answers.adviceFor === skipped) && delete data.adviceForFormat,
  (!data.answers.extraRequest || data.answers.extraRequest === skipped) && delete data.extraRequestFormat, usingPageLanguage(
  () => showQuestion(id, at));
}
function showQuestion(id, at) {
  const focused = document.activeElement, focusQuestion = focused === document.body || choices.contains(focused) || review.
  contains(focused) || done.contains(focused) || $("welcome").contains(focused) || focused === $("undo"), all = questions(
  current, data.answers);
  for (const key of Object.keys(data.clarifications || {}))
    (!Object.hasOwn(data.answers, key) || data.answers[key] === skipped) && delete data.clarifications[key];
  for (const key of Object.keys(data.answers)) if (/^org(?:Total|Terms|Request)\d+$/.test(key)) {
    const q = all.find((q2) => q2.id === key);
    (!q || /^orgTotal/.test(key) && data.answers[key] !== skipped && !q.values.includes(data.answers[key])) && delete data.
    answers[key];
  }
  for (const [key, issue] of Object.entries(data.issues || {})) {
    if (key === "opening") continue;
    const q = all.find((q2) => q2.id === key);
    if (issue[2]) {
      const card = q && copyFor(q, all)[issue[0]], title = card ? reviewQuestionTitle(q, card, current, data.answers) : "\
Question to discuss";
      setReviewNote(data, key, issue[0], title, issue[2]), data.issues[key] = issue.slice(0, 2);
    }
    (data.answers[key] !== skipped || !q) && delete data.issues[key];
  }
  for (active = id ? all.find((q) => q.id === id) : all.find((q) => !Object.hasOwn(data.answers, q.id)); !id && active &&
  receipts.has(active.id) && active.values?.[0] === YES; ) {
    data.answers[active.id] = YES;
    const source = receipts.get(active.id);
    data.confirmedChecks?.[source] && (data.confirmedChecks[active.id] = source), receipts.delete(active.id), active = all.
    find((q) => !Object.hasOwn(data.answers, q.id));
  }
  if (active?.id !== "extraRequest" && (pendingGiftRequest = null), !active) {
    showReview();
    return;
  }
  const replacingWho = pendingGiftWho && active.id === giftKey("extraRecipient", pendingGiftWho.n);
  replacingWho && (active = { ...active, kind: pendingGiftWho.who === "A charity" ? "charity" : "name" }), cards = copyFor(
  active, all), part = Math.min(at, cards.length - 1), shown = cards[part], stage = "chat", review.hidden = !0, done.hidden =
  !0, formVisible(!0);
  const hasNote = data.reviewNotes?.some((n) => n.id === active.id && n.part === part), noteButton = $("question-note");
  noteButton.title = hasNote ? "Edit note" : noteAction, noteButton.querySelector(".tool-long").textContent = noteButton.
  title, noteButton.querySelector(".tool-short").textContent = hasNote ? "Edit note" : "Leave a note", panel.dataset.question =
  active.id, panel.dataset.part = String(part), panel.dataset.parts = String(cards.length), stageTitle(notesOnly() || needsAdvice(
  data.answers) ? sentence("Your notes \xB7 {0}", wording(current.name)) : ""), $("undo").disabled = !Object.keys(data.answers).
  length && !part || !!editing, paintStage(all, active.id);
  const row = message("assistant", shown.title), bubble = row.querySelector(".bubble");
  lastQuestion = row;
  const lines = [...shown.lines];
  earlyGift && active.id === "extra" && (lines.unshift("You mentioned a gift earlier. You can add it here now."), earlyGift =
  !1), replacingWho && lines.push("Your original recipient stays in place until you confirm the new name.");
  const vehicleItem = active.giftField === "extraItem" && giftCue?.start === active.giftStart && giftCue?.type === "vehi\
cle";
  if (vehicleItem && (bubble.lastChild.textContent = "Which car would you like to leave?"), visibleCheckTitle = bubble.childNodes[1].
  textContent, visibleCheckLines = lines, active.giftField === "extraFit") {
    const describedItem = data.answers[giftKey("extraItem", active.giftNumber)];
    describedItem && bubble.append(verbatim("p", describedItem));
  }
  if (lines.length) {
    const list = el("ul", void 0, "prompt-detail"), copy = courtCopy(), key = copy && Object.keys(copy.lines).find((key2) => copy.
    lines[key2].length === lines.length && lines.every((line, i) => line === copy.lines[key2][i]));
    key && (list.dataset.courtLines = key);
    for (const line of lines) list.append(el("li", line));
    bubble.append(list);
  }
  active.id === "funeral" && funeralSource(current) && bubble.append(link(funeralLabel, funeralSource(current), "help-li\
nk")), $("reply-hint").textContent = requiresChoice(active, shown) ? "Use the buttons to answer. You can still type a qu\
estion." : shown.options.length ? "Answer below or type your own" : "", reply.placeholder = active.kind === "names" ? "F\
ull names, separated by commas\u2026" : active.giftField === "extraItem" ? vehicleItem ? "e.g. My blue 2018 Honda Civic" :
  "e.g. My gold ring engraved June 1984" : active.kind === "amount" ? "e.g. 500" : active.kind === "notes" ? "Write your\
 message\u2026" : active.kind === "name" ? "Full name\u2026" : "Type your answer\u2026", reply.name = freshChatName(), reply.
  value = "", reply.maxLength = replyLimit(active), replyLength.reset(), choices.replaceChildren(
    ...shown.options.map((o) => {
      const b = button(o.label, () => submit(o.value, { source: "choice", label: o.label }));
      return b.dataset.value = o.value, b;
    }),
    ...replacingWho ? [button("Keep the original recipient", () => {
      pendingGiftWho = null, editing = null, ask();
    })] : [],
    ...!editing && active.giftStart && (["item", "charity", "amount"].includes(active.kind) || active.giftField === "ext\
raRecipient") ? [button("Change gift choice", () => rewindAnswer(active.giftStart))] : []
  ), focusQuestion && !reading && (row.tabIndex = -1, row.focus({ preventScroll: !0 })), showCurrentChoices(row);
}
function shortIntro(p) {
  return p.route === "deposit" || p.key === "EE" || p.route === "handwriting" && p.key === "CA-NU" ? planDescription(p) :
  p.route === "handwriting" ? "I\u2019ll help you choose the wording. At the end, you\u2019ll copy the will by hand and follow the\
 signing instructions." : notesOnly() ? "I can help you write down what matters to you for a local appointment." : "I\u2019ll\
 help you make your will, one question at a time.";
}
async function missingForm(p, epoch) {
  if (await hasPublisherForm(p)) return !1;
  if (generation !== epoch) return !0;
  setThread(), formVisible(!1), stage = "route", paintStage(), review.hidden = !1, review.className = "helper-card";
  const california = p.key === "US-CA", problem = california ? unavailableKitFile : "The publisher\u2019s form is unavailable\
 here.";
  if (review.replaceChildren(el("h2", problem)), !california) {
    const publisher = p.key === "US-TX" ? "https://www.txcourts.gov/rules-forms/forms/" : maineOriginal;
    review.append(el("p", "You can get the original form directly from its publisher."), link("Open the official form", publisher,
    "help-link with-arrow"));
  }
  return review.append(button(goOn, () => startNotes(data.place, { version: 2, purpose: "planning", place: data.place, answers: {},
  issues: { opening: [0, problem] } }, !0), "primary-btn"), button("Back to start", () => reset(), "outline-btn")), browseHelp(
  review), historyAt(review, !0), stageTitle(p.label), startOf(review), !0;
}
function start(raw = "", source = "typed") {
  if (source === "typed" && !openingLength.fits(QUESTION_LIMIT)) return;
  const opening = raw.trim(), intent = ++openingRequest;
  geo.ensure(async (place) => {
    if (intent !== openingRequest) return;
    reset(), data.place = place;
    const epoch = generation, jurisdiction = await placeForSession(place);
    if (epoch !== generation) return;
    if (trafficEvent("interview_start"), current = jurisdiction, setThread(), stage = "chat", paintStage(), $("thread-pl\
ace").textContent = current.label, current.use === "planning" && (data.purpose = "planning"), displayDocumentUse(), opening &&
    source === "typed" && echo(opening), disclosesPressure(opening)) {
      showHelpRoute(pressurePause, { pressure: !0 });
      return;
    }
    if (!sensitive(opening) && !notesOnly() && representsSomeoneElse(opening)) {
      showHelpRoute(ownChoicesHelp);
      return;
    }
    sensitive(opening) && message("assistant", "I hid that message. Please leave out passwords, account numbers and cont\
act details.");
    const typedHelp = source === "typed" && !sensitive(opening) && opening && (isQuestion(opening) || directSubject(opening)),
    specialIntro = current.route === "deposit" || current.route === "handwriting" || current.key === "EE";
    if (specialIntro && message("assistant", shortIntro(current)), typedHelp) {
      setBusy(!0);
      const answer = await explain(opening, "opening", topicsFor(opening), current.key === "US-ME");
      if (epoch !== generation) return;
      setBusy(!1), showExplanation(answer, current.key === "US-ME");
    }
    if (!(current.route === "official" && (await missingForm(current, epoch) || generation !== epoch))) {
      if (current.route === "fixed") {
        message("assistant", blankAdvice), ask();
        return;
      }
      if (current.key === "US-ME") {
        stage = "route", displayDocumentUse(), formVisible(!1), paintStage(), review.hidden = !1, review.className = "he\
lper-card", review.replaceChildren(el("h2", "Choose your Maine will"), el("p", "The official form includes options for a\
 spouse, children and a guardian. The chat option leaves what\u2019s left to one adult, with a backup."), el("p", maineAuthoredFit),
        el("p", maineSpouseAmount));
        const actions = el("div", void 0, "helper-actions");
        actions.append(button("Use the Maine statutory will", async () => {
          const token = generation, next = await placeForSession(place, "statutory");
          token !== generation || await missingForm(next, token) || token !== generation || (data.purpose = "statutory",
          current = next, message("assistant", blankAdvice), ask());
        }, "primary-btn"), button("Make a simple will in chat", () => {
          message("assistant", shortIntro(current)), ask(), displayDocumentUse();
        }, "outline-btn")), review.append(actions), browseHelp(review, !0), historyAt(review, !0), stageTitle(current.label),
        startOf(review);
        return;
      }
      !typedHelp && !sensitive(opening) && /\b(?:kids|children)\b/i.test(opening) ? message("assistant", prepared("guard\
ian")) : !typedHelp && !specialIntro && opening && !sensitive(opening) && giftIntents(opening).length ? (earlyGift = !0,
      message("assistant", "We\u2019ll come back to gifts. First, a few questions to see which will fits.")) : !specialIntro &&
      !(opening && source === "typed") && message("assistant", shortIntro(current)), ask();
    }
  });
}
function answersBefore(id) {
  const keys = questions(current, data.answers).map((q) => q.id), index = keys.indexOf(id), next = {};
  for (const k of keys.slice(0, index))
    Object.hasOwn(data.answers, k) && (next[k] = data.answers[k]);
  return next;
}
function priorTo(id) {
  return receipts.clear(), giftCue = null, answersBefore(id);
}
function revisitEligibility(concern) {
  if (!questions(current, data.answers).some((q) => q.id === "eligible")) {
    showHelpRoute(ownChoicesHelp, { returnable: !0 });
    return;
  }
  reopenEligibility(current, data, active.id), editing = null, pendingCheck = null, receipts.clear(), ask("eligible");
  const reason = concern === "age" ? translatedList([cards[1].title, cards[1].tip], " ") : concern === "ability" ? "Can \
you read, understand and sign the will yourself?" : ownChoicesHelp;
  showHelpRoute(reason, { returnable: !0 });
}
async function submit(raw, { source = "typed", label = "" } = {}) {
  if (stage !== "chat" || busy || !active) return;
  const v = raw.trim();
  if (!v || source === "typed" && !replyLength.fits(replyLimit(active))) return;
  if (reply.value = "", replyLength.reset(), source === "typed" && echo(v), usingPageLanguage(() => disclosesPressure(v))) {
    showHelpRoute(pressurePause, { pressure: !0 });
    return;
  }
  if (source === "typed" && !notesOnly() && (active.id === "eligible" || active.id === "maker" || ["name", "names", "tow\
n"].includes(active.kind))) {
    const concern = usingPageLanguage(() => makerConcern(v, active.id === "maker" || active.id === "eligible"));
    if (concern) {
      usingPageLanguage(() => revisitEligibility(concern));
      return;
    }
  }
  if (sensitive(v)) {
    const amountHint = active.kind === "amount" && amountRangeHint(v);
    message("assistant", amountHint || "I hid that message. Leave out passwords, account numbers and contact details, th\
en try again."), focusInput();
    return;
  }
  for (const b of choices.querySelectorAll("[data-note-choice]")) b.remove();
  let turn = source === "typed" ? usingPageLanguage(() => manageTurn(v, active, shown, current)) : { type: "answer", value: v,
  label };
  if (turn.type === "reviewNote") {
    openReviewNote();
    return;
  }
  if (turn.type === "skip" || turn.value === deferred && active.values?.includes(deferred)) {
    showHelpRoute(skipEffect, { returnable: !0, choice: deferred });
    return;
  }
  if (turn.type === "noteOrHelp") {
    const expected = active, epoch = generation, row = message("assistant", "Would you like those exact words in your no\
tes, or were you asking me? Nothing has been added yet."), saveNote2 = button("Save this wording as my note", () => {
      epoch === generation && active === expected && stage === "chat" && submit(v, { source: "literal" });
    }), answerMe = button("Help me with this", async () => {
      if (epoch !== generation || active !== expected || stage !== "chat" || busy) return;
      for (const b of choices.querySelectorAll("[data-note-choice]")) b.remove();
      if (v.length > QUESTION_LIMIT) {
        reply.value = v, message("assistant", sentence("For a help question, please shorten this to {0} characters. Your\
 wording is still in the box.", QUESTION_LIMIT)), focusInput();
        return;
      }
      const secondary = manageTurn(v, { ...active, kind: "noteName" }, shown, current);
      if (secondary.type === "guide" || secondary.type === "clarify")
        message("assistant", shortHelp(secondary.text || currentHelp(active, shown)));
      else {
        setBusy(!0);
        const answer = await explain(v, turn.context, turn.topics);
        if (epoch !== generation) return;
        setBusy(!1), showExplanation(answer);
      }
      message("assistant", "I haven\u2019t saved that question as a note. Type what you\u2019d like to keep."), focusInput();
    });
    for (const b of [saveNote2, answerMe]) b.dataset.noteChoice = "";
    choices.prepend(saveNote2, answerMe), showCurrentChoices(row), focusInput();
    return;
  }
  if (turn.type === "reset") {
    confirmReset();
    return;
  }
  if (turn.type === "back") {
    $("undo").disabled ? message("assistant", sentence("This is the first question, or you\u2019re editing an answer. You can\
 answer it here or choose \u201C{0}\u201D.", wording("Start over"))) : $("undo").click();
    return;
  }
  if (turn.type === "help") {
    if (v.length > QUESTION_LIMIT) {
      reply.value = v, replyLength.fits(QUESTION_LIMIT), focusInput();
      return;
    }
    const epoch = generation;
    setBusy(!0);
    const answer = await explain(v, turn.context, turn.topics);
    if (epoch !== generation) return;
    setBusy(!1), showExplanation(answer), focusInput();
    return;
  }
  if (["later", "guide", "clarify"].includes(turn.type)) {
    if (turn.clarifiesName)
      for (const old of choices.querySelectorAll("[data-advice],[data-review-answer]")) old.remove();
    turn.type === "later" && (earlyGift = !0), message("assistant", shortHelp(turn.text || currentHelp(active, shown))),
    turn.type === "later" && message("assistant", shown.title), focusInput();
    return;
  }
  if (shown.yesPass !== void 0 && source === "typed" && turn.type !== "answer") {
    message("assistant", responseHint(active, shown)), focusInput();
    return;
  }
  const choice = turn.value, typedChoice = source === "typed" && requiresChoice(active, shown);
  if (source === "choice" && stamp(label), shown.yesPass !== void 0 && choice === STOP) {
    const reason = active.id === "eligible" && shown.title === "Are you making this will for yourself?" || shown.topic ||
    ["businessTransfer", "businessWishes", "estateScope"].includes(active.id) ? shown.tip : active.id === "localLaw" ? sentence(
    "This will covers property that follows the usual rules in {0}. If other rules might apply, check them before using \
this form.", wording(current.name)) : "This will is for a simpler situation. Check the local guidance before using this \
will for the situation you described.";
    showHelpRoute(reason, { returnable: !0, choice: turn.label || label || v });
    return;
  }
  if (!typedChoice && active.id === "priorContinue" && choice === "Back to this question") {
    editing = "priorWill", ask("priorWill");
    return;
  }
  if (active.giftField === "extraFit" && choice === differentTerms && Object.hasOwn(data.answers, giftKey("extraItem", active.
  giftNumber))) {
    showHelpRoute(skipEffect, { returnable: !0, choice: turn.label || label || v });
    return;
  }
  const result = usingPageLanguage(() => readAnswer(active, choice, data.answers));
  if (typedChoice && !result.stop) {
    const row = message("assistant", "Use the buttons to answer. You can still type a question.");
    showCurrentChoices(row), focusInput();
    return;
  }
  const acceptedTerms = confirmedOrganizationGift(active.id, result.value, data.answers) || recordsPlanningChoice(active.
  id, result.value), confirmedChoice = result.value === YES && active.values?.includes(YES);
  if (confirmedChoice || active.giftField === "extraFit" && result.value === "Yes, that fits" || acceptedTerms) {
    const accepted = shown.options.find((o) => o.value === result.value);
    part === 0 && (pendingCheck = { id: active.id, cards: [] }), accepted && pendingCheck?.id === active.id && pendingCheck.
    cards.length >= part && pendingCheck.cards.splice(part, 1 / 0, usingPageLanguage(() => recordedCard(visibleCheckTitle,
    accepted.label, visibleCheckLines)));
  }
  if (result.value && part + 1 < cards.length && (confirmedChoice || result.value === "Yes, that fits" && active.values?.
  includes(result.value))) {
    ask(active.id, part + 1);
    return;
  }
  if (result.value && turn.type === "gift" && (giftCue = { start: active.id, type: turn.cue }), result.cancelAdvice) {
    const epoch = generation;
    if (data.answers.extraRequest && (!await confirmAnswerRemoval() || epoch !== generation || stage !== "chat")) return;
    delete data.answers.adviceOverride, delete data.answers.adviceFor, delete data.answers.extraRequest, editing = null,
    ask();
    return;
  }
  if (result.reviseGift && active.giftNumber) {
    const amount = giftKey("extraAmount", active.giftNumber), previous = data.answers[amount];
    editing = amount, ask(amount), reply.value = previous || "", focusInput();
    return;
  }
  if (result.stop) {
    if (result.eligibility && !notesOnly()) {
      usingPageLanguage(() => revisitEligibility(result.eligibility));
      return;
    }
    const reason = active.id === "mainePaperChoice" ? "These are notes for you to keep or take to an appointment. They w\
on\u2019t include a will to sign." : active.id === "businessOwnership" ? sentence("Check whether you own part of the bus\
iness or just work there. If you own a share, you can come back and choose \u201C{0}\u201D.", wording(shown.options.find(
    (option) => option.value === ownsBusiness).label)) : result.reason;
    showHelpRoute(reason || "This form doesn\u2019t have an option for that situation. You can check the local guidance and k\
eep your answers to use later.", { returnable: !0, choice: turn.label || label || v });
    return;
  }
  if (result.error) {
    const row = message("assistant", result.error === "Choose the answer that fits. You can also ask a question." ? responseHint(
    active, shown) : result.error);
    if (result.advice && ["extraItem", "extraRecipient"].includes(active.giftField)) {
      const source2 = active.giftStart, n = active.giftNumber, description = data.answers[giftKey("extraItem", n)], amount = data.
      answers[giftKey("extraAmount", n)];
      let request = result.advice, requestFormat;
      if (active.giftField === "extraRecipient") {
        const gift = description ? sentence(giftRequestPatterns.keepsake, description) : sentence(giftRequestPatterns.cash,
        amount, giftCurrency(current)), who = pendingGiftWho?.who || data.answers[giftKey("extraWho", n)], pattern = who ===
        "A charity" ? giftRequestPatterns.charity : who === "An adult" ? giftRequestPatterns.adult : giftRequestPatterns.
        recipient, source3 = sentence(pattern, wording(gift), result.advice);
        request = display(source3), requestFormat = captureWording(source3);
      }
      choices.querySelector("[data-advice]")?.remove();
      const carry = button("Save this request in my notes", () => {
        pendingGiftWho = null;
        const laterChoices = questions(current, data.answers).slice(questions(current, data.answers).findIndex((q) => q.
        id === active.id) + 1).some((q) => Object.hasOwn(data.answers, q.id));
        if (editing && Object.hasOwn(data.answers, active.id) || laterChoices) {
          const existing = giftList(data.answers).find((g) => g.n === n);
          data.answers.adviceOverride = keepForAdvice, setAdviceFor(existing ? recordedGiftReference(current, existing) :
          sentence(adviceForPatterns.incompleteGift, n));
        } else
          data.answers = priorTo(source2), data.answers[source2] = adviceOption;
        editing = null, ask("extraRequest"), pendingGiftRequest = requestFormat ? { format: requestFormat, shown: request } :
        null, reply.value = request, focusInput();
      });
      carry.dataset.advice = "", choices.prepend(carry), showCurrentChoices(row);
    }
    choices.querySelector("[data-review-answer]")?.remove();
    const other = button(goOn, () => showHelpRoute(result.error, { returnable: !0, choice: v }), "outline-btn");
    other.dataset.reviewAnswer = "", choices.append(other), showCurrentChoices(row), focusInput();
    return;
  }
  const id = active.id;
  if (result.clarification) {
    const expected = active, epoch = generation, confirmed = await confirmWording(result.clarification);
    if (generation !== epoch || active !== expected || stage !== "chat") return;
    if (!confirmed) {
      reply.value = v, replyLength.fits(replyLimit(active)), focusInput();
      return;
    }
  }
  if (editing && active.giftField === "extraWho" && result.value !== data.answers[id] && Object.hasOwn(data.answers, giftKey(
  "extraRecipient", active.giftNumber))) {
    pendingGiftWho = { n: active.giftNumber, who: result.value }, editing = giftKey("extraRecipient", active.giftNumber),
    ask(editing);
    return;
  }
  const replacement = pendingGiftWho && id === giftKey("extraRecipient", pendingGiftWho.n), previousAnswers = data.answers;
  replacement && (data.answers = { ...previousAnswers, [giftKey("extraWho", pendingGiftWho.n)]: pendingGiftWho.who });
  const stableGiftField = ["extraAmount", "extraItem", "extraRecipient", "extraWho"].includes(active.giftField), appendingGift = active.
  giftMenu && [doneGifts, noExtra].includes(data.answers[id]) && [item, cash].includes(result.value), preservingGift = editing &&
  result.value === adviceOption && active.giftMenu && Object.hasOwn(data.answers, id) && ![doneGifts, noExtra].includes(
  data.answers[id]), reopened = !Object.hasOwn(data.answers, id) && (id === "txAdditional" && Object.hasOwn(data.answers,
  "txOthers") || id === "funeral" && Object.hasOwn(data.answers, "funeralDetails"));
  if (reopened || editing && !stableGiftField && !appendingGift && !preservingGift && Object.hasOwn(data.answers, id) &&
  JSON.stringify(data.answers[id]) !== JSON.stringify(result.value)) {
    const fields = questions(current, data.answers);
    let retained = answersBefore(id);
    if (reopened || active.planStep || active.independentCheck) {
      const trial = { ...data.answers, [id]: result.value }, keep = new Set(questions(current, trial).map((q) => q.id));
      retained = Object.fromEntries(Object.entries(trial).filter(([key]) => keep.has(key))), /^org(?:Gift|Name|Item|Amount)\d+$/.
      test(id) && delete retained["orgRequest" + id.match(/\d+$/)[0]];
    }
    if (losesDetails(fields, data.answers, retained, id)) {
      const expected = active, epoch = generation, approved = await confirmAnswerRemoval();
      if (active !== expected || generation !== epoch || stage !== "chat") return;
      if (!approved) {
        editing = null, pendingCheck = null, ask();
        return;
      }
    }
    if (reopened) {
      const detail = id === "txAdditional" ? "txOthers" : "funeralDetails";
      Object.hasOwn(retained, detail) || withdrawAnswer(current, data, detail);
    }
  }
  if (preservingGift) {
    data.answers.adviceOverride = keepForAdvice, setAdviceFor(sentence(adviceForPatterns.earlierChoices, wording(active.
    label))), editing = null, ask("extraRequest");
    return;
  }
  if (editing && (replacement || JSON.stringify(data.answers[id]) !== JSON.stringify(result.value)))
    if (revisitChoices(current, data, id, data.answers[id], result.value, previousAnswers), ["extraAmount", "extraItem",
    "extraRecipient", "extraWho"].includes(active.giftField))
      active.giftField === "extraWho" && delete data.answers[giftKey("extraRecipient", active.giftNumber)], active.giftField ===
      "extraItem" && (withdrawAnswer(current, data, giftKey("extraFit", active.giftNumber)), giftCue = null);
    else if (active.planStep || active.independentCheck) {
      if (id === "priorWill" && delete data.answers.priorContinue, /^org(?:Gift|Name|Item|Amount)\d+$/.test(id)) {
        const n = Number(id.match(/\d+$/)[0]);
        withdrawAnswer(current, data, "orgTerms" + n), delete data.answers["orgRequest" + n];
      }
    } else if (appendingGift) {
      const keep = Object.fromEntries(questions(current, data.answers).filter((q) => q.planStep && Object.hasOwn(data.answers,
      q.id)).map((q) => [q.id, data.answers[q.id]]));
      data.answers = { ...priorTo(id), ...keep };
    } else data.answers = priorTo(id);
  if (editing && !stableGiftField && receipts.clear(), data.answers[id] = result.value, result.clarification ? (data.clarifications ||=
  {})[id] = result.clarification.proof : data.clarifications && delete data.clarifications[id], id === "adviceFor" && delete data.
  adviceForFormat, id === "extraRequest" && (pendingGiftRequest?.shown === v ? data.extraRequestFormat = pendingGiftRequest.
  format : delete data.extraRequestFormat, pendingGiftRequest = null), deliberate.push({ id, part }), pendingCheck?.id ===
  id && pendingCheck.cards.length === cards.length && (confirmedChoice || result.value === "Yes, that fits" || acceptedTerms) ?
  (data.confirmedChecks ||= {})[id] = pendingCheck.cards : data.confirmedChecks && delete data.confirmedChecks[id], pendingCheck =
  null, confirmedChoice) for (const key of coveredLater(id, current, data.answers)) receipts.set(key, id);
  if (pendingGiftWho = null, editing || reopened) {
    const sorted = {};
    for (const q of questions(current, data.answers)) Object.hasOwn(data.answers, q.id) && (sorted[q.id] = data.answers[q.
    id]);
    data.answers = sorted;
  }
  editing = null, ask();
}
function showReviewWarning(container, notes) {
  container.querySelector(".review-matters")?.remove();
  const matters = mattersForReview(current, data.answers, data.issues, questions(current, data.answers), data.record, data.
  reviewNotes, data.confirmedChecks, savedAnswerText(data, "extraRequest"));
  if (!matters.length) return;
  const box = el("section", void 0, "review-notice review-matters");
  box.append(el("strong", notes ? "What to discuss locally" : warning));
  const list = el("ul");
  for (const [label, value, raw, note, originalLabel] of matters) {
    const li = el("li");
    li.append(originalLabel ? verbatim("span", label) : el("span", label), document.createTextNode(" \xB7 "), raw ? verbatim(
    "span", value) : el("span", value)), note && container === review && li.append(document.createTextNode(" "), button(
    "Remove note", () => {
      setReviewNote(data, note.id, note.part, note.question, ""), showReview();
    }, "text-btn")), list.append(li);
  }
  box.append(list), container.querySelector(".review-heading, h2").after(box);
}
function paintEarlierChoices(saved) {
  const rows = planningEntries(data.place, data.record), list = el("dl");
  for (const [label, value, preset, originalLabel] of rows)
    list.append(
      originalLabel ? verbatim("dt", label) : el("dt", label),
      preset ? el("dd", value) : verbatim("dd", value)
    );
  saved.replaceChildren(el("summary", sentence("Read my earlier choices ({0})", rows.length)), list);
}
function showReview() {
  return usingPageLanguage(renderReview);
}
function renderReview() {
  stage = "review", displayDocumentUse(), formVisible(!1), done.hidden = !0, review.hidden = !1;
  const output = outputProfile(), advice = needsAdvice(data.answers), notes = ["planning", "appointment"].includes(output.
  use), blankForm = ["fixed", "statutory"].includes(output.route), continueLabel = notes ? "Looks right - download my no\
tes" : "Looks right - download my will", header = el("div", void 0, "review-heading");
  header.append(
    el("h2", notes || blankForm ? "Check your notes" : "Check your will"),
    button(continueLabel, finish, "primary-btn review-continue")
  ), paintStage(), review.className = "summary", stageTitle(sentence("Review \xB7 {0}", wording(current.name))), review.
  replaceChildren(
    header,
    el(
      "p",
      blankForm ? blankAdvice : "Check the names, who gets what, and anything you\u2019d like to change before you download."
    )
  ), showReviewWarning(review, notes);
  let earlierChoices;
  data.record?.length && current.use === "planning" && (profile(data.place).route === "fixed" && review.append(el("p", "\
Your earlier information is available as private notes. To get this state\u2019s blank will, start a new kit. Your earlier an\
swers will not fill the form.", "review-notice")), earlierChoices = el("details", void 0, "recorded-wishes"), paintEarlierChoices(
  earlierChoices), review.append(earlierChoices)), advice && review.append(el("p", data.answers.adviceOverride ? "Your e\
arlier gift list is shown for reference. Your requested change is recorded separately for local advice; there is no will\
 to sign." : "Your request needs local advice. This kit keeps your choices and the request together. It does not contain\
 a will to sign.", "review-notice")), (notesEntries(data.answers).length || careEntries(data.answers).length) && review.
  append(el("p", "Your personal notes will be in their own file. They do not change who inherits.", "review-notice")), output.
  use !== "planning" && output.use !== "appointment" && data.answers.businessOwnership === ownsBusiness && review.append(
  el("p", "Whatever your estate gets from the business follows the same choices as the rest of your estate. Your kit inc\
ludes a separate business checklist.", "review-notice"));
  const all = questions(current, data.answers), gifts = giftList(data.answers);
  if (gifts.length) {
    const block = el("section", void 0, "gift-summary");
    block.setAttribute("aria-label", "Your separate gifts"), block.append(el("h3", sentence("Your gifts ({0})", gifts.length)));
    const giftRows = el("ol");
    for (const g of gifts) {
      const li = el("li");
      li.append(verbatim("strong", giftText(current, g)), verbatim("span", " \u2192 " + g.recipient)), giftRows.append(li);
    }
    block.append(giftRows), review.append(block);
  }
  const giftActions = el("div", void 0, "review-gift-actions"), lastMenu = all.findLast((q) => q.giftMenu && [doneGifts,
  noExtra].includes(data.answers[q.id]) && (q.values.includes(item) || q.values.includes(cash)));
  !advice && lastMenu && giftActions.append(button(gifts.length ? "Add another gift" : "Add a gift", () => {
    editing = lastMenu.id, ask(lastMenu.id);
  }, "outline-btn"));
  const nextOrganization = all.find((q) => /^orgGift\d+$/.test(q.id) && data.answers[q.id] === "I\u2019m done");
  nextOrganization && giftActions.append(button("Add a gift to an organization", () => {
    editing = nextOrganization.id, ask(editing);
  }, "outline-btn")), giftActions.children.length && review.append(giftActions);
  const dl = el("dl"), checks = el("details", void 0, "review-checks"), checkList = el("dl");
  checks.append(el("summary", notes || blankForm ? "Your interview answers" : "Review the checks for this will"), checkList);
  for (const q of all) {
    if (!Object.hasOwn(data.answers, q.id) || q.giftMenu && [item, cash].includes(data.answers[q.id]) || ["extraFit", "e\
xtraTotal"].includes(q.giftField)) continue;
    const row = el("div", void 0, "summ-row"), b = button(
      "Edit",
      () => {
        editing = q.id, ask(q.id);
      },
      "text-btn"
    );
    b.setAttribute("aria-label", sentence("Edit {0}", wording(q.label)));
    const label = gifts.length && ["caExtras", "txSpecific"].includes(q.id) ? "Other gifts on the form" : reviewLabel(q),
    value = data.answers[q.id], savedFormat = savedAdviceFormat(data, q.id), authored = q.values?.includes(value) || q.id ===
    "wishes" && usesEarlierChoicesNotice(data);
    let answer;
    if (value === skipped ? answer = el("dd", "For professional review") : savedFormat ? answer = el("dd", restoreWording(
    savedFormat)) : authored ? answer = el("dd", value === YES ? "Confirmed" : friendlyValue(value, current)) : answer =
    verbatim("dd", formatValue(value)), row.append(el("dt", label), answer, b), current.key === "US-TX" && q.id === "mar\
riage" && value !== skipped && row.append(el("dd", texasInformalMarriage, "review-guidance")), authored && value === YES) {
      const description = el("ul", void 0, "review-conditions");
      for (const c of copyFor(q, all)) {
        const accepted = c.options.find((o) => o.value === YES)?.label || "Confirmed", li = el("li", translatedList([c.title,
        accepted, ...c.lines], " \xB7 "));
        description.append(li);
      }
      row.querySelector("dd").append(description), checkList.append(row);
    } else dl.append(row);
  }
  review.append(dl), earlierChoices && usesEarlierChoicesNotice(data) && review.append(earlierChoices);
  const footer = el("div", void 0, "review-footer");
  if (footer.append(button(continueLabel, finish, "primary-btn review-continue")), checkList.children.length && footer.append(
  checks), ["paper", "handwriting", "deposit"].includes(output.route)) {
    const details = el("details", void 0, "will-preview");
    details.append(el("summary", "Read the wording of my will"));
    for (const [heading, body] of sections(output, data.answers))
      details.append(el("h3", heading), el("p", body));
    footer.append(details);
  }
  browseHelp(footer), historyAt(footer), review.append(footer), startOf(review);
}
function setDownloadTermsLink() {
  downloadTerms.querySelector("a").hash = "responsibility/" + current.key + "/" + pageLanguage(), downloadTerms.querySelector(
  "#download-terms-french").hidden = current.key !== "CA-QC" || pageLanguage() === "fr";
}
function finalBusy() {
  return pending || guestSaving || !1;
}
function syncDownloadButtons() {
  const locked = finalBusy();
  downloadTrigger && (downloadTrigger.disabled = locked), saveZip.disabled = locked;
  for (const action of done.querySelectorAll("[data-change-answers], [data-account-save], .client-kit-save button"))
    action.disabled = locked;
}
function updateDownloadConsent() {
  acceptTerms.checked || (cancelDownload(), $("kit-status").textContent = "", $("zip-status").textContent = ""), syncDownloadButtons();
}
acceptTerms.addEventListener("change", updateDownloadConsent);
function hasDownloadConsent() {
  return acceptTerms.checked ? !0 : (downloadConsentDialog.open || downloadConsentDialog.showModal(), !1);
}
downloadConsentDialog.addEventListener("close", () => {
  stage === "finished" && acceptTerms.focus();
});
async function startDownload(allowOffer) {
  return finalBusy() || stage !== "finished" || sponsorDialog.open || !hasDownloadConsent() ? void 0 : generateZip($("ki\
t-status"), null);
}
$("dismiss-sponsor").addEventListener("click", () => sponsorDialog.close());
sponsorDialog.addEventListener("click", dismissOnBackdrop);
sponsorDialog.addEventListener("close", () => {
  cancelDownload(), syncDownloadButtons(), downloadTrigger?.isConnected && stage === "finished" && (downloadTrigger.parentElement.
  before(downloadTerms), (acceptTerms.checked ? downloadTrigger : acceptTerms).focus({ preventScroll: !0 }));
});
saveZip.addEventListener("click", () => {
  sponsorDialog.open && offerReceipt && generateZip($("zip-status"), offerReceipt);
});
async function generateZip(status, receipt) {
  if (finalBusy() || stage !== "finished" || receipt && !sponsorDialog.open || !hasDownloadConsent()) return;
  pending = !0;
  const attempt = ++downloadAttempt, work = downloadWork = new AbortController();
  syncDownloadButtons(), status.className = "", status.textContent = "Preparing your files\u2026";
  const valid = () => attempt === downloadAttempt && acceptTerms.checked && stage === "finished" && (!receipt || sponsorDialog.
  open);
  try {
    const { createKit, save } = await loadKitTools(work.signal);
    if (!valid()) return;
    const sponsored = receipt && receipt.until > Date.now() ? receipt : null, language = documentLanguage(), state = structuredClone(
    data);
    let kit = await createKit(state, sponsored?.offer, language, work.signal), attributed = sponsored;
    if (sponsored && sponsored.until <= Date.now() && valid() && (attributed = null, kit = await createKit(state, void 0,
    language, work.signal)), !valid()) return;
    save(kit.blob, kit.filename), trafficEvent("kit_download_start"), acceptTerms.checked = !1;
    const notice = sentence("Download started. Open {0} inside your ZIP.", kit.documents[0].name);
    $("kit-status").textContent = notice, sponsorDialog.open && sponsorDialog.close();
  } catch (error) {
    valid() && (status.className = "error", status.textContent = error.message || "Your ZIP could not be created. Please\
 try again.");
  } finally {
    attempt === downloadAttempt && (downloadWork = void 0, pending = !1, syncDownloadButtons());
  }
}
async function finish() {
  const epoch = generation, pending2 = usingPageLanguage(() => pendingClarifications(data, questions(current, data.answers)));
  for (const check of pending2) {
    const approved = !check.correction && await confirmWording(check);
    if (epoch !== generation || stage !== "review") return;
    if (!approved) {
      editing = check.id, ask(editing), check.correction && message("assistant", check.correction), reply.value = savedAnswerText(
      data, editing), focusInput();
      return;
    }
    (data.clarifications ||= {})[check.id] = check.proof;
  }
  return usingPageLanguage(renderFinished);
}
function renderFinished() {
  stage = "finished", displayDocumentUse(), formVisible(!1), paintStage();
  const output = outputProfile(), notes = ["planning", "appointment"].includes(output.use);
  review.hidden = !0, done.hidden = !1, done.replaceChildren(), stageTitle(sentence("Your kit \xB7 {0}", wording(current.
  name)));
  const card = el("div", void 0, "download-card");
  card.append(
    el(
      "h2",
      output.route === "statutory" ? "Your Maine statutory will form is ready." : output.route === "fixed" ? "Your blank\
 will form is ready." : output.route === "deposit" ? "Your will is ready to take to your appointment." : output.use === "\
appointment" ? "Your appointment kit is ready." : output.use === "planning" ? "Your planning notes are ready." : "Your w\
ill kit is ready."
    ),
    el("p", needsAdvice(data.answers) ? "Your requested instructions and earlier choices are saved together for local ad\
vice. There is no will to sign in this kit." : planDescription(output)),
    el(
      "p",
      output.route === "official" ? output.key === "US-CA" ? "Save the completed PDF and any changes in your PDF reader." :
      "Keep the court PDF after you fill it in. Save changes you make after downloading in the PDF file." : ["fixed", "s\
tatutory"].includes(output.route) ? blankAdvice : notes ? "Your ZIP includes your private notes, your answers and local \
guidance as PDFs." : output.route === "paper" ? completionSummary(output) : "Read the full wording and follow the comple\
tion instructions enclosed with your will."
    )
  ), showReviewWarning(card, notes), (notesEntries(data.answers).length || careEntries(data.answers).length) && card.append(
  el("p", "Find your family notes in 04-Personal-wishes.pdf.")), !notes && data.answers.businessOwnership === ownsBusiness &&
  card.append(el("p", sentence("Read {0} before signing. It also covers the practical steps for keeping the business run\
ning.", wording(businessFile))));
  const status = el("p");
  status.id = "kit-status", status.setAttribute("role", "status");
  const editBeforeDownload = button(
    "Review my answers",
    () => {
      finalBusy() || showReview();
    },
    "text-btn"
  );
  editBeforeDownload.dataset.changeAnswers = "";
  const downloadLabel = notes ? "Download notes" : "Download will";
  downloadTrigger = button(downloadLabel, () => startDownload(!0), "primary-btn"), saveZip.textContent = downloadLabel, $(
  "download-consent-title").textContent = downloadLabel, agreementText.textContent = downloadAgreement(output), setDownloadTermsLink(),
  acceptTerms.checked = !1, syncDownloadButtons(), downloadTrigger.setAttribute("aria-describedby", agreementText.id);
  const actions = el("div", void 0, "review-actions");
  if (actions.append(downloadTrigger), actions.append(editBeforeDownload), output.route === "fixed")
    actions.append(link("Read the blank form", "/forms/basic/" + output.region + ".pdf", "help-link with-arrow"));
  else if (output.route === "statutory") {
    const preview = link("Read the blank form", maineOriginal, "help-link with-arrow");
    actions.append(preview), mainePreviewUrl().then((url) => {
      preview.href = url;
    }).catch(() => {
    });
  }
  card.append(downloadTerms, actions, status, ...sourceLinks()), browseHelp(card), historyAt(card, ["fixed", "statutory"].
  includes(output.route)), done.append(card), startOf(done);
}
$("start-form").addEventListener("submit", (e) => {
  e.preventDefault(), start($("opening").value);
});
const homeGuide = $("home-guide"), guideTitle = $("home-guide-title"), guideCopy = $("home-guide-copy");
let guideTrigger;
function homeInfo(trigger) {
  if (guideTrigger = trigger, trigger.dataset.start === "help") {
    guideTitle.textContent = "How it works";
    const list = el("ol");
    for (const step of [
      "Confirm your country and, if asked, your province, state or region.",
      "Answer questions about your wishes, such as who should inherit and what they should receive.",
      sentence("Review your answers and download your kit. Open the \u201C{0}\u201D guide for your next steps.", wording(
      "Start here"))
    ]) list.append(el("li", step));
    guideCopy.replaceChildren(list);
  } else
    guideTitle.textContent = "Making a will when you have children", guideCopy.replaceChildren(el("p", "You can tell us \
who should inherit, who you\u2019d like to care for your children and who should look after their money. The options depend o\
n where you live."));
  homeGuide.showModal(), guideTitle.focus({ preventScroll: !0 });
}
for (const trigger of document.querySelectorAll("[data-start]"))
  trigger.addEventListener("click", () => {
    trigger.dataset.start === "start" ? start("", "choice") : homeInfo(trigger);
  });
$("home-guide-close").addEventListener("click", () => homeGuide.close());
$("home-guide-start").addEventListener("click", () => {
  homeGuide.close(), start("", "choice");
});
homeGuide.addEventListener("close", () => {
  !document.querySelector("dialog[open]") && stage === "home" && guideTrigger?.focus({ preventScroll: !0 });
});
form.addEventListener("submit", (e) => {
  e.preventDefault(), submit(reply.value);
});
for (const item2 of [$("opening"), reply])
  item2.addEventListener("keydown", (e) => {
    e.key === "Enter" && !e.shiftKey && !e.isComposing && (e.preventDefault(), item2.form.requestSubmit());
  });
async function rewindAnswer(id, index, partIndex) {
  if (losesDetails(questions(current, data.answers), data.answers, answersBefore(id), id)) {
    const epoch = generation, expected = active;
    if (!await confirmAnswerRemoval() || generation !== epoch || active !== expected) return;
  }
  index !== void 0 && (deliberate.length = Math.max(0, index));
  const previous = data.confirmedChecks?.[id], at = Array.isArray(previous) && previous.length > partIndex ? partIndex :
  0;
  data.answers = priorTo(id), pendingCheck = at ? { id, cards: previous.slice(0, at) } : null, editing = null, ask(id, at);
}
$("undo").addEventListener("click", () => {
  if (busy) return;
  if (part > 0) {
    ask(active.id, part - 1);
    return;
  }
  const index = deliberate.findLastIndex((entry) => Object.hasOwn(data.answers, entry.id)), last = deliberate[index], old = last?.
  id || questions(current, data.answers).findLast((q) => Object.hasOwn(data.answers, q.id))?.id;
  old && rewindAnswer(old, index, last?.part);
});
guardLanguageChanges(async (requested, signal) => {
  if (clientLeaving) return;
  if (!data.place) return () => {
  };
  if (finalBusy()) throw Error("Wait for the download to finish.");
  const epoch = generation;
  if (await confirmLanguageRestart(documentLanguage(), requested, !1, signal) && !(signal?.aborted || generation !== epoch ||
  clientLeaving || finalBusy()))
    return startAgain;
});
const resetDialog = $("reset-dialog"), confirmReset = () => {
  stage !== "home" && resetDialog.showModal();
};
$("back-home").addEventListener("click", confirmReset);
$("restart").addEventListener("click", confirmReset);
$("keep").addEventListener("click", () => resetDialog.close());
$("clear").addEventListener("click", () => {
  resetDialog.close(), startAgain();
});
function startAgain() {
  if (reset(), geo.resetConfirmation(), reading) {
    $("welcome").hidden = !0, clearInfoOnRestore?.(!0);
    return;
  }
  window.scrollTo({ top: 0, behavior: "instant" }), $("hero-title").focus({ preventScroll: !0 });
}
let reading = !1;
const clearInfoOnRestore = setUpInformationNavigation({
  main: $("main"),
  welcome: $("welcome"),
  panel,
  isHome: () => stage === "home",
  confirmReset,
  disableAI: chatAI.disable,
  setupContent(section, path) {
    (path.startsWith("/why-do-i-need-a-will/") || path === "/fine-print/") && setupLocationGuidance(section), stage !== "\
home" && section.querySelector("[data-after-picker]")?.setAttribute("hidden", ""), path === "/free-and-private/" && setupConnectionInfo(
    section), path === "/partners/" && setupSponsorDownload(section);
  },
  readingChanged(value) {
    reading = value, value || (chatAI.syncHomeURL(), viewport());
  }
});
window.addEventListener("pagehide", () => {
  reset(), geo.resetConfirmation();
});
window.addEventListener("pageshow", (event) => {
  event.persisted && (reset(), geo.resetConfirmation(), clearInfoOnRestore?.());
});
document.dispatchEvent(new Event("wff:home-ready"));
