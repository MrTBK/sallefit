import { mkdirSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { chromium } from 'playwright'
import assert from 'node:assert/strict'

const BASE = process.env.E2E_BASE_URL || 'http://localhost:4173'
const SHOTS = process.env.E2E_SHOTS_DIR || join(tmpdir(), 'sallefit-e2e-shots')
mkdirSync(SHOTS, { recursive: true })
const problems = []

const browser = await chromium.launch()
const context = await browser.newContext({ viewport: { width: 1440, height: 1000 } })
const page = await context.newPage()
page.on('console', (msg) => {
  if (msg.type() === 'error') problems.push(`console: ${msg.text()}`)
})
page.on('pageerror', (error) => problems.push(`pageerror: ${error.message}`))

const shot = async (name, target = page) => {
  await target.waitForTimeout(500)
  await target.screenshot({ path: `${SHOTS}/${name}.png`, fullPage: false })
}

const openSampleLogin = async (target, role) => {
  await target.getByRole('button', { name: 'Sample accounts' }).click()
  await target.locator(`[data-sample-role="${role}"]`).click()
}

await page.goto(BASE)
await page.getByRole('heading', { name: /Your training week/ }).waitFor()
const landingText = await page.locator('body').innerText()
assert.equal(/\b(demo|prototype|should-have)\b/i.test(landingText), false, 'Landing page must not mention demo or prototype')

// Header and footer section anchor links must scroll without triggering HashRouter 404 or redirect
await page.locator('.site-nav').getByRole('link', { name: 'Club' }).click()
assert.equal(await page.getByText('This page is not on the floor plan.').count(), 0, 'Club anchor caused 404')
await page.locator('.site-nav').getByRole('link', { name: 'How it works' }).click()
assert.equal(await page.getByText('This page is not on the floor plan.').count(), 0, 'How it works anchor caused 404')
await page.locator('.site-nav').getByRole('link', { name: 'Front desk' }).click()
assert.equal(page.url().includes('/login'), false, 'Front desk anchor redirected away from landing')
await page.locator('.site-footer').getByRole('link', { name: 'Club overview' }).click()
assert.equal(await page.getByText('This page is not on the floor plan.').count(), 0, 'Club overview anchor caused 404')
await page.locator('.site-footer').getByRole('link', { name: 'Front desk' }).click()
assert.equal(page.url().includes('/login'), false, 'Footer Front desk anchor redirected away from landing')
await page.evaluate(() => window.scrollTo(0, 0))

await shot('01-landing-desktop')

await page.getByRole('link', { name: 'Member sign in' }).click()
await page.getByRole('heading', { name: 'Welcome back.' }).waitFor()
await shot('02-login')

await openSampleLogin(page, 'member')
await page.getByRole('heading', { name: /Good (morning|afternoon|evening), Camille/ }).waitFor()
await shot('03-member-dashboard')

await page.locator('.sidebar__nav').getByRole('link', { name: 'Plans', exact: true }).click()
await page.getByRole('heading', { name: 'Membership plans' }).waitFor()

await page.locator('.sidebar__nav').getByRole('link', { name: 'Classes', exact: true }).click()
await page.getByRole('heading', { name: 'Group classes' }).waitFor()
const totalClasses = await page.locator('.class-row').count()
assert.equal(totalClasses, 8, 'expected 8 seeded classes')
await shot('04-classes')

await page.locator('.class-row', { hasText: 'HIIT 45' }).click()
await page.getByRole('heading', { name: 'HIIT 45', exact: true }).waitFor()
await page.getByRole('button', { name: 'Reserve a place' }).click()
await page.getByText('You are booked').waitFor()

await page.getByRole('link', { name: 'All classes' }).click()
await page.getByRole('heading', { name: 'Group classes' }).waitFor()
await page.locator('.class-row', { hasText: 'Spin Sprint' }).click()
await page.getByRole('heading', { name: 'Spin Sprint', exact: true }).waitFor()
await page.getByText('Class full').waitFor()
assert.equal(await page.getByRole('button', { name: 'Reserve a place' }).count(), 0)

await page.locator('.sidebar__nav').getByRole('link', { name: 'Reservations', exact: true }).click()
await page.getByRole('heading', { name: 'My reservations' }).waitFor()
assert.ok(await page.getByText('HIIT 45').first().isVisible())
assert.ok(await page.getByText('Yoga Flow').first().isVisible())
await shot('05-reservations')

// Cancel HIIT 45 reservation
await page.locator('.reservation-row-wrap', { hasText: 'HIIT 45' }).getByRole('button', { name: 'Cancel' }).click()
await page.getByRole('dialog').getByRole('button', { name: 'Cancel reservation' }).click()
await page.getByText('Reservation cancelled.').waitFor()
assert.equal(await page.locator('.reservation-row-wrap', { hasText: 'HIIT 45' }).count(), 0)

await page.locator('.sidebar__nav').getByRole('link', { name: 'Gym occupancy', exact: true }).click()
await page.getByRole('heading', { name: 'Gym occupancy' }).waitFor()
await page.getByText('Current headcount').waitFor()

await page.locator('.sidebar__nav').getByRole('link', { name: 'Plans', exact: true }).click()
await page.locator('.plan-card', { hasText: 'Basic' }).getByRole('link', { name: /Request Basic/ }).click()
await page.getByRole('button', { name: 'Send subscription request' }).click()
await page.getByText('Request submitted.').waitFor()
await page.getByText('Pending review').first().waitFor()

// Staff journey
await page.locator('.sidebar__action', { hasText: 'Sign out' }).click()
await page.goto(`${BASE}/#/login`)
await page.getByRole('heading', { name: 'Welcome back.' }).waitFor()
await openSampleLogin(page, 'staff')
await page.getByRole('heading', { name: 'Staff overview' }).waitFor()
await shot('06-staff-dashboard')

await page.locator('.sidebar__nav').getByRole('link', { name: 'Billing & requests', exact: true }).click()
await page.getByRole('heading', { name: 'Billing & requests', exact: true }).waitFor()

// Approve pending request (Camille Martin or Nina Kowalski)
const approveButtons = page.locator('.request-queue__item').getByRole('button', { name: 'Approve' })
const initialRequests = await approveButtons.count()
assert.ok(initialRequests >= 1, 'expected at least 1 pending membership request')
await approveButtons.first().click()
await page.getByText('Membership approved.').waitFor()
await shot('07-staff-billing')

// Filter pending payments and mark one paid
await page.getByRole('button', { name: /^Pending/ }).click()
const pendingRowsBefore = await page.locator('tbody tr').count()
assert.ok(pendingRowsBefore >= 2, 'expected pending payment rows')
assert.equal(await page.locator('tbody .badge', { hasText: 'Paid' }).count(), 0)
await page.locator('tbody tr').first().getByRole('button', { name: 'Mark paid' }).click()
await page.getByText('Payment recorded as paid.').waitFor()
const pendingRowsAfter = await page.locator('tbody tr').count()
assert.equal(pendingRowsAfter, pendingRowsBefore - 1)

await page.locator('.sidebar__nav').getByRole('link', { name: 'Occupancy', exact: true }).click()
await page.getByRole('heading', { name: 'Occupancy management' }).waitFor()
await page.getByLabel('People currently in the gym').fill('41')
await page.getByRole('button', { name: 'Save update' }).click()
await page.getByText('Update saved.').waitFor()
assert.equal(await page.getByLabel('People currently in the gym').inputValue(), '41')

// Access control: staff cannot open member routes
await page.goto(`${BASE}/#/member/classes`)
await page.waitForTimeout(500)
assert.ok(page.url().endsWith('/#/staff'), `staff should be redirected home, got ${page.url()}`)

// Member sees the staff update
await page.locator('.sidebar__action', { hasText: 'Sign out' }).click()
await page.goto(`${BASE}/#/login`)
await page.getByRole('heading', { name: 'Welcome back.' }).waitFor()
await openSampleLogin(page, 'member')
await page.getByRole('heading', { name: /Good (morning|afternoon|evening), Camille/ }).waitFor()
await page.locator('.sidebar__nav').getByRole('link', { name: 'Gym occupancy', exact: true }).click()
await page.getByRole('heading', { name: 'Gym occupancy' }).waitFor()
assert.equal(await page.locator('.occ-hero__number strong').textContent(), '41')

// Registration validation and request flow for a fresh member
await page.locator('.sidebar__action', { hasText: 'Sign out' }).click()
await page.goto(`${BASE}/#/register`)
await page.getByRole('heading', { name: 'Create your member account.' }).waitFor()
await page.getByLabel('Full name').fill('Ada Lovelace')
await page.getByLabel('Email address').fill('member@sallefit.app')
await page.getByLabel('Password').fill('analytical1')
await page.getByRole('button', { name: 'Create account' }).click()
await page.getByText('An account with this email already exists.').waitFor()

await page.getByLabel('Email address').fill('ada.lovelace@example.com')
await page.getByRole('button', { name: 'Create account' }).click()
await page.getByRole('heading', { name: 'Membership plans' }).waitFor()
assert.ok(page.url().includes('/#/member/plans'))

// Mobile pass
const mobileContext = await browser.newContext({ viewport: { width: 390, height: 844 } })
const mobile = await mobileContext.newPage()
mobile.on('console', (msg) => {
  if (msg.type() === 'error') problems.push(`mobile console: ${msg.text()}`)
})
mobile.on('pageerror', (error) => problems.push(`mobile pageerror: ${error.message}`))
await mobile.goto(BASE)
await mobile.getByRole('heading', { name: /Your training week/ }).waitFor()
await shot('08-mobile-landing', mobile)
const overflowLanding = await mobile.evaluate(
  () => document.documentElement.scrollWidth - document.documentElement.clientWidth,
)
assert.ok(overflowLanding <= 1, `mobile landing overflows by ${overflowLanding}px`)

await mobile.getByRole('link', { name: 'Member sign in' }).click()
await openSampleLogin(mobile, 'member')
await mobile.getByRole('heading', { name: /Good (morning|afternoon|evening), Camille/ }).waitFor()
await shot('09-mobile-dashboard', mobile)

const overflowDash = await mobile.evaluate(
  () => document.documentElement.scrollWidth - document.documentElement.clientWidth,
)
assert.ok(overflowDash <= 1, `mobile dashboard overflows by ${overflowDash}px`)

await mobile.getByRole('button', { name: 'Open menu' }).click()
await mobile.locator('.sidebar').getByRole('link', { name: 'Classes', exact: true }).click()
await mobile.getByRole('heading', { name: 'Group classes' }).waitFor()
const overflowClasses = await mobile.evaluate(
  () => document.documentElement.scrollWidth - document.documentElement.clientWidth,
)
assert.ok(overflowClasses <= 1, `mobile classes overflows by ${overflowClasses}px`)

// Restore initial club data from Account settings restores seed occupancy
await page.locator('.sidebar__action', { hasText: 'Sign out' }).click()
await page.goto(`${BASE}/#/login`)
await page.getByRole('heading', { name: 'Welcome back.' }).waitFor()
await openSampleLogin(page, 'staff')
await page.getByRole('heading', { name: 'Staff overview' }).waitFor()
await page.getByRole('button', { name: 'Account settings' }).click()
await page.getByRole('button', { name: 'Restore initial club data' }).click()
await page.getByRole('dialog').getByRole('button', { name: 'Restore data' }).click()
await page.waitForTimeout(500)
await page.goto(`${BASE}/#/login`)
await openSampleLogin(page, 'member')
await page.locator('.sidebar__nav').getByRole('link', { name: 'Gym occupancy', exact: true }).click()
await page.getByRole('heading', { name: 'Gym occupancy' }).waitFor()
assert.equal(await page.locator('.occ-hero__number strong').textContent(), '32')

await browser.close()

if (problems.length > 0) {
  console.error('Browser problems:\n' + problems.join('\n'))
  process.exit(1)
}
console.log('E2E passed: booking, cancellation, request approval, payment settlement, occupancy propagation, registration, mobile layouts, restore.')
