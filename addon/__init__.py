"""MCAT Review: an exam-style presentation layer for the desktop reviewer."""
from pathlib import Path
import json
from aqt import mw, gui_hooks
from aqt.qt import QAction

try:
    from . import pro  # present only in MCAT Review Pro
except ModuleNotFoundError as error:
    if error.name != __name__ + '.pro':
        raise
    pro = None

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
    extra = pro.css if pro else ''
    return f'<style>{css}{extra}</style><div class="mc-source" data-turn="{serial}">{html}</div>'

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
    if pro:
        options.update(pro.options(card, config))
    boot = '(' + pro.js + ')();' if pro else ''
    mw.web.eval(boot + '(' + js + ')(' + json.dumps(options) + ');')

gui_hooks.card_will_show.append(prepare)
gui_hooks.reviewer_did_show_question.append(lambda card: render(card, False))
gui_hooks.reviewer_did_show_answer.append(lambda card: render(card, True))
