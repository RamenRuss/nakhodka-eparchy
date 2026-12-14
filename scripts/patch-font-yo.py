"""Добавляет в шрифт «Ижица» буквы ё и Ё.

В гарнитуре нет глифов для ё/Ё, поэтому браузер подставлял их из другого шрифта —
на заголовках это выглядело как «выпадающая» буква. Здесь ё приравнивается к е,
Ё — к Е: визуально буква остаётся в гарнитуре, как и просил заказчик.

Запуск: python scripts/patch-font-yo.py
"""
from pathlib import Path
from fontTools.ttLib import TTFont

FONTS = Path(__file__).resolve().parent.parent / "src" / "assets" / "fonts"
TTF = FONTS / "izhitsa.ttf"
WOFF2 = FONTS / "izhitsa.woff2"

font = TTFont(TTF)
cmap = font.getBestCmap()
lower = cmap[0x0435]  # е
upper = cmap[0x0415]  # Е

for table in font["cmap"].tables:
    table.cmap[0x0451] = lower  # ё → е
    table.cmap[0x0401] = upper  # Ё → Е

font.save(TTF)

woff = TTFont(TTF)
woff.flavor = "woff2"
woff.save(WOFF2)

check = TTFont(TTF).getBestCmap()
print("ё →", check.get(0x0451), "| Ё →", check.get(0x0401))
print("размеры:", TTF.stat().st_size, WOFF2.stat().st_size)
