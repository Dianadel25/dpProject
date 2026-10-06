"""
Generate UML diagrams for Tutora thesis documentation.
Produces 8 PNG images in diagrams/ folder.
"""
import sys
sys.stdout.reconfigure(encoding='utf-8')

import os
import matplotlib
matplotlib.use('Agg')
import matplotlib.pyplot as plt
import matplotlib.patches as mpatches
from matplotlib.patches import FancyBboxPatch, FancyArrowPatch, Polygon
import numpy as np

plt.rcParams['font.family'] = 'DejaVu Sans'
os.makedirs('diagrams', exist_ok=True)

# ── palette ──────────────────────────────────────────────────────────────────
C = dict(
    state='#DBEAFE', state_b='#1D4ED8',
    act='#DCFCE7',   act_b='#15803D',
    dec='#FEF9C3',   dec_b='#CA8A04',
    part='#EDE9FE',  part_b='#6D28D9',
    comp='#FFF7ED',  comp_b='#C2410C',
    comp2='#E0F2FE', comp2_b='#0369A1',
    comp3='#FCE7F3', comp3_b='#BE185D',
    arrow='#374151', text='#111827',
    dash='#9CA3AF',
)

# ══════════════════════════════════════════════════════════════════════════════
# LOW-LEVEL HELPERS
# ══════════════════════════════════════════════════════════════════════════════
def setup(w=12, h=9, title=''):
    fig, ax = plt.subplots(figsize=(w, h))
    ax.set_xlim(0, w); ax.set_ylim(0, h)
    ax.axis('off')
    fig.patch.set_facecolor('white')
    ax.set_facecolor('white')
    if title:
        ax.text(w/2, h - 0.25, title, ha='center', va='top',
                fontsize=12, fontweight='bold', color=C['text'])
    return fig, ax

def save(fig, name):
    fig.savefig(f'diagrams/{name}', dpi=150, bbox_inches='tight',
                facecolor='white', edgecolor='none')
    plt.close(fig)
    print(f'  ✓  diagrams/{name}')

def rbox(ax, cx, cy, w, h, txt, fc=C['state'], ec=C['state_b'],
         fs=9, bold=False, wrap_width=None):
    r = FancyBboxPatch((cx - w/2, cy - h/2), w, h,
                        boxstyle='round,pad=0.08',
                        facecolor=fc, edgecolor=ec, linewidth=1.8, zorder=2)
    ax.add_patch(r)
    kw = dict(ha='center', va='center', fontsize=fs, color=C['text'],
              fontweight='bold' if bold else 'normal',
              multialignment='center', zorder=3)
    ax.text(cx, cy, txt, **kw)

def diamond(ax, cx, cy, w, h, txt, fc=C['dec'], ec=C['dec_b'], fs=8.5):
    pts = np.array([[cx, cy+h/2],[cx+w/2, cy],[cx, cy-h/2],[cx-w/2, cy]])
    p = Polygon(pts, facecolor=fc, edgecolor=ec, linewidth=1.8, zorder=2)
    ax.add_patch(p)
    ax.text(cx, cy, txt, ha='center', va='center', fontsize=fs,
            color=C['text'], multialignment='center', zorder=3)

def dot(ax, cx, cy, r=0.18, outer=False):
    c = plt.Circle((cx, cy), r, facecolor='black', edgecolor='black',
                   linewidth=2, zorder=4)
    ax.add_patch(c)
    if outer:
        o = plt.Circle((cx, cy), r*1.6, facecolor='none', edgecolor='black',
                       linewidth=2, zorder=3)
        ax.add_patch(o)

def arr(ax, x1, y1, x2, y2, lbl='', clr=C['arrow'], dashed=False, fs=7.5,
        lbl_offset=(0, 0.08)):
    ls = (0, (4, 3)) if dashed else '-'
    ax.annotate('', xy=(x2, y2), xytext=(x1, y1),
                arrowprops=dict(arrowstyle='->', color=clr,
                                lw=1.6, linestyle=ls,
                                connectionstyle='arc3,rad=0'),
                zorder=3)
    if lbl:
        mx = (x1+x2)/2 + lbl_offset[0]
        my = (y1+y2)/2 + lbl_offset[1]
        ax.text(mx, my, lbl, ha='center', va='bottom', fontsize=fs,
                color=clr, style='italic')

def hline(ax, x1, x2, y, lbl='', clr=C['arrow'], dashed=False,
          fs=7.5, ret=False):
    ls = (0, (4, 3)) if dashed else '-'
    hw = 0.15
    style = '<-' if ret else '->'
    ax.annotate('', xy=(x2, y), xytext=(x1, y),
                arrowprops=dict(arrowstyle=style, color=clr,
                                lw=1.5, linestyle=ls))
    if lbl:
        ax.text((x1+x2)/2, y + 0.1, lbl, ha='center', va='bottom',
                fontsize=fs, color=clr,
                style='italic' if dashed else 'normal')

def vline(ax, x, y1, y2, clr=C['dash']):
    ax.plot([x, x], [y1, y2], color=clr, lw=1.2, linestyle=(0,(5,3)), zorder=1)

# ══════════════════════════════════════════════════════════════════════════════
# 1. STATE DIAGRAM — Booking Lifecycle
# ══════════════════════════════════════════════════════════════════════════════
def diagram_state_booking():
    fig, ax = setup(11, 9, 'Діаграма станів: Lifecycle бронювання')

    # layout
    dot(ax, 5.5, 8.3)                                         # initial
    rbox(ax, 5.5, 7.3, 2.4, 0.65, 'Вибір слоту', C['state'], C['state_b'], bold=True)
    rbox(ax, 3.2, 5.5, 2.4, 0.65, 'Підтверджено', C['act'],  C['act_b'],  bold=True)
    rbox(ax, 8.0, 5.5, 2.4, 0.65, 'Скасовано',    '#FEE2E2', '#B91C1C',   bold=True)
    rbox(ax, 3.2, 3.6, 2.4, 0.65, 'Завершено',    C['part'], C['part_b'], bold=True)
    dot(ax, 3.2, 2.4, r=0.20, outer=True)                    # final confirmed
    dot(ax, 8.0, 2.4, r=0.20, outer=True)                    # final cancelled

    # transitions
    arr(ax, 5.5, 8.12, 5.5, 7.63, '')
    # Вибір → Підтверджено
    ax.annotate('', xy=(3.2, 5.83), xytext=(4.3, 7.0),
                arrowprops=dict(arrowstyle='->', color=C['arrow'], lw=1.5))
    ax.text(3.0, 6.55, '[Confirm & Book]', fontsize=7.5, color=C['arrow'], style='italic')
    # Вибір → Скасовано (відмова від вибору)
    ax.annotate('', xy=(8.0, 5.83), xytext=(6.7, 7.0),
                arrowprops=dict(arrowstyle='->', color='#B91C1C', lw=1.5))
    ax.text(7.8, 6.55, '[Cancel]', fontsize=7.5, color='#B91C1C', style='italic')
    # Підтверджено → Скасовано
    arr(ax, 4.4, 5.5, 6.8, 5.5, '[Cancel booking]', '#B91C1C')
    # Підтверджено → Завершено
    arr(ax, 3.2, 5.17, 3.2, 3.93, '[Дата минула]', C['part_b'])
    # Завершено → Final
    arr(ax, 3.2, 3.27, 3.2, 2.62, '')
    # Скасовано → Final
    arr(ax, 8.0, 5.17, 8.0, 2.62, '')

    # legend note
    ax.text(0.3, 0.4, '● — початковий стан       ◉ — кінцевий стан',
            fontsize=8, color=C['dash'])

    save(fig, '1_state_booking.png')

# ══════════════════════════════════════════════════════════════════════════════
# 2. STATE DIAGRAM — User Session
# ══════════════════════════════════════════════════════════════════════════════
def diagram_state_session():
    fig, ax = setup(12, 9, 'Діаграма станів: Сесія користувача')

    dot(ax, 6.0, 8.3)
    rbox(ax, 6.0, 7.3, 2.6, 0.65, 'Анонімний', C['state'], C['state_b'], bold=True)
    rbox(ax, 3.0, 5.3, 2.8, 0.75, 'Автентифікований\nСтудент', C['act'], C['act_b'], bold=True)
    rbox(ax, 9.0, 5.3, 2.8, 0.75, 'Автентифікований\nРепетитор', C['part'], C['part_b'], bold=True)
    dot(ax, 3.0, 3.5, r=0.20, outer=True)
    dot(ax, 9.0, 3.5, r=0.20, outer=True)

    arr(ax, 6.0, 8.12, 6.0, 7.63, '')
    # Анонімний → Студент
    ax.annotate('', xy=(3.0, 5.68), xytext=(4.7, 7.0),
                arrowprops=dict(arrowstyle='->', color=C['act_b'], lw=1.5))
    ax.text(2.8, 6.5, '[Вхід/реєстрація\nяк студент]', fontsize=7.5,
            color=C['act_b'], style='italic', multialignment='center')
    # Анонімний → Репетитор
    ax.annotate('', xy=(9.0, 5.68), xytext=(7.3, 7.0),
                arrowprops=dict(arrowstyle='->', color=C['part_b'], lw=1.5))
    ax.text(9.2, 6.5, '[Вхід/реєстрація\nяк репетитор]', fontsize=7.5,
            color=C['part_b'], style='italic', multialignment='center')
    # Студент → Анонімний
    ax.annotate('', xy=(5.2, 7.0), xytext=(3.0, 4.95),
                arrowprops=dict(arrowstyle='->', color=C['arrow'], lw=1.3,
                                connectionstyle='arc3,rad=0.3'))
    ax.text(4.0, 5.9, '[Вихід]', fontsize=7.5, color=C['arrow'], style='italic')
    # Репетитор → Анонімний
    ax.annotate('', xy=(6.8, 7.0), xytext=(9.0, 4.95),
                arrowprops=dict(arrowstyle='->', color=C['arrow'], lw=1.3,
                                connectionstyle='arc3,rad=-0.3'))
    ax.text(8.0, 5.9, '[Вихід]', fontsize=7.5, color=C['arrow'], style='italic')
    # finals
    arr(ax, 3.0, 4.92, 3.0, 3.72, '')
    arr(ax, 9.0, 4.92, 9.0, 3.72, '')

    ax.text(0.3, 0.4, '● — початковий стан       ◉ — кінцевий стан',
            fontsize=8, color=C['dash'])
    save(fig, '2_state_session.png')

# ══════════════════════════════════════════════════════════════════════════════
# 3. ACTIVITY DIAGRAM — Student Booking
# ══════════════════════════════════════════════════════════════════════════════
def diagram_activity_booking():
    fig, ax = setup(10, 13, 'Діаграма активності: Процес бронювання (студент)')

    W, H, DW, DH = 3.0, 0.60, 2.6, 0.65
    cx = 5.0

    # y positions top → bottom
    y = [12.2, 11.3, 10.3, 9.25, 8.25, 7.25, 6.25, 5.25, 4.25, 3.25, 2.25, 1.2]

    dot(ax, cx, y[0])
    rbox(ax, cx, y[1], W, H, 'Пошук репетиторів\n(Browse + фільтри)', C['act'], C['act_b'])
    diamond(ax, cx, y[2], DW, DH, 'Знайдено\nвідповідного?')
    rbox(ax, cx, y[3], W, H, 'Відкрити профіль\nрепетитора', C['act'], C['act_b'])
    rbox(ax, cx, y[4], W, H, 'Перейти до вкладки\n«Schedule»', C['act'], C['act_b'])
    rbox(ax, cx, y[5], W, H, 'Вибрати зелений слот\n(1 або кілька суміжних)', C['act'], C['act_b'])
    diamond(ax, cx, y[6], DW, DH, 'Натиснути\n«Confirm Booking»?')
    rbox(ax, cx, y[7], W, H, 'BookingModal:\nперевірити деталі', C['state'], C['state_b'])
    diamond(ax, cx, y[8], DW, DH, 'Підтвердити\nбронювання?')
    rbox(ax, cx, y[9], W, H, 'POST /api/bookings\n→ Сервер перевіряє слот', C['act'], C['act_b'])
    diamond(ax, cx, y[10], DW, DH, 'Слот\nвільний?')
    rbox(ax, cx, y[11], W, H, 'Бронювання підтверджено\n✓ meetingLink надіслано', '#DCFCE7', '#15803D', bold=True)

    dot(ax, cx, 0.4, r=0.20, outer=True)

    # vertical connections
    for i in range(len(y)-1):
        arr(ax, cx, y[i]-0.20, cx, y[i+1]+0.35, '')
    arr(ax, cx, y[-1]-0.32, cx, 0.62, '')

    # "Ні" branches
    # "Знайдено?" → No → loop back
    ax.annotate('', xy=(cx, y[1]+0.32), xytext=(cx-1.3, y[2]),
                arrowprops=dict(arrowstyle='->', color='#B91C1C', lw=1.4,
                                connectionstyle='arc3,rad=-0.4'))
    ax.text(cx-2.5, y[2]+0.15, 'Ні → змінити\nфільтри', fontsize=7.5,
            color='#B91C1C', multialignment='center')
    ax.text(cx+0.15, (y[2]+y[3])/2, 'Так', fontsize=7.5, color=C['act_b'])

    # "Confirm?" → No
    ax.annotate('', xy=(cx-3.5, y[5]), xytext=(cx-1.3, y[6]),
                arrowprops=dict(arrowstyle='->', color='#B91C1C', lw=1.4))
    ax.text(cx-3.5, y[5]+0.15, 'Ні →\nобрати інший\nслот', fontsize=7.5,
            color='#B91C1C', multialignment='center')
    ax.plot([cx-3.5, cx-3.5], [y[5], y[5]+0.15], color='#B91C1C', lw=1.2)
    ax.text(cx+0.15, (y[6]+y[7])/2, 'Так', fontsize=7.5, color=C['act_b'])

    # "Підтвердити?" → No
    ax.annotate('', xy=(cx+3.5, y[7]), xytext=(cx+1.3, y[8]),
                arrowprops=dict(arrowstyle='->', color='#B91C1C', lw=1.4))
    ax.text(cx+3.5, y[7]+0.15, 'Ні →\nзакрити Modal', fontsize=7.5,
            color='#B91C1C', multialignment='center')
    ax.text(cx+0.15, (y[8]+y[9])/2, 'Так', fontsize=7.5, color=C['act_b'])

    # "Слот вільний?" → No
    ax.annotate('', xy=(cx-3.8, y[9]), xytext=(cx-1.3, y[10]),
                arrowprops=dict(arrowstyle='->', color='#B91C1C', lw=1.4))
    ax.text(cx-3.8, y[9]+0.15, 'Ні:\nSlot already\nbooked', fontsize=7.5,
            color='#B91C1C', multialignment='center')
    ax.text(cx+0.15, (y[10]+y[11])/2, 'Так', fontsize=7.5, color=C['act_b'])

    save(fig, '3_activity_booking.png')

# ══════════════════════════════════════════════════════════════════════════════
# 4. ACTIVITY DIAGRAM — Tutor Schedule Management
# ══════════════════════════════════════════════════════════════════════════════
def diagram_activity_schedule():
    fig, ax = setup(10, 12, 'Діаграма активності: Управління розкладом (репетитор)')

    W, H, DW, DH = 3.2, 0.62, 2.8, 0.70
    cx = 5.0

    y = [11.4, 10.5, 9.5, 8.5, 7.5, 6.4, 5.3, 4.3, 3.3, 2.3, 1.3]

    dot(ax, cx, y[0])
    rbox(ax, cx, y[1], W, H, 'Вхід у систему\n(JWT авторизація)', C['act'], C['act_b'])
    rbox(ax, cx, y[2], W, H, 'Відкрити TutorDash\n→ вкладка «Schedule»', C['act'], C['act_b'])
    rbox(ax, cx, y[3], W, H, 'Переглянути тижневий\nкалендар (CalendarScheduler)', C['act'], C['act_b'])
    rbox(ax, cx, y[4], W, H, 'Клікнути на клітинку\nкалендаря', C['act'], C['act_b'])
    diamond(ax, cx, y[5], DW, DH, 'Слот вже\nзаброньований?')
    rbox(ax, cx, y[6], W, H, 'Переключити доступність\n(відкрити / закрити слот)', C['state'], C['state_b'])
    rbox(ax, cx, y[7], W, H, 'PATCH /api/tutors/:id/\navailability → Сервер', C['act'], C['act_b'])
    diamond(ax, cx, y[8], DW, DH, 'Збереження\nуспішне?')
    rbox(ax, cx, y[9], W, H, 'Оновити відображення\nкалендаря (нові слоти)', C['act'], C['act_b'])
    diamond(ax, cx, y[10], DW, DH, 'Продовжити\nредагування?')
    dot(ax, cx, 0.4, r=0.20, outer=True)

    for i in range(len(y)-1):
        arr(ax, cx, y[i]-0.22, cx, y[i+1]+0.37, '')
    arr(ax, cx, y[-1]-0.37, cx, 0.62, '')

    # "Заброньований?" → Yes → skip
    ax.annotate('', xy=(cx+3.5, y[4]), xytext=(cx+1.4, y[5]),
                arrowprops=dict(arrowstyle='->', color='#B91C1C', lw=1.4))
    ax.text(cx+3.5, y[4]+0.15, 'Так:\nклік\nігнорується', fontsize=7.5,
            color='#B91C1C', multialignment='center')
    ax.annotate('', xy=(cx, y[3]+0.32), xytext=(cx+3.5, y[4]),
                arrowprops=dict(arrowstyle='->', color='#B91C1C', lw=1.3))
    ax.text(cx+0.15, (y[5]+y[6])/2, 'Ні', fontsize=7.5, color=C['act_b'])

    # "Успішне?" → No
    ax.annotate('', xy=(cx-3.5, y[7]), xytext=(cx-1.4, y[8]),
                arrowprops=dict(arrowstyle='->', color='#B91C1C', lw=1.4))
    ax.text(cx-3.5, y[7]+0.15, 'Ні:\nToast\nпомилки', fontsize=7.5,
            color='#B91C1C', multialignment='center')
    ax.annotate('', xy=(cx, y[3]+0.32), xytext=(cx-3.5, y[7]),
                arrowprops=dict(arrowstyle='->', color='#B91C1C', lw=1.3))
    ax.text(cx+0.15, (y[8]+y[9])/2, 'Так', fontsize=7.5, color=C['act_b'])

    # "Продовжити?" → Yes → loop back to calendar view
    ax.annotate('', xy=(cx-3.8, y[3]), xytext=(cx-1.4, y[10]),
                arrowprops=dict(arrowstyle='->', color=C['act_b'], lw=1.4,
                                connectionstyle='arc3,rad=0'))
    ax.text(cx-4.3, (y[3]+y[10])/2, 'Так', fontsize=7.5, color=C['act_b'])
    ax.text(cx+0.15, (y[10]+0.4)/2+0.2, 'Ні', fontsize=7.5, color=C['act_b'])

    save(fig, '4_activity_schedule.png')

# ══════════════════════════════════════════════════════════════════════════════
# 5. SEQUENCE DIAGRAM — Authentication
# ══════════════════════════════════════════════════════════════════════════════
def seq_setup(title, participants):
    fig, ax = setup(14, 10, title)
    n = len(participants)
    xs = np.linspace(1.2, 12.8, n)
    ph = 0.65; pw = 2.4
    for i, (p, x) in enumerate(zip(participants, xs)):
        rbox(ax, x, 9.3, pw, ph, p, C['part'], C['part_b'], fs=8.5, bold=True)
        vline(ax, x, 9.0, 0.5)
    return fig, ax, xs

def msg(ax, xs, fi, ti, y, lbl, ret=False, self_msg=False, fs=7.5):
    x1, x2 = xs[fi], xs[ti]
    if self_msg:
        d = 0.6
        ax.annotate('', xy=(x1+d, y-0.25), xytext=(x1, y),
                    arrowprops=dict(arrowstyle='->', color=C['arrow'], lw=1.3))
        ax.plot([x1, x1+d, x1+d], [y, y, y-0.25], color=C['arrow'], lw=1.3)
        ax.text(x1+d+0.05, y-0.125, lbl, va='center', fontsize=fs,
                color=C['arrow'], style='italic')
    else:
        hline(ax, x1, x2, y, lbl, ret=ret, dashed=ret, fs=fs)

def diagram_seq_auth():
    parts = ['Користувач', 'React (браузер)', 'Express Server', 'MongoDB']
    fig, ax, xs = seq_setup('', parts)

    ys = np.linspace(8.5, 1.0, 10)
    msg(ax, xs, 0, 1, ys[0], '1. Ввести email + password')
    msg(ax, xs, 1, 2, ys[1], '2. POST /api/auth/login {email, password}')
    msg(ax, xs, 2, 3, ys[2], '3. findOne({ email })')
    msg(ax, xs, 3, 2, ys[3], '4. User document', ret=True)
    msg(ax, xs, 2, 2, ys[4], '5. bcryptjs.compare(password, hash)', self_msg=True)
    msg(ax, xs, 2, 2, ys[5], '6. jwt.sign({ id, role }) → token', self_msg=True)
    msg(ax, xs, 2, 1, ys[6], '7. { user, token } 200 OK', ret=True)
    msg(ax, xs, 1, 1, ys[7], '8. localStorage.setItem(token)', self_msg=True)
    msg(ax, xs, 1, 0, ys[8], '9. Redirect → Dashboard', ret=True)

    save(fig, '5_sequence_auth.png')

# ══════════════════════════════════════════════════════════════════════════════
# 6. SEQUENCE DIAGRAM — Booking
# ══════════════════════════════════════════════════════════════════════════════
def diagram_seq_booking():
    parts = ['Студент', 'React (CalendarScheduler)', 'Express Server', 'MongoDB']
    fig, ax, xs = seq_setup('', parts)

    ys = np.linspace(8.5, 0.7, 14)
    msg(ax, xs, 0, 1, ys[0],  '1. Клік на доступні слоти')
    msg(ax, xs, 1, 1, ys[1],  '2. Обчислити duration, totalCost', self_msg=True)
    msg(ax, xs, 1, 0, ys[2],  '3. BookingModal: деталі + meetingLink', ret=True)
    msg(ax, xs, 0, 1, ys[3],  '4. Підтвердити: «Confirm & Book»')
    msg(ax, xs, 1, 2, ys[4],  '5. POST /api/bookings {tutorId, date, time, duration} + JWT')
    msg(ax, xs, 2, 2, ys[5],  '6. authenticate: jwt.verify(token) → req.user', self_msg=True)
    msg(ax, xs, 2, 3, ys[6],  '7. Tutor.findById(tutorId)')
    msg(ax, xs, 3, 2, ys[7],  '8. Tutor document', ret=True)
    msg(ax, xs, 2, 2, ys[8],  '9. tutor.bookings.find() → перевірка конфлікту', self_msg=True)
    msg(ax, xs, 2, 3, ys[9],  '10. new Booking({...}).save()')
    msg(ax, xs, 2, 3, ys[10], '11. tutor.bookings.push(); tutor.save()')
    msg(ax, xs, 3, 2, ys[11], '12. OK', ret=True)
    msg(ax, xs, 2, 1, ys[12], '13. Booking 200 OK', ret=True)
    msg(ax, xs, 1, 0, ys[13], '14. Підтвердження + meetingLink', ret=True)

    save(fig, '6_sequence_booking.png')

# ══════════════════════════════════════════════════════════════════════════════
# 7. SEQUENCE DIAGRAM — Availability Update
# ══════════════════════════════════════════════════════════════════════════════
def diagram_seq_availability():
    parts = ['Репетитор', 'CalendarScheduler', 'TutorDash', 'Express Server', 'MongoDB']
    fig, ax, xs = seq_setup('', parts)

    ys = np.linspace(8.5, 0.8, 11)
    msg(ax, xs, 0, 1, ys[0],  '1. Клік на клітинку календаря')
    msg(ax, xs, 1, 1, ys[1],  '2. Toggle avail map (toStoredSlot)', self_msg=True)
    msg(ax, xs, 1, 2, ys[2],  '3. onUpdateAvailability(map)')
    msg(ax, xs, 2, 2, ys[3],  '4. patternsFromAvailabilityMap(map) → patterns[]', self_msg=True)
    msg(ax, xs, 2, 3, ys[4],  '5. PATCH /api/tutors/:id/availability {availability} + JWT')
    msg(ax, xs, 3, 3, ys[5],  '6. authenticate + Tutor.findById', self_msg=True)
    msg(ax, xs, 3, 4, ys[6],  '7. tutor.availability = patterns; tutor.save()')
    msg(ax, xs, 4, 3, ys[7],  '8. Updated document', ret=True)
    msg(ax, xs, 3, 3, ys[8],  '9. getUpcomingSlots(tutor) → slots[]', self_msg=True)
    msg(ax, xs, 3, 2, ys[9],  '10. {tutor + slots} 200 OK', ret=True)
    msg(ax, xs, 2, 1, ys[10], '11. Оновити CalendarScheduler', ret=True)

    save(fig, '7_sequence_availability.png')

# ══════════════════════════════════════════════════════════════════════════════
# 8. COMPONENT DIAGRAM
# ══════════════════════════════════════════════════════════════════════════════
def diagram_component():
    fig, ax = setup(15, 10, '')

    # --- Client subsystem ---
    cr = FancyBboxPatch((0.3, 0.4), 4.1, 9.0,
                         boxstyle='round,pad=0.15',
                         facecolor='#F0FDF4', edgecolor=C['act_b'],
                         linewidth=2.5, zorder=1)
    ax.add_patch(cr)
    ax.text(2.35, 9.2, '<<subsystem>>', ha='center', fontsize=7.5,
            color=C['act_b'], style='italic')
    ax.text(2.35, 8.85, 'React SPA (src/)', ha='center', fontsize=10,
            fontweight='bold', color=C['act_b'])

    # pages
    rbox(ax, 2.35, 8.2, 3.5, 0.5, 'pages/', C['act'], C['act_b'], fs=8, bold=True)
    for i, page in enumerate(['Home', 'Browse', 'Profile', 'Auth',
                               'StudentDash', 'TutorDash']):
        col = i % 2; row = i // 2
        rbox(ax, 1.2 + col*2.3, 7.45 - row*0.65, 1.9, 0.50,
             page, '#F0FDF4', C['act_b'], fs=7.5)

    # components
    rbox(ax, 2.35, 5.65, 3.5, 0.5, 'components/', C['act'], C['act_b'], fs=8, bold=True)
    for i, comp in enumerate(['CalendarScheduler', 'BookingModal',
                               'Nav', 'Stars', 'ReviewModal']):
        rbox(ax, 2.35, 5.10 - i*0.55, 3.3, 0.44,
             comp, '#F0FDF4', C['act_b'], fs=7.5)

    # services
    rbox(ax, 2.35, 2.45, 3.5, 0.5, 'services/', C['act'], C['act_b'], fs=8, bold=True)
    rbox(ax, 1.25, 1.95, 1.8, 0.44, 'api.js', '#F0FDF4', C['act_b'], fs=7.5)
    rbox(ax, 3.45, 1.95, 1.8, 0.44, 'utils.js', '#F0FDF4', C['act_b'], fs=7.5)
    rbox(ax, 2.35, 1.40, 3.3, 0.44, 'data/seedData.js', '#F0FDF4', C['act_b'], fs=7.5)

    # --- Server subsystem ---
    sr = FancyBboxPatch((5.2, 0.4), 4.8, 9.0,
                         boxstyle='round,pad=0.15',
                         facecolor='#FFF7ED', edgecolor=C['comp_b'],
                         linewidth=2.5, zorder=1)
    ax.add_patch(sr)
    ax.text(7.6, 9.2, '<<subsystem>>', ha='center', fontsize=7.5,
            color=C['comp_b'], style='italic')
    ax.text(7.6, 8.85, 'Express REST API (server/)', ha='center', fontsize=10,
            fontweight='bold', color=C['comp_b'])

    rbox(ax, 7.6, 8.2, 4.2, 0.5, 'server.js — точка входу', C['comp'], C['comp_b'],
         fs=8, bold=True)

    rbox(ax, 7.6, 7.55, 4.2, 0.5, 'routes/', C['comp'], C['comp_b'], fs=8, bold=True)
    for i, rt in enumerate(['/api/auth', '/api/tutors', '/api/bookings', '/api/reviews']):
        rbox(ax, 7.6, 7.10 - i*0.55, 4.0, 0.44,
             rt, '#FFF7ED', C['comp_b'], fs=7.5)

    rbox(ax, 7.6, 4.65, 4.2, 0.50, 'middleware/', C['comp'], C['comp_b'], fs=8, bold=True)
    rbox(ax, 7.6, 4.15, 4.0, 0.44, 'auth.js — JWT verify', '#FFF7ED', C['comp_b'], fs=7.5)

    rbox(ax, 7.6, 3.55, 4.2, 0.50, 'models/', C['comp'], C['comp_b'], fs=8, bold=True)
    for i, mdl in enumerate(['User.js', 'Tutor.js', 'Booking.js', 'Review.js']):
        col = i % 2; row = i // 2
        rbox(ax, 6.6 + col*2.0, 3.05 - row*0.55, 1.8, 0.44,
             mdl, '#FFF7ED', C['comp_b'], fs=7.5)

    rbox(ax, 7.6, 1.60, 4.2, 0.50, 'utils.js', C['comp'], C['comp_b'], fs=8, bold=True)
    rbox(ax, 7.6, 1.08, 4.0, 0.44, 'getUpcomingSlots\ngenerateSlots / makeSlots',
         '#FFF7ED', C['comp_b'], fs=7.5)

    # --- Database subsystem ---
    dr = FancyBboxPatch((10.7, 0.4), 4.1, 9.0,
                         boxstyle='round,pad=0.15',
                         facecolor='#EFF6FF', edgecolor=C['comp2_b'],
                         linewidth=2.5, zorder=1)
    ax.add_patch(dr)
    ax.text(12.75, 9.2, '<<subsystem>>', ha='center', fontsize=7.5,
            color=C['comp2_b'], style='italic')
    ax.text(12.75, 8.85, 'MongoDB Database', ha='center', fontsize=10,
            fontweight='bold', color=C['comp2_b'])

    for i, (coll, desc) in enumerate([
        ('users',    '{ name, email,\npassword, role }'),
        ('tutors',   '{ name, subjects,\nhourlyRate,\nmeetingLink,\navailability[],\nbookings[] }'),
        ('bookings', '{ tutorId, studentId,\ndate, time,\nduration, status }'),
        ('reviews',  '{ tutorId, studentId,\nrating, comment }'),
    ]):
        rbox(ax, 12.75, 7.8 - i*2.1, 3.6, 1.65,
             f'Collection:\n{coll}\n\n{desc}',
             C['comp2'], C['comp2_b'], fs=7.5)

    # HTTP arrows between client ↔ server
    ax.annotate('', xy=(5.2, 5.5), xytext=(4.4, 5.5),
                arrowprops=dict(arrowstyle='<->', color=C['comp_b'], lw=2.5))
    ax.text(4.8, 5.75, 'HTTP\nJSON\nREST', ha='center', fontsize=7,
            color=C['comp_b'], multialignment='center')

    # Mongoose arrows between server ↔ db
    ax.annotate('', xy=(10.7, 5.5), xytext=(10.0, 5.5),
                arrowprops=dict(arrowstyle='<->', color=C['comp2_b'], lw=2.5))
    ax.text(10.35, 5.75, 'Mongoose\nODM', ha='center', fontsize=7,
            color=C['comp2_b'], multialignment='center')

    save(fig, '8_component.png')

# ══════════════════════════════════════════════════════════════════════════════
# MAIN
# ══════════════════════════════════════════════════════════════════════════════
if __name__ == '__main__':
    print('Generating diagrams...')
    diagram_state_booking()
    diagram_state_session()
    diagram_activity_booking()
    diagram_activity_schedule()
    diagram_seq_auth()
    diagram_seq_booking()
    diagram_seq_availability()
    diagram_component()
    print('\nAll 8 diagrams saved to diagrams/')
