"""분류편 5 연습장 미션 판정 확인 (로컬 서버 8767)."""
from playwright.sync_api import sync_playwright
def setr(loc, v): loc.evaluate("(r,v)=>{r.value=v;r.dispatchEvent(new Event('input'))}", v)
with sync_playwright() as p:
    b=p.chromium.launch();pg=b.new_page()
    pg.goto('http://localhost:8767/05_self_improve/part2.html');pg.wait_for_timeout(3000); wb=pg.locator('.wb')
    wb.nth(0).locator('select').select_option('0.75'); setr(wb.nth(0).locator('input[type=range]'),'3')
    for k,v in enumerate(['0','0','5']): wb.nth(1).locator('select').nth(k).select_option(v)
    wb.nth(2).locator('select').nth(0).select_option('haru')
    for k,v in enumerate(['5','5','5']): wb.nth(2).locator('select').nth(k+1).select_option(v)
    for k in range(3): print(k, wb.nth(k).locator('.out').inner_text().replace('\n',' ')[:200])
    print('C5', pg.inner_text('#bench-sum')); b.close()
