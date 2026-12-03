from playwright.sync_api import sync_playwright
def setr(loc, v): loc.evaluate("(r,v)=>{r.value=v;r.dispatchEvent(new Event('input'))}", v)
with sync_playwright() as p:
    b=p.chromium.launch();pg=b.new_page()
    pg.goto('http://localhost:8767/02_supervised/part2.html');pg.wait_for_timeout(1500)
    wb=pg.locator('.wb'); c=wb.nth(0).locator('input[type=checkbox]')
    for k in range(3): c.nth(k).check()
    s=wb.nth(1).locator('select'); s.nth(0).select_option('0'); s.nth(1).select_option('12'); s.nth(2).select_option('15')
    r=wb.nth(2).locator('input[type=range]'); setr(r.nth(0),3); setr(r.nth(1),3)
    rr=wb.nth(3).locator('input[type=range]'); best=None
    for t in range(1,100):
        setr(rr,t/100)
        if '합격' in wb.nth(3).locator('.out').inner_text().split('\n')[-1][:3]: best=t/100; break
    print('C2', pg.inner_text('#bench-sum'), 'th', best, [wb.nth(i).locator('.out').inner_text().split('\n')[0][:60] for i in range(4)])
    b.close()
