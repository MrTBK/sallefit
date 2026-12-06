import { chromium } from 'playwright'
import assert from 'node:assert/strict'

const BASE = 'http://localhost:4173'
const SHOTS = '/tmp/opencode/sallefit-shots'
const problems = []

const browser = await chromium.launch()
const context = await browser.newContext({ viewport: { width: 1440, height: 1000 } })
const page = await context.newPage()
page.on('console', (msg) => {
  if (msg.type() === 'error') problems.push(`console: ${msg.text()}`)
})
page.on('pageerror', (error) => problems.push(`pageerror: ${error.message}`))

const shot = async (name, target = page) => {
  await target.waitForTimeout(550)
  await target.screenshot({ path: `${SHOTS}/${name}.png`, fullPage: false })
}

const settle = async (ms = 550) => page.waitForTimeout(ms)

await page.goto(BASE)
await page.getByRole('heading', { name: /Your training week/ }).waitFor()
await shot('01-landing-desktop')

await page.getByRole('link', { name: 'Explore the demo' }).click()
await page.getByRole('heading', { name: 'Welcome back.' }).waitFor()
await shot('02-login')

await page.locator('.demo-card').first().click()
await page.getByRole('heading', { name: /Good (morning|afternoon|evening), Camille/ }).waitFor()
await shot('03-member-dashboard')

await page.locator('.sidebar__nav').getByRole('link', { name: 'Plans', exact: true }).click()
await page.getByRole('heading', { name: 'Membership plans' }).waitFor()
await shot('04-plans')

await page.locator('.sidebar__nav').getByRole('link', { name: 'Classes', exact: true }).click()
await page.getByRole('heading', { name: 'Group classes' }).waitFor()
const totalClasses = await page.locator('.class-row').count()
assert.equal(totalClasses, 8, 'expected 8 seeded classes')
await shot('05-classes')

await page.locator('.class-row', { hasText: 'HIIT 45' }).click()
await page.getByRole('heading', { name: 'HIIT 45', exact: true }).waitFor()
await page.getByRole('button', { name: 'Reserve a place' }).click()
await page.getByText('You are booked').waitFor()
await shot('06-class-booked')

await page.getByRole('link', { name: 'All classes' }).click()
await page.getByRole('heading', { name: 'Group classes' }).waitFor()
await page.locator('.class-row', { hasText: 'Spin Sprint' }).click()
await page.getByRole('heading', { name: 'Spin Sprint', exact: true }).waitFor()
await page.getByText('Class full').waitFor()
assert.equal(await page.getByRole('button', { name: 'Reserve a place' }).count(), 0)
await shot('07-class-full')

await page.locator('.sidebar__nav').getByRole('link', { name: 'Reservations', exact: true }).click()
await page.getByRole('heading', { name: 'My reservations' }).waitFor()
assert.ok(await page.getByText('HIIT 45').first().isVisible())
assert.ok(await page.getByText('Yoga Flow').first().isVisible())
await shot('08-reservations')

await page.locator('.sidebar__nav').getByRole('link', { name: 'Gym occupancy', exact: true }).click()
await page.getByRole('heading', { name: 'Gym occupancy' }).waitFor()
await page.getByText('Current headcount').waitFor()
await shot('09-member-occupancy')

await page.locator('.sidebar__nav').getByRole('link', { name: 'Plans', exact: true }).click()
await page.locator('.plan-card', { hasText: 'Basic' }).getByRole('link', { name: /Request Basic/ }).click()
await page.getByRole('button', { name: 'Send subscription request' }).click()
await page.getByText('Request submitted.').waitFor()
await page.getByText('Pending review').first().waitFor()
await shot('10-request-pending')

// Staff journey
await page.locator('.sidebar__action', { hasText: 'Sign out' }).click()
await page.goto(`${BASE}/#/login`)
await page.getByRole('heading', { name: 'Welcome back.' }).waitFor()
await page.locator('.demo-card').nth(1).click()
await page.getByRole('heading', { name: 'Staff overview' }).waitFor()
await shot('11-staff-dashboard')

await page.locator('.sidebar__nav').getByRole('link', { name: 'Payments', exact: true }).click()
await page.getByRole('heading', { name: 'Payments', exact: true }).waitFor()
await page.getByRole('button', { name: /^Pending/ }).click()
const pendingRows = await page.locator('tbody tr').count()
assert.equal(pendingRows, 2, 'expected 2 pending payment rows')
assert.equal(await page.locator('tbody .badge', { hasText: 'Paid' }).count(), 0)
await shot('12-payments-pending')

await page.locator('.sidebar__nav').getByRole('link', { name: 'Occupancy', exact: true }).click()
await page.getByRole('heading', { name: 'Occupancy management' }).waitFor()
await page.getByLabel('People currently in the gym').fill('41')
await page.getByRole('button', { name: 'Save update' }).click()
await page.getByText('Update saved.').waitFor()
assert.equal(await page.getByLabel('People currently in the gym').inputValue(), '41')
await shot('13-staff-occupancy')

// Access control: staff cannot open member routes
await page.goto(`${BASE}/#/member/classes`)
await page.waitForTimeout(700)
assert.ok(page.url().endsWith('/#/staff'), `staff should be redirected home, got ${page.url()}`)

// Member sees the staff update
await page.locator('.sidebar__action', { hasText: 'Sign out' }).click()
await page.goto(`${BASE}/#/login`)
await page.getByRole('heading', { name: 'Welcome back.' }).waitFor()
await page.locator('.demo-card').first().click()
await page.getByRole('heading', { name: /Good (morning|afternoon|evening), Camille/ }).waitFor()
await page.locator('.sidebar__nav').getByRole('link', { name: 'Gym occupancy', exact: true }).click()
await page.getByRole('heading', { name: 'Gym occupancy' }).waitFor()
assert.equal(await page.locator('.occ-hero__number strong').textContent(), '41')
await shot('14-member-occupancy-updated')

// Registration validation and request flow for a fresh member
await page.locator('.sidebar__action', { hasText: 'Sign out' }).click()
await page.goto(`${BASE}/#/register`)
await page.getByRole('heading', { name: 'Create your member account.' }).waitFor()
await page.getByLabel('Full name').fill('Ada Lovelace')
await page.getByLabel('Email address').fill('member@sallefit.app')
await page.getByLabel('Password').fill('analytical1')
await page.getByRole('button', { name: 'Create account' }).click()
await page.getByText('An account with this email already exists.').waitFor()
await shot('15-register-duplicate-error')

await page.getByLabel('Email address').fill('ada.lovelace@example.com')
await page.getByRole('button', { name: 'Create account' }).click()
await page.getByRole('heading', { name: 'Membership plans' }).waitFor()
assert.ok(page.url().includes('/#/member/plans'))
await page.locator('.plan-card', { hasText: 'Basic' }).getByRole('link', { name: /Request Basic/ }).click()
await page.getByRole('button', { name: 'Send subscription request' }).click()
await page.getByText('Request submitted.').waitFor()
await shot('16-new-member-request')

// Mobile pass
const mobileContext = await browser.newContext({ viewport: { width: 390, height: 844 } })
const mobile = await mobileContext.newPage()
mobile.on('console', (msg) => {
  if (msg.type() === 'error') problems.push(`mobile console: ${msg.text()}`)
})
mobile.on('pageerror', (error) => problems.push(`mobile pageerror: ${error.message}`))
await mobile.goto(BASE)
await mobile.getByRole('heading', { name: /Your training week/ }).waitFor()
await mobile.getByRole('link', { name: 'Explore the demo' }).click()
await mobile.locator('.demo-card').first().click()
await mobile.getByRole('heading', { name: /Good (morning|afternoon|evening), Camille/ }).waitFor()
await shot('17-mobile-dashboard', mobile)

const overflowDash = await mobile.evaluate(
  () => document.documentElement.scrollWidth - document.documentElement.clientWidth,
)
assert.ok(overflowDash <= 1, `mobile dashboard overflows by ${overflowDash}px`)

await mobile.getByRole('button', { name: 'Open menu' }).click()
await mobile.locator('.sidebar').getByRole('link', { name: 'Classes', exact: true }).click()
await mobile.getByRole('heading', { name: 'Group classes' }).waitFor()
await shot('18-mobile-classes', mobile)
const overflowClasses = await mobile.evaluate(
  () => document.documentElement.scrollWidth - document.documentElement.clientWidth,
)
assert.ok(overflowClasses <= 1, `mobile classes overflows by ${overflowClasses}px`)

await mobile.locator('.class-row', { hasText: 'Yoga Flow' }).first().click()
await mobile.getByRole('heading', { name: 'Yoga Flow', exact: true }).waitFor()
await shot('19-mobile-class-detail', mobile)
const overflowDetail = await mobile.evaluate(
  () => document.documentElement.scrollWidth - document.documentElement.clientWidth,
)
assert.ok(overflowDetail <= 1, `mobile detail overflows by ${overflowDetail}px`)

// Reset demo restores seed occupancy
await page.locator('.sidebar__action', { hasText: 'Sign out' }).click()
await page.goto(`${BASE}/#/login`)
await page.getByRole('heading', { name: 'Welcome back.' }).waitFor()
await page.locator('.demo-card').nth(1).click()
await page.getByRole('heading', { name: 'Staff overview' }).waitFor()
await page.getByRole('button', { name: 'Reset demo data' }).click()
await page.getByRole('dialog').getByRole('button', { name: 'Reset demo data' }).click()
await page.waitForTimeout(800)
await page.goto(`${BASE}/#/login`)
await page.getByRole('heading', { name: 'Welcome back.' }).waitFor()
await page.locator('.demo-card').first().click()
await page.getByRole('heading', { name: /Good (morning|afternoon|evening), Camille/ }).waitFor()
await page.locator('.sidebar__nav').getByRole('link', { name: 'Gym occupancy', exact: true }).click()
await page.getByRole('heading', { name: 'Gym occupancy' }).waitFor()
assert.equal(await page.locator('.occ-hero__number strong').textContent(), '32')

await browser.close()

if (problems.length > 0) {
  console.error('Browser problems:\n' + problems.join('\n'))
  process.exit(1)
}
console.log('E2E passed: member booking, full-class rejection, staff filters, occupancy propagation, duplicate email, registration, plan request, mobile layouts, reset.')
