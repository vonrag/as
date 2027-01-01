# тайминги слов: распознавание → слова текста → паузы
python3 scripts/align.py && python3 scripts/snap.py "$1" && python3 scripts/snap2.py "$1"
