import sys
import os
from playwright.sync_api import sync_playwright
arq,out,W,Hh,ms=sys.argv[1],sys.argv[2],int(sys.argv[3]),int(sys.argv[4]),int(sys.argv[5])
THREE=open('/tmp/vila/three-r128/build/three.min.js','rb').read()
with sync_playwright() as p:
    b=p.chromium.launch(executable_path=(os.path.exists('/opt/pw-browsers/chromium-1243/chrome-linux64/chrome') and '/opt/pw-browsers/chromium-1243/chrome-linux64/chrome' or None),args=['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist'])
    pg=b.new_page(viewport={'width':W,'height':Hh})
    pg.route('**/three.min.js',lambda r:r.fulfill(status=200,body=THREE,headers={'content-type':'application/javascript'}))
    pg.goto('file://'+arq);pg.wait_for_timeout(ms);pg.screenshot(path=out);b.close()
