from playwright.sync_api import sync_playwright
def setr(loc, v): loc.evaluate("(r,v)=>{r.value=v;r.dispatchEvent(new Event('input'))}", v)
with sync_playwright() as p:
    b=p.chromium.launch();pg=b.new_page()
    pg.goto('http://localhost:8767/03_reinforcement/part2.html');pg.wait_for_timeout(2500); wb=pg.locator('.wb')
    wb.nth(0).locator('select').select_option('uncertain'); pg.wait_for_timeout(1500)
    setr(wb.nth(1).locator('input[type=range]'),'0.3')
    s=wb.nth(2).locator('select'); s.nth(0).select_option('0'); s.nth(1).select_option('1'); s.nth(2).select_option('2')
    setr(wb.nth(3).locator('input[type=range]').nth(0),'1.5'); setr(wb.nth(3).locator('input[type=range]').nth(1),'1.5')
    print('C3', pg.inner_text('#bench-sum')); b.close()
