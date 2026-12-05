import { el } from "../core/dom.js";
import { TRACKS, track, setTrack, trackReady } from "../core/profile.js";
import { wingClosed } from "../progress/cat.js";

let onChange = () => {};

export function whenChanged(fn) { onChange = fn; }

export function render() {
  const box = el("trackPick");
  if (!box) return;
  if (!trackReady()) setTrack("python");
  box.innerHTML = TRACKS.map(t =>
    '<button class="tracksel' + (t.key === track() ? " on" : "") + (t.ready ? "" : " closed") +
    '" data-track="' + t.key + '"' + (t.ready ? ' title="' + t.label + '"' : ' aria-disabled="true" title="The ' + t.label + ' wing is not open yet"') + ">" +
    t.label + (t.ready ? "" : '<small>closed</small>') + "</button>"
  ).join("");
  box.querySelectorAll(".tracksel").forEach(b => {
    b.onclick = () => {
      const k = b.getAttribute("data-track");
      const t = TRACKS.find(x => x.key === k);
      if (!t || !t.ready) { wingClosed(t ? t.label : k); return; }
      if (k === track()) return;
      setTrack(k);
      render();
      onChange(k);
    };
  });
}
