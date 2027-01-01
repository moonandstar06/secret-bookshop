#!/usr/bin/env python3
"""Rebuilds index.html and Code.gs from src/."""
import pathlib
r=pathlib.Path(__file__).parent; s=r/'src'; o=r/'site' if (r/'site').exists() else r
t=lambda n:(s/n).read_text()
o.joinpath('index.html').write_text(t('page.html').replace('/*CSS*/',t('style.css')).replace('/*JS*/','\n'.join(map(t,['core.js','books.js','art.js','app.js']))))
o.joinpath('Code.gs').write_text(t('sheet.js')+'\n'+t('core.js'))
