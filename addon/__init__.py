"""MCAT Review: an exam-style presentation layer for the desktop reviewer."""
from pathlib import Path
import json
from aqt import mw, gui_hooks
from aqt.qt import QAction

root = Path(__file__).parent
css = (root / 'review.css').read_text(encoding='utf8')
js = (root / 'review.js').read_text(encoding='utf8')
settings = mw.addonManager.getConfig(__name__) or {}
action = QAction("MCAT Review mode", mw)
action.setCheckable(True)
action.setChecked(settings.get("enabled", True))
mw.form.menuTools.addAction(action)

def toggle(enabled):
    settings["enabled"] = enabled
    mw.addonManager.writeConfig(__name__, settings)
    if mw.state == "review":
        mw.reset()

action.triggered.connect(toggle)
serial = 0

def prepare(html, card, kind):
    global serial
    if not action.isChecked() or kind not in ("reviewQuestion", "reviewAnswer"):
        return html
    serial += 1
    return f'<style>{css}</style><div class="mc-source" data-turn="{serial}">{html}</div>'

def render(card, answer):
    if not action.isChecked():
        return
    note = card.note()
    fields = {k.lower(): note[k] for k in note.keys()}
    config = mw.addonManager.getConfig(__name__) or {}
    options = dict(turn=serial, id=str(card.id), answer=answer,
                   passage=fields.get("passage", ""),
                   minutes=config.get("section_minutes", 95),
                   block=config.get("block_size", 59))
    mw.web.eval('(' + js + ')(' + json.dumps(options) + ');')

gui_hooks.card_will_show.append(prepare)
gui_hooks.reviewer_did_show_question.append(lambda card: render(card, False))
gui_hooks.reviewer_did_show_answer.append(lambda card: render(card, True))
