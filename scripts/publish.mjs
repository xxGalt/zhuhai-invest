import {chromium} from 'playwright'
const browser=await chromium.launch()
const page=await browser.newPage()
page.on('pageerror',e=>console.log('ERROR',e.message))
await page.goto('http://127.0.0.1:8099/guide.html')
console.log('Sections',await page.locator("main > section").count())
await browser.close()
