"""분류편 4 연습장 미션 판정 확인 (로컬 서버 8767)."""
from playwright.sync_api import sync_playwright
def setr(loc, v): loc.evaluate("(r,v)=>{r.value=v;r.dispatchEvent(new Event('input'))}", v)
with sync_playwright() as p:
    b=p.chromium.launch();pg=b.new_page()
    pg.goto('http://localhost:8767/04_agent/part2.html');pg.wait_for_timeout(4000); wb=pg.locator('.wb')
    for k,v in enumerate(['in','dup','grp','jud','mark','rep']): wb.nth(0).locator('select').nth(k).select_option(v)
    ans=['fp','nn','det','mem','book','hum','mem','hum']
    for k,v in enumerate(ans): wb.nth(1).locator('select').nth(k).select_option(v)
    r=wb.nth(2).locator('input[type=range]'); setr(r.nth(0),'0.75'); setr(r.nth(1),'2')
    cb=wb.nth(3).locator('input[type=checkbox]')
    for k in (2,4,6): cb.nth(k).check()
    for k in range(4): print(k, wb.nth(k).locator('.out').inner_text().replace('\n',' ')[:160])
    print('C4', pg.inner_text('#bench-sum')); b.close()
